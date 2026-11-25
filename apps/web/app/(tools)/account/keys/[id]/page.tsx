import type { Metadata } from "next"
import { Suspense } from "react"

import { KeyUsage, KeyUsageSkeleton } from "@/features/keys/components/key-usage"

export const metadata: Metadata = { title: "Key usage" }

export default function KeyUsagePage({ params }: PageProps<"/account/keys/[id]">) {
  return (
    <div className="max-w-2xl">
      <Suspense fallback={<KeyUsageSkeleton />}>
        <KeyUsage params={params} />
      </Suspense>
    </div>
  )
}
