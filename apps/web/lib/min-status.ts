import type { Schemas } from "@vernacular/api-client"

import { isOneOf } from "./form-data"

export type MinStatus = Schemas["MinStatus"]

/** The verification levels a caller can ask for, strictest first (ADR-0004). */
export const minStatuses: { value: MinStatus; label: string }[] = [
  { value: "verified", label: "Verified only" },
  { value: "reviewed", label: "Reviewed once or more" },
  { value: "sourced", label: "Include unchecked sources" },
  { value: "machine", label: "Include machine output" },
]

const values = minStatuses.map((s) => s.value)

/**
 * What the portal shows when a page's URL names no level: words from sources and up, each with
 * its trust badge, never machine output. The API itself still defaults to verified (TRN-4); the
 * portal shows more so a young dataset is not an empty page, and every result says how far it
 * has been checked.
 */
export const portalMinStatus: MinStatus = "sourced"

/** A min_status from the URL, or the portal's default. */
export const parseMinStatus = (v: unknown): MinStatus => (isOneOf(values, v) ? v : portalMinStatus)
