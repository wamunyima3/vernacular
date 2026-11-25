import type { Metadata } from "next"
import { Suspense } from "react"

import { FormSkeleton, HeadingSkeleton, Loading } from "@/components/skeletons"
import { allowedUses } from "@/features/sources/form-data"
import { SourceEditor } from "@/features/sources/components/source-editor"

export const metadata: Metadata = { title: "Edit source" }

export default function SourcePage({ params }: PageProps<"/sources/[id]">) {
  return (
    <div className="max-w-xl">
      <Suspense
        fallback={
          <Loading label="Loading the source">
            <div className="flex flex-col gap-8">
              <HeadingSkeleton lead={false} />
              <FormSkeleton fields={5} checks={allowedUses.length} textarea />
            </div>
          </Loading>
        }
      >
        <SourceEditor params={params} />
      </Suspense>
    </div>
  )
}
