import "server-only"

import type { Schemas } from "@vernacular/api-client"

import { portalMinStatus } from "@/lib/min-status"

import { apiForVisitor } from "../auth/session"

export const english = "eng"

const articles = new Set(["the", "a", "an"])
const lookupMaxLength = 100 // contracts/openapi.yaml, /v1/lookup q

export type TranslateQuery = { from: string; to: string; text: string }

/** One candidate answer: the words in the target language, and the evidence for them. */
export type Rendering = {
  text: string
  lang: string
  trust: Schemas["Trust"]
  /** The entry it comes from, to open in full; phrases have none. */
  entryId?: string
  /** What it was matched on, such as the English meaning. */
  note: string
  /** The source-language text it translates, to tell a whole match from a part. */
  matched: string
}

/** The API call behind an answer, so a developer can see and repeat it. */
export type ApiCall = { request: string; json: string }

type Answer =
  | { kind: "found"; best: Rendering; others: Rendering[] }
  | { kind: "machine"; machine: Schemas["MachineTranslation"] }
  /** Nothing translates the whole text, but the dictionary knows some of its words. */
  | { kind: "parts"; parts: Rendering[]; machine?: Schemas["MachineTranslation"] }
  | { kind: "none" }

export type Translation =
  (Answer & { call: ApiCall }) | { kind: "sign-in" } | { kind: "error"; message: string }

/** Text compared the way a reader would: case, accents, punctuation and spacing ignored. */
export const normalise = (s: string) =>
  s
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}' ]+/gu, " ")
    .replace(/\s+/g, " ")
    .trim()

/**
 * What to look up: the whole text first; for a sentence, each of its words too (at most
 * eight), since one lookup's few results can all go to a single word.
 */
function planLookups(text: string, fromEnglish: boolean) {
  const tokens = normalise(text).split(" ")
  const isSentence = tokens.length > 1
  // English articles have no Bantu counterpart, so looking them up only finds noise.
  const words = tokens.filter((t) => !(fromEnglish && articles.has(t)))
  // /v1/lookup takes at most 100 characters; longer text is a sentence, looked up by its words.
  const wordQueries = isSentence ? [...new Set(words.length > 0 ? words : tokens)].slice(0, 8) : []
  const queries = text.length <= lookupMaxLength ? [text, ...wordQueries] : wordQueries
  return { isSentence, words, queries }
}

/**
 * Translates as the visitor, best evidence first: a verified phrase (POST /v1/translate),
 * then dictionary words (GET /v1/lookup, from the portal's default level up, each with its
 * trust), then a labelled machine translation when the server has a model. Never invents
 * an answer: when nothing is known, it says so.
 */
export async function translate({ from, to, text }: TranslateQuery): Promise<Translation> {
  const api = await apiForVisitor()

  const phrase = await api.POST("/v1/translate", { body: { text, from, to, machine: true } })
  if (phrase.response.status === 401) return { kind: "sign-in" }
  if (!phrase.data) return { kind: "error", message: phrase.error.message }
  const phrases = phrase.data.data.map((t): Rendering => ({
    text: t.translation,
    lang: to,
    trust: t.phrase.trust,
    note: "Verified phrase",
    matched: text,
  }))

  const fromEnglish = from === english
  /** Dictionary words for q (GET /v1/lookup), each read as a rendering into the target. */
  const lookup = async (q: string, limit: number) => {
    const query = { q, from, to, min_status: portalMinStatus, limit: String(limit) }
    const { data, error } = await api.GET("/v1/lookup", {
      params: { query: { ...query, to: [to], limit } },
    })
    if (!data) throw new Error(error.message)
    const call: ApiCall = {
      request: `GET /v1/lookup?${new URLSearchParams(query)}`,
      json: JSON.stringify(data, null, 2),
    }
    const renderings = data.data.flatMap((c) =>
      c.entries.map((entry): Rendering => ({
        // English → language: the word; language → English: its English meaning.
        text: fromEnglish ? entry.headword : c.concept.gloss_en,
        lang: fromEnglish ? entry.language : english,
        trust: entry.senses[0]?.trust ?? entry.trust,
        entryId: entry.id,
        note: fromEnglish ? `For “${c.concept.gloss_en}”` : `From “${entry.headword}”`,
        matched: fromEnglish ? c.concept.gloss_en : entry.headword,
      })),
    )
    return { renderings, call }
  }

  const { isSentence, words, queries } = planLookups(text, fromEnglish)
  let wordRenderings: Rendering[]
  let call: ApiCall
  try {
    const found = await Promise.all(queries.map((q) => lookup(q, q === text ? 6 : 3)))
    // The whole-text lookup is the call to show; the per-word ones have the same shape.
    call = found[0]!.call
    const seen = new Set<string>()
    wordRenderings = found
      .flatMap((f) => f.renderings)
      .filter((r) => {
        const key = r.entryId ?? r.text
        return seen.has(key) ? false : (seen.add(key), true)
      })
  } catch (e) {
    return { kind: "error", message: e instanceof Error ? e.message : "The lookup failed." }
  }

  // A full answer must match the whole text. For a single word, a near match (another
  // spelling, the root) still answers it; for a sentence, matching one of its words does not.
  const all = [...phrases, ...wordRenderings]
  const whole = all.filter((r) => normalise(r.matched) === normalise(text))
  const ranked = [...whole, ...all.filter((r) => !whole.includes(r))]
  const [best, ...others] = whole.length > 0 || !isSentence ? ranked : []
  if (best) return { kind: "found", best, others, call }

  // Word by word, keep only matches made of words the text contains ("hospital", not "hospitality").
  // Listed in the order they appear in the text, longer matches first.
  const inText = new Set(words)
  const at = (r: Rendering) => normalise(text).indexOf(normalise(r.matched))
  const parts = all
    .filter((r) =>
      normalise(r.matched)
        .split(" ")
        .every((w) => inText.has(w)),
    )
    .sort((a, b) => at(a) - at(b) || b.matched.length - a.matched.length)
  const machine = phrase.data.machine
  if (parts.length > 0) return { kind: "parts", parts, machine, call }
  if (machine) return { kind: "machine", machine, call }
  return { kind: "none", call }
}
