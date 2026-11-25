import "server-only"

import type { Schemas } from "@vernacular/api-client"
import { cacheLife } from "next/cache"

import { api } from "@/lib/api"
import { settle } from "@/lib/settle"

/** The word the home page shows with its evidence: a common Bemba word, as the API serves it. */
export const specimenQuery = { language: "bem", q: "amenshi" } as const

async function cachedSpecimen(): Promise<Schemas["EntryHit"]["entry"] | null> {
  "use cache"
  cacheLife("hours")
  const { data, error } = await api.GET("/v1/entries/search", {
    params: { query: { ...specimenQuery, min_status: "machine", limit: 1 } },
  })
  if (error) throw new Error(error.message)
  return data.data[0]?.entry ?? null
}

/** The specimen entry, null when the API has no such word, or why it could not be loaded. */
export const getSpecimen = () => settle(cachedSpecimen)
