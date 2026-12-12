import "server-only"

import type { Schemas } from "@vernacular/api-client"

import { portalMinStatus } from "@/lib/min-status"

import { apiForVisitor } from "../auth/session"

export const english = "eng"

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
}

export type Translation =
  | { kind: "found"; best: Rendering; others: Rendering[] }
  | { kind: "machine"; machine: Schemas["MachineTranslation"] }
  | { kind: "none" }
  | { kind: "sign-in" }
  | { kind: "error"; message: string }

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
  }))

  const words = await api.GET("/v1/lookup", {
    params: { query: { q: text, from, to: [to], min_status: portalMinStatus, limit: 6 } },
  })
  if (!words.data) return { kind: "error", message: words.error.message }
  const fromEnglish = from === english
  const wordRenderings = words.data.data.flatMap((c) =>
    c.entries.map((entry): Rendering => ({
      // English → language: the word; language → English: its English meaning.
      text: fromEnglish ? entry.headword : c.concept.gloss_en,
      lang: fromEnglish ? entry.language : english,
      trust: entry.senses[0]?.trust ?? entry.trust,
      entryId: entry.id,
      note: fromEnglish ? `For “${c.concept.gloss_en}”` : `From “${entry.headword}”`,
    })),
  )

  const [best, ...others] = [...phrases, ...wordRenderings]
  if (best) return { kind: "found", best, others }
  if (phrase.data.machine) return { kind: "machine", machine: phrase.data.machine }
  return { kind: "none" }
}
