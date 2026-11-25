import Link from "next/link"
import { ChevronDown } from "lucide-react"

const link = "underline underline-offset-4"

const questions: { q: string; a: React.ReactNode }[] = [
  {
    q: "Is it free?",
    a: (
      <>
        Yes. Accounts and API keys are free. Each key has a rate limit, shown on your{" "}
        <Link href="/account" className={link}>
          account page
        </Link>{" "}
        with the calls it has made.
      </>
    ),
  },
  {
    q: "What does “verified” mean?",
    a: "Two native speakers have each accepted the word and its meaning, independently: neither sees the other's decision. Until then the API says how far it has got, and you choose what to accept with min_status.",
  },
  {
    q: "Can I use the data in a commercial product?",
    a: (
      <>
        Every item names its sources and their licences, and only sources that allow open
        redistribution are published. The dataset&apos;s own licence (CC BY 4.0 is proposed) is set
        out in{" "}
        <Link href="/docs/licences" className={link}>
          Licences
        </Link>
        .
      </>
    ),
  },
  {
    q: "Do you use machine translation?",
    a: (
      <>
        Only when you ask for it, and never as verified. Machine output is marked{" "}
        <code className="font-mono">status: machine</code> and names its model; its use is covered
        by the{" "}
        <Link href="/docs/terms#machine-translation" className={link}>
          terms of use
        </Link>
        .
      </>
    ),
  },
  {
    q: "Which languages are next?",
    a: "Bemba and Nyanja come first, then Tonga and Lozi, then Kaonde, Lunda and Luvale. A language opens once native speakers are ready to review it.",
  },
  {
    q: "How do I become a reviewer?",
    a: (
      <>
        Create an account, then take the short{" "}
        <Link href="/qualify" className={link}>
          qualification test
        </Link>{" "}
        in your language. An admin confirms the result before your first review.
      </>
    ),
  },
]

/** Common questions as native disclosure widgets: keyboard and screen reader ready, no script. */
export function Faq() {
  return (
    <div className="divide-y border-y">
      {questions.map(({ q, a }) => (
        <details key={q} className="group">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-lg font-medium [&::-webkit-details-marker]:hidden">
            {q}
            <ChevronDown
              aria-hidden
              className="size-5 shrink-0 text-muted-foreground group-open:rotate-180"
            />
          </summary>
          <p className="max-w-2xl pb-5 text-pretty text-muted-foreground">{a}</p>
        </details>
      ))}
    </div>
  )
}
