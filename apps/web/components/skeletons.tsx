import { cn } from "cn"

import { Skeleton } from "@/components/ui/skeleton"

/**
 * Loading placeholders built from the same shapes as the real UI: a field is a label over an
 * input, a table is a header row over rows, and so on. Pages compose these into a skeleton of
 * their own layout, so content lands where its placeholder was instead of jumping.
 */

/** A labelled input, with an optional hint line under it. */
export function FieldSkeleton({ hint = false, tall = false }: { hint?: boolean; tall?: boolean }) {
  return (
    <div className="flex flex-col gap-2">
      <Skeleton className="h-4 w-24" />
      <Skeleton className={cn("w-full", tall ? "h-16" : "h-8")} />
      {hint && <Skeleton className="h-3.5 w-2/3" />}
    </div>
  )
}

/** A checkbox or radio with its label. */
export function CheckSkeleton() {
  return (
    <div className="flex items-center gap-2">
      <Skeleton className="size-4 rounded-sm" />
      <Skeleton className="h-4 w-40" />
    </div>
  )
}

/** A button-sized block. */
export function ButtonSkeleton({ className }: { className?: string }) {
  return <Skeleton className={cn("h-8 w-28", className)} />
}

/** A stacked form: fields, then any checkboxes, then its submit button. */
export function FormSkeleton({
  fields,
  checks = 0,
  textarea = false,
}: {
  fields: number
  checks?: number
  textarea?: boolean
}) {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-5">
        {Array.from({ length: fields }, (_, i) => (
          <FieldSkeleton key={i} />
        ))}
        {checks > 0 && (
          <div className="flex flex-col gap-3">
            <Skeleton className="h-4 w-28" />
            {Array.from({ length: checks }, (_, i) => (
              <CheckSkeleton key={i} />
            ))}
          </div>
        )}
        {textarea && <FieldSkeleton tall />}
      </div>
      <ButtonSkeleton />
    </div>
  )
}

/** A table: a header row and `rows` body rows, with numbers right-aligned like the real one. */
export function TableSkeleton({ columns, rows = 5 }: { columns: number; rows?: number }) {
  const row = (cell: string, key: number) => (
    <div key={key} className="flex items-center gap-6 border-b px-2 py-3">
      {Array.from({ length: columns }, (_, c) => (
        <Skeleton key={c} className={cn(cell, c === 0 ? "flex-[2]" : "ml-auto max-w-16 flex-1")} />
      ))}
    </div>
  )
  return (
    <div className="flex flex-col">
      {row("h-3.5", -1)}
      {Array.from({ length: rows }, (_, i) => row("h-4", i))}
    </div>
  )
}

/** A row of number tiles: a value over its label. */
export function StatTilesSkeleton({ count, className }: { count: number; className?: string }) {
  return (
    <div className={cn("grid grid-cols-2 gap-3 sm:grid-cols-4", className)}>
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="flex flex-col gap-2 rounded-lg border p-3">
          <Skeleton className="h-3.5 w-20" />
          <Skeleton className="h-6 w-12" />
        </div>
      ))}
    </div>
  )
}

/** A page heading and its one-line lead. */
export function HeadingSkeleton({ lead = true }: { lead?: boolean }) {
  return (
    <div className="flex flex-col gap-2">
      <Skeleton className="h-8 w-64 max-w-full" />
      {lead && <Skeleton className="h-4 w-96 max-w-full" />}
    </div>
  )
}

/** Announces a placeholder as loading to assistive technology; the shapes stay silent. */
export function Loading({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div role="status">
      <span className="sr-only">{label}…</span>
      {children}
    </div>
  )
}
