import { AdminOnly } from "@/components/admin-only"
import { sourcesAdminNote } from "@/features/sources/admin-note"
import type { Metadata } from "next"
import { Suspense } from "react"

import { sessionWithAdmin } from "@/features/auth/admin"
import { createSource } from "@/features/sources/actions"
import { SourceForm, SourceFormSkeleton } from "@/features/sources/components/source-form"

export const metadata: Metadata = { title: "Add source" }

async function NewSource() {
  const { isAdmin } = await sessionWithAdmin("/sources/new")
  if (!isAdmin) return <AdminOnly>{sourcesAdminNote}</AdminOnly>
  return <SourceForm action={createSource} submitLabel="Add source" />
}

export default function NewSourcePage() {
  return (
    <div className="flex max-w-xl flex-col gap-6">
      <h1 className="text-2xl font-semibold text-balance">Add source</h1>
      <Suspense fallback={<SourceFormSkeleton />}>
        <NewSource />
      </Suspense>
    </div>
  )
}
