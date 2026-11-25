import Link from "next/link"

import { ErrorCard } from "@/components/error-card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { CheckSkeleton, Loading } from "@/components/skeletons"
import { apiAs } from "@/lib/api"
import { apiErrorMessage } from "@/lib/api-error"

import { CreditConsent } from "../../credits/components/credit-consent"
import { requireSession } from "../session"

/** The signed-in user as the Go API sees them (GET /v1/me), proving the session reaches the API. */
export async function AccountDetails() {
  const { session } = await requireSession("/account")
  const { data: me, error } = await apiAs(session.token).GET("/v1/me")

  if (!me) {
    return <ErrorCard title="Your account could not be loaded" message={apiErrorMessage(error)} />
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="truncate">{me.name}</CardTitle>
        <CardDescription className="truncate">{me.email}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
          <dt className="text-muted-foreground">Role</dt>
          <dd>
            <Badge variant="outline" className="capitalize">
              {me.role}
            </Badge>
          </dd>
          <dt className="text-muted-foreground">Reviews</dt>
          <dd className="text-pretty">
            {me.approvals.length === 0
              ? "Not approved to review yet. An admin approves reviewers per language."
              : me.approvals
                  .map((a) => `${a.language} (${a.level}${a.suspended ? ", paused" : ""})`)
                  .join(", ")}
          </dd>
        </dl>
        <CreditConsent credited={me.credited} />
        {me.role === "admin" && (
          <Button
            variant="outline"
            className="self-start"
            nativeButton={false}
            render={<Link href="/admin" />}
          >
            Reviewers and provider quality
          </Button>
        )}
      </CardContent>
    </Card>
  )
}

/** The account card's layout while the session loads. */
export function AccountDetailsSkeleton() {
  return (
    <Loading label="Loading your account">
      <Card>
        <CardHeader className="gap-2">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-4 w-56" />
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2">
            <Skeleton className="h-4 w-12" />
            <Skeleton className="h-5 w-20 rounded-full" />
            <Skeleton className="h-4 w-14" />
            <Skeleton className="h-4 w-48" />
          </div>
          <CheckSkeleton />
        </CardContent>
      </Card>
    </Loading>
  )
}
