"use client"

import { ArrowLeftRight, X } from "lucide-react"
import { useRouter } from "next/navigation"
import { useEffect, useLayoutEffect, useRef, useState, useTransition } from "react"

import { cn } from "cn"

import { Button } from "@/components/ui/button"

export type TranslatorLanguage = { code: string; name: string }

const english = "eng"
const maxLength = 500
const typingDelay = 400

/** The URL of a translation, so every translation is a link that can be shared. */
export const translateHref = (from: string, to: string, text: string) =>
  text.trim()
    ? `/?${new URLSearchParams({ from, to, q: text.trim() })}`
    : `/?${new URLSearchParams({ from, to })}`

/**
 * The home page's translator: a language row and a pane on each side, a swap button
 * between. Typing updates the URL after a short pause, and the server renders the result
 * (`children`) for it; without JavaScript the form posts the same URL. The API translates
 * between English and one Zambian language, so choosing a Zambian language on one side
 * puts English on the other.
 */
export function Translator({
  languages,
  from: initialFrom,
  to: initialTo,
  text: initialText,
  children,
}: {
  languages: TranslatorLanguage[]
  from: string
  to: string
  text: string
  children?: React.ReactNode
}) {
  const router = useRouter()
  const [from, setFrom] = useState(initialFrom)
  const [to, setTo] = useState(initialTo)
  const [text, setText] = useState(initialText)
  const [pending, startTransition] = useTransition()
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const firstZambian = languages.find((l) => l.code !== english)?.code ?? english

  const go = (f: string, t: string, q: string, delay = 0) => {
    clearTimeout(timer.current)
    timer.current = setTimeout(
      () => startTransition(() => router.replace(translateHref(f, t, q), { scroll: false })),
      delay,
    )
  }
  const box = useRef<HTMLTextAreaElement>(null)
  // The box grows with its own text, line by line, up to its max height, then scrolls.
  // It never resizes because of the answer.
  useLayoutEffect(() => {
    const el = box.current
    if (!el) return
    el.style.height = "auto"
    el.style.height = `${el.scrollHeight}px`
  }, [text])
  useEffect(() => {
    // Text typed before the page finished loading is in the box but not in state: adopt it.
    const typed = box.current?.value ?? ""
    if (typed !== initialText) {
      setText(typed)
      go(initialFrom, initialTo, typed, typingDelay)
    }
    return () => clearTimeout(timer.current)
    // Runs once, on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  /** Sets one side, keeping exactly one side English. */
  const choose = (side: "from" | "to", code: string) => {
    const other = side === "from" ? to : from
    const otherNext = code !== english ? english : other === english ? firstZambian : other
    const [f, t] = side === "from" ? [code, otherNext] : [otherNext, code]
    setFrom(f)
    setTo(t)
    go(f, t, text)
  }

  const swap = () => {
    setFrom(to)
    setTo(from)
    go(to, from, text)
  }

  return (
    <form action="/" className="flex flex-col gap-3">
      <input type="hidden" name="from" value={from} />
      <input type="hidden" name="to" value={to} />
      <div className="grid gap-3 md:grid-cols-[1fr_auto_1fr] md:items-end">
        <LanguageRow
          label="Translate from"
          languages={languages}
          value={from}
          onChange={(c) => choose("from", c)}
        />
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={swap}
          aria-label="Swap languages"
          className="justify-self-center"
        >
          <ArrowLeftRight aria-hidden />
        </Button>
        <LanguageRow
          label="Translate to"
          languages={languages}
          value={to}
          onChange={(c) => choose("to", c)}
        />
      </div>

      <div className="grid items-start gap-3 md:grid-cols-2">
        <div className="flex min-h-56 flex-col rounded-xl border bg-card focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50">
          <label htmlFor="q" className="sr-only">
            Text to translate
          </label>
          <textarea
            ref={box}
            id="q"
            name="q"
            value={text}
            maxLength={maxLength}
            autoComplete="off"
            spellCheck={false}
            lang={from}
            placeholder="Type a word or phrase"
            onChange={(e) => {
              setText(e.target.value)
              go(from, to, e.target.value, typingDelay)
            }}
            rows={3}
            className="max-h-[60vh] min-h-40 resize-none overflow-y-auto bg-transparent p-5 text-2xl outline-none placeholder:text-muted-foreground"
          />
          <div className="flex items-center justify-between gap-2 px-3 pb-3">
            {text ? (
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label="Clear the text"
                onClick={() => {
                  setText("")
                  go(from, to, "")
                }}
              >
                <X aria-hidden />
              </Button>
            ) : (
              <span />
            )}
            <div className="flex items-center gap-3">
              <span className="text-xs text-muted-foreground tabular-nums">
                {text.length} / {maxLength}
              </span>
              <Button type="submit" size="sm">
                Translate
              </Button>
            </div>
          </div>
        </div>

        <section
          aria-label="Translation"
          aria-live="polite"
          aria-busy={pending}
          className={cn(
            "min-h-56 rounded-xl bg-muted p-5 transition-opacity duration-200",
            // Dim only when an answer is slow; most arrive before the 300 ms delay ends.
            pending ? "opacity-60 delay-300" : "delay-0",
          )}
        >
          {text.trim() && children ? (
            children
          ) : (
            <p className="text-2xl text-muted-foreground">Translation</p>
          )}
        </section>
      </div>
    </form>
  )
}

/** One side's languages as toggle buttons, the chosen one marked. */
function LanguageRow({
  label,
  languages,
  value,
  onChange,
}: {
  label: string
  languages: TranslatorLanguage[]
  value: string
  onChange: (code: string) => void
}) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-1 border-b">
      {languages.map((l) => (
        <button
          key={l.code}
          type="button"
          aria-pressed={l.code === value}
          onClick={() => onChange(l.code)}
          className={cn(
            "-mb-px cursor-pointer border-b-2 px-3 py-2 text-sm font-medium transition-colors duration-200 outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
            l.code === value
              ? "border-primary text-primary"
              : "border-transparent text-muted-foreground hover:text-foreground",
          )}
        >
          {l.name}
        </button>
      ))}
    </div>
  )
}
