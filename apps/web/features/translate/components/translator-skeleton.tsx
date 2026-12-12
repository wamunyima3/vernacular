import { Loading } from "@/components/skeletons"
import { Skeleton } from "@/components/ui/skeleton"

/** The translator's layout while the language list loads: two language rows, two panes. */
export function TranslatorSkeleton() {
  const row = (
    <div className="flex gap-4 border-b pb-2">
      {[20, 16, 18].map((w) => (
        <Skeleton key={w} className="h-5" style={{ width: `${w * 4}px` }} />
      ))}
    </div>
  )
  return (
    <Loading label="Loading the translator">
      <div className="flex flex-col gap-3">
        <div className="grid gap-3 md:grid-cols-[1fr_auto_1fr] md:items-end">
          {row}
          <Skeleton className="size-8 justify-self-center" />
          {row}
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          <Skeleton className="h-80 rounded-xl md:h-[28rem]" />
          <Skeleton className="h-80 rounded-xl md:h-[28rem]" />
        </div>
      </div>
    </Loading>
  )
}
