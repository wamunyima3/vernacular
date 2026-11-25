import Link from "next/link"

import { Loading } from "@/components/skeletons"
import { Skeleton } from "@/components/ui/skeleton"
import { TrustBadge } from "@/features/trust/components/trust-badge"

import { getSpecimen, specimenQuery } from "../get-specimen"
import { TrustTrail } from "./trust-trail"

const searchPath = `/v1/entries/search?language=${specimenQuery.language}&q=${specimenQuery.q}`

/**
 * One real word with its evidence, live from the API: what it means, where it came from,
 * and how far native speakers have checked it. Renders nothing when the API cannot answer,
 * so the hero never shows an error.
 */
export async function Specimen({ languageName }: { languageName: string }) {
  const result = await getSpecimen()
  if (!result.ok || !result.value) return null
  const entry = result.value
  const sense = entry.senses[0]
  if (!sense) return null
  const { status, sources, reviews } = sense.trust
  const source = sources[0]

  return (
    <figure className="overflow-hidden rounded-xl border bg-card text-left">
      <div className="flex flex-col gap-5 p-5 sm:px-8 sm:py-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex flex-col gap-1">
            <p className="text-sm text-muted-foreground">{languageName}</p>
            <p className="text-4xl font-bold sm:text-5xl" lang={entry.language}>
              {entry.headword}
            </p>
            <p className="text-lg text-pretty">{sense.gloss}</p>
          </div>
          <TrustBadge status={status} />
        </div>
        <TrustTrail status={status} />
        <dl className="grid gap-4 border-t pt-5 text-sm sm:grid-cols-3">
          {source && (
            <div className="flex flex-col gap-1">
              <dt className="text-muted-foreground">Source</dt>
              <dd>
                {source.url ? (
                  <a href={source.url} className="underline underline-offset-4">
                    {source.name}
                  </a>
                ) : (
                  source.name
                )}
                , {source.licence}
              </dd>
            </div>
          )}
          <div className="flex flex-col gap-1">
            <dt className="text-muted-foreground">Native speakers</dt>
            <dd className="tabular-nums">
              {reviews.accepts} of 2 have accepted it
              {reviews.corrections > 0 && `, ${reviews.corrections} corrected`}
            </dd>
          </div>
          <div className="flex flex-col gap-1">
            <dt className="text-muted-foreground">Full record</dt>
            <dd>
              <Link href={`/entries/${entry.id}`} className="underline underline-offset-4">
                Open the entry
              </Link>
            </dd>
          </div>
        </dl>
      </div>
      <figcaption className="border-t bg-muted px-5 py-3 font-mono text-xs text-muted-foreground sm:px-8">
        Live: GET {searchPath}
      </figcaption>
    </figure>
  )
}

/** The specimen card's layout while the word loads: headword, ladder, three facts. */
export function SpecimenSkeleton() {
  return (
    <Loading label="Loading an example word">
      <div className="overflow-hidden rounded-xl border bg-card">
        <div className="flex flex-col gap-5 p-5 sm:px-8 sm:py-6">
          <div className="flex items-start justify-between gap-3">
            <div className="flex flex-col gap-2">
              <Skeleton className="h-4 w-14" />
              <Skeleton className="h-10 w-48 sm:h-12" />
              <Skeleton className="h-5 w-20" />
            </div>
            <Skeleton className="h-5 w-32 rounded-full" />
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="flex items-center gap-3 sm:flex-col sm:items-start sm:gap-2">
                <Skeleton className="size-6 rounded-full" />
                <Skeleton className="h-4 w-36" />
              </div>
            ))}
          </div>
          <div className="grid gap-4 border-t pt-5 sm:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="flex flex-col gap-2">
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-4 w-32" />
              </div>
            ))}
          </div>
        </div>
        <div className="border-t bg-muted px-5 py-3 sm:px-8">
          <Skeleton className="h-3.5 w-72 max-w-full bg-background" />
        </div>
      </div>
    </Loading>
  )
}
