import { ErrorCard } from "@/components/error-card"
import { Badge } from "@/components/ui/badge"
import { formatCount } from "@/lib/format"

import { getLanguages, isActive } from "../get-languages"
import { groupByWave, type Language } from "../group-by-wave"

/** "1 language" or "2 languages". */
const countLanguages = (n: number) => `${formatCount(n)} ${n === 1 ? "language" : "languages"}`

/**
 * Languages grouped by rollout wave, one ruled row each with its live counts, under a
 * one-sentence summary of the whole dataset. From GET /v1/languages at request time.
 */
export async function LanguageList() {
  const result = await getLanguages()
  if (!result.ok) {
    return <ErrorCard title="Languages could not be loaded" message={result.message} />
  }

  const all = result.languages
  const open = all.filter(isActive)
  const words = open.reduce((n, l) => n + l.entries.total, 0)
  const verified = open.reduce((n, l) => n + l.entries.verified, 0)

  return (
    <div className="flex flex-col gap-10">
      <p className="max-w-2xl text-lg text-pretty">
        <span className="tabular-nums">{formatCount(words)}</span> words served so far,{" "}
        <span className="tabular-nums">{formatCount(verified)}</span> verified by two speakers.{" "}
        {countLanguages(open.length)} open for contribution,{" "}
        {countLanguages(all.length - open.length)} planned.
      </p>
      {groupByWave(all).map(({ wave, languages }) => (
        <div key={wave} className="flex flex-col gap-2">
          <h3 className="text-sm font-medium text-muted-foreground">
            Wave <span className="tabular-nums">{wave}</span>
          </h3>
          <ul className="divide-y border-y">
            {languages.map((language) => (
              <LanguageRow key={language.code} language={language} />
            ))}
          </ul>
        </div>
      ))}
    </div>
  )
}

/** One language: its names and code, then how many words it has and how many are verified. */
function LanguageRow({ language }: { language: Language }) {
  const { verified, total } = language.entries
  return (
    <li className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-4">
      <div className="flex min-w-0 flex-wrap items-baseline gap-x-3">
        <span className="text-lg font-bold">{language.name}</span>
        <span className="text-muted-foreground">
          <span lang={language.code}>{language.own_name}</span> ·{" "}
          <span className="font-mono text-sm">{language.code}</span>
        </span>
      </div>
      {language.status !== "active" ? (
        <Badge variant="outline">Planned</Badge>
      ) : total === 0 ? (
        <span className="text-muted-foreground">Open, no words yet</span>
      ) : (
        <span className="tabular-nums">
          <span className="font-bold">{formatCount(verified)}</span> verified{" "}
          <span className="text-muted-foreground">of {formatCount(total)} words</span>
        </span>
      )}
    </li>
  )
}
