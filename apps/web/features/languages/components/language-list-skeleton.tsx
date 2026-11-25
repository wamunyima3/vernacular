import { Loading } from "@/components/skeletons"
import { Skeleton } from "@/components/ui/skeleton"

/** LanguageList's layout while it loads: the summary sentence, then a wave of ruled rows. */
export function LanguageListSkeleton() {
  return (
    <Loading label="Loading languages">
      <div className="flex flex-col gap-10">
        <Skeleton className="h-6 w-full max-w-2xl" />
        <div className="flex flex-col gap-2">
          <Skeleton className="h-4 w-14" />
          <ul className="divide-y border-y">
            {[0, 1].map((i) => (
              <li key={i} className="flex items-center justify-between gap-6 py-4">
                <Skeleton className="h-6 w-56" />
                <Skeleton className="h-5 w-36" />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Loading>
  )
}
