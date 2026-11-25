import type { Schemas } from "@vernacular/api-client"
import { Check } from "lucide-react"

import { cn } from "cn"

type Status = Schemas["TrustStatus"]

/** The three steps a word climbs to be verified (ADR-0004), in order. */
export const steps = [
  {
    status: "sourced",
    label: "From a licensed source",
    body: "Words start from registered sources whose licences allow open use, each cited down to the line.",
  },
  {
    status: "reviewed",
    label: "Accepted by one speaker",
    body: "A qualified native speaker accepts the word or corrects it, without seeing anyone else's decision.",
  },
  {
    status: "verified",
    label: "Accepted by a second speaker",
    body: "A second speaker agrees, and the word is verified. Senior reviewers settle disagreements and re-check a sample every quarter.",
  },
] as const satisfies readonly { status: Status; label: string; body: string }[]

const reached: Record<Status, number> = {
  machine: 0,
  sourced: 1,
  reviewed: 2,
  verified: 3,
  disputed: 1,
}

/**
 * The three-step ladder a word climbs. Given a `status`, it shows how far that word has got,
 * and each step's text says whether it is done, so colour is only a second signal. Without
 * one, it explains the steps: numbered nodes, each with what happens there.
 */
export function TrustTrail({ status }: { status?: Status }) {
  const explain = status === undefined
  const done = explain ? 0 : reached[status]
  return (
    <ol className={cn("grid sm:grid-cols-3 sm:gap-0", explain ? "gap-8" : "gap-3")}>
      {steps.map((s, i) => {
        const complete = i < done
        return (
          <li
            key={s.status}
            className={cn(
              "flex gap-3 sm:flex-col sm:items-start sm:gap-2",
              explain ? "items-start" : "items-center",
            )}
          >
            <div className="flex items-center sm:w-full">
              <span
                className={cn(
                  "grid shrink-0 place-items-center rounded-full border-2 tabular-nums",
                  explain ? "size-9 font-bold" : "size-6",
                  complete
                    ? "border-primary bg-primary text-primary-foreground"
                    : explain
                      ? "border-primary bg-background text-primary"
                      : "border-muted-foreground/60 bg-card",
                )}
              >
                {complete && <Check aria-hidden className="size-3.5" strokeWidth={3} />}
                {explain && i + 1}
              </span>
              {i < steps.length - 1 && (
                <span
                  aria-hidden
                  className={cn(
                    "hidden h-0.5 flex-1 sm:block",
                    i + 1 < done ? "bg-primary" : "bg-border",
                  )}
                />
              )}
            </div>
            {explain ? (
              <div className="flex flex-col gap-1 sm:pt-2 sm:pr-8">
                <h3 className="text-lg font-bold text-balance">{s.label}</h3>
                <p className="text-pretty text-muted-foreground">{s.body}</p>
              </div>
            ) : (
              <p className="text-sm text-pretty sm:pr-4">
                {s.label}
                <span className="sr-only">{complete ? ": done" : ": not yet"}</span>
              </p>
            )}
          </li>
        )
      })}
    </ol>
  )
}
