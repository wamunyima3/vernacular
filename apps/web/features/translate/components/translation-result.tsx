import type { Schemas } from "@vernacular/api-client"
import Link from "next/link"

import { CopyButton } from "@/components/copy-button"
import { Loading } from "@/components/skeletons"
import { Skeleton } from "@/components/ui/skeleton"
import { TrustBadge } from "@/features/trust/components/trust-badge"

import { type Rendering, type TranslateQuery, type Translation, translate } from "../translate"
import { JsonPanel } from "./json-panel"

const link = "underline underline-offset-4 hover:text-foreground"

/** What a translation rests on: its first source, and how many speakers have accepted it. */
function Evidence({ r }: { r: Rendering }) {
  const source = r.trust.sources[0]
  return (
    <p className="text-sm text-pretty text-muted-foreground">
      {r.note}
      {source && (
        <>
          {" · "}
          {source.url ? (
            <a href={source.url} className={link}>
              {source.name}
            </a>
          ) : (
            source.name
          )}
        </>
      )}
      {" · "}
      <span className="tabular-nums">{r.trust.reviews.accepts}</span> of 2 speakers have accepted it
      {r.entryId && (
        <>
          {" · "}
          <Link href={`/entries/${r.entryId}`} className={link}>
            Open the entry
          </Link>
        </>
      )}
    </p>
  )
}

/**
 * The right-hand pane's content for a query: the best-evidenced answer with its trust
 * badge and evidence, then other matches. Says plainly when nothing is known.
 */
export async function TranslationResult({
  query,
  targetName,
}: {
  query: TranslateQuery
  targetName: string
}) {
  const result = await translate(query)
  if (result.kind === "sign-in" || result.kind === "error") return answer(result, query, targetName)

  return (
    <div className="flex flex-col gap-6">
      {answer(result, query, targetName)}
      {/* The live "Try it" for developers (US-02): the request behind the answer, and its JSON. */}
      <details className="group border-t pt-4">
        <summary className="cursor-pointer text-sm font-medium text-muted-foreground select-none hover:text-foreground">
          See the API call
        </summary>
        <div className="mt-3">
          <JsonPanel request={result.call.request} json={result.call.json} />
        </div>
      </details>
    </div>
  )
}

function answer(result: Translation, query: TranslateQuery, targetName: string) {
  switch (result.kind) {
    case "sign-in":
      return (
        <Message title="Sign in to translate">
          Translations come from the live API, which needs an account.{" "}
          <Link href="/sign-in?next=/" className={link}>
            Sign in
          </Link>
        </Message>
      )
    case "error":
      return <Message title="Translation failed">{result.message}</Message>
    case "none":
      return (
        <Message title={`No ${targetName} translation for “${query.text}” yet`}>
          Nothing in the dataset matches, even among unchecked words. If you speak {targetName},{" "}
          <Link href="/sign-up?next=/contribute" className={link}>
            add it
          </Link>
          .
        </Message>
      )
    case "machine":
      return <MachineAnswer machine={result.machine} lang={query.to} />
    case "parts":
      return (
        <div className="flex flex-col gap-6">
          {result.machine ? (
            <MachineAnswer machine={result.machine} lang={query.to} />
          ) : (
            <Message title={`No ${targetName} translation for the whole of this yet`}>
              The dataset holds words and short phrases, not sentences. Below are the words it knows
              from your text; check the grammar with a speaker before you use them together.
            </Message>
          )}
          <div className="flex flex-col gap-2 border-t pt-4">
            <h3 className="text-sm font-medium text-muted-foreground">Word by word</h3>
            <ul className="flex flex-col divide-y">
              {result.parts.slice(0, 8).map((r, i) => (
                <li
                  key={`${r.entryId ?? r.text}-${i}`}
                  className="flex flex-wrap items-baseline gap-x-3 gap-y-1 py-2"
                >
                  <span className="text-muted-foreground">{r.matched}</span>
                  <span aria-hidden className="text-muted-foreground">
                    →
                  </span>
                  <span className="text-lg font-medium" lang={r.lang}>
                    {r.text}
                  </span>
                  <TrustBadge status={r.trust.status} />
                  {r.entryId && (
                    <Link href={`/entries/${r.entryId}`} className={`text-sm ${link}`}>
                      Open
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )
    case "found": {
      const { best, others } = result
      return (
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-3">
            <p className="text-3xl font-bold text-pretty sm:text-4xl" lang={best.lang}>
              {best.text}
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <TrustBadge status={best.trust.status} />
              <CopyButton text={best.text} label="Copy the translation" size="sm" />
            </div>
            <Evidence r={best} />
          </div>
          {others.length > 0 && (
            <div className="flex flex-col gap-2 border-t pt-4">
              <h3 className="text-sm font-medium text-muted-foreground">Other matches</h3>
              <ul className="flex flex-col divide-y">
                {others.slice(0, 3).map((r, i) => (
                  <li
                    key={`${r.entryId ?? r.text}-${i}`}
                    className="flex flex-wrap items-baseline gap-x-3 gap-y-1 py-2"
                  >
                    <span className="text-lg font-medium" lang={r.lang}>
                      {r.text}
                    </span>
                    <TrustBadge status={r.trust.status} />
                    <span className="text-sm text-muted-foreground">
                      {r.note}
                      {r.entryId && (
                        <>
                          {" · "}
                          <Link href={`/entries/${r.entryId}`} className={link}>
                            Open
                          </Link>
                        </>
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )
    }
  }
}

/** A machine translation: always badged as machine, with the model named and the terms linked. */
function MachineAnswer({
  machine,
  lang,
}: {
  machine: Schemas["MachineTranslation"]
  lang: string
}) {
  return (
    <div className="flex flex-col gap-3">
      <p className="text-3xl font-bold text-pretty" lang={lang}>
        {machine.translation}
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <TrustBadge status="machine" />
        <CopyButton text={machine.translation} label="Copy the translation" size="sm" />
      </div>
      <p className="text-sm text-pretty text-muted-foreground">
        Machine translation by {machine.model}, not checked by any person. Its use is covered by the{" "}
        <Link href="/docs/terms#machine-translation" className={link}>
          terms of use
        </Link>
        .
      </p>
    </div>
  )
}

function Message({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <p className="text-lg font-medium text-pretty">{title}</p>
      <p className="text-pretty text-muted-foreground">{children}</p>
    </div>
  )
}

/** The result's layout while it loads: the answer, its badge, its evidence. */
export function TranslationResultSkeleton() {
  return (
    <Loading label="Translating">
      <div className="flex flex-col gap-3">
        <Skeleton className="h-10 w-48" />
        <div className="flex gap-2">
          <Skeleton className="h-5 w-32 rounded-full" />
          <Skeleton className="h-7 w-16" />
        </div>
        <Skeleton className="h-4 w-80 max-w-full" />
      </div>
    </Loading>
  )
}
