"use client"

import { CodeIcon } from "lucide-react"

import { CopyButton } from "@/components/copy-button"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"

import type { ApiCall } from "../translate"

/**
 * The live "Try it" for developers (US-02): the request behind an answer and its raw JSON,
 * in a side sheet so the answer itself stays uncluttered.
 */
export function ApiCallSheet({ call }: { call: ApiCall }) {
  return (
    <Sheet>
      <SheetTrigger render={<Button variant="ghost" size="sm" className="self-start" />}>
        <CodeIcon aria-hidden />
        See the API call
      </SheetTrigger>
      <SheetContent className="w-full gap-0 data-[side=right]:sm:max-w-xl">
        <SheetHeader className="border-b pr-12">
          <SheetTitle>The API call behind this answer</SheetTitle>
          <SheetDescription>
            Send the same request with your API key to get this JSON.
          </SheetDescription>
          <code className="mt-2 rounded-md bg-muted px-2 py-1.5 font-mono text-xs break-all">
            {call.request}
          </code>
        </SheetHeader>
        <div className="flex items-center justify-between gap-2 px-4 pt-3">
          <span className="text-xs font-medium text-muted-foreground">Response</span>
          <CopyButton text={call.json} label="Copy JSON" size="sm" />
        </div>
        <pre className="min-h-0 flex-1 overflow-auto px-4 pt-2 pb-4 font-mono text-xs leading-relaxed">
          <code>{call.json}</code>
        </pre>
      </SheetContent>
    </Sheet>
  )
}
