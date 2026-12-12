import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { Suspense } from "react"

import { Button } from "@/components/ui/button"
import { ExampleTabs } from "@/features/docs/components/example-tabs"
import { Faq } from "@/features/home/components/faq"
import { Section } from "@/features/home/components/section"
import { TrustTrail } from "@/features/home/components/trust-trail"
import { getLanguages, isActive } from "@/features/languages/get-languages"
import { LanguageList } from "@/features/languages/components/language-list"
import { LanguageListSkeleton } from "@/features/languages/components/language-list-skeleton"
import {
  TranslationResult,
  TranslationResultSkeleton,
} from "@/features/translate/components/translation-result"
import { Translator } from "@/features/translate/components/translator"
import { TranslatorSkeleton } from "@/features/translate/components/translator-skeleton"
import { english } from "@/features/translate/translate"

const keyHref = "/sign-up?next=/account"
const contributeHref = "/sign-up?next=/contribute"

const pick = (v: string | string[] | undefined) => (typeof v === "string" ? v : "")

/** The translator, set from the URL (`from`, `to`, `q`), with the result for its text. */
async function TranslatorSection({
  searchParams,
}: {
  searchParams: PageProps<"/">["searchParams"]
}) {
  const [params, result] = await Promise.all([searchParams, getLanguages()])
  const zambian = result.ok ? result.languages.filter(isActive) : []
  const languages = [{ code: english, name: "English" }, ...zambian]
  const known = (c: string) => languages.some((l) => l.code === c)

  // One side is English, the other a Zambian language; anything else falls back to English → Bemba.
  let from = pick(params.from)
  let to = pick(params.to)
  if (!known(from) || !known(to) || (from === english) === (to === english)) {
    from = english
    to = zambian[0]?.code ?? english
  }
  const text = pick(params.q).trim().slice(0, 500)

  // The result's Suspense is not keyed by the text: while the next result loads, the last
  // one stays (dimmed by the translator) instead of flashing back to the skeleton, which
  // shows only on first load.
  return (
    <Translator languages={languages} from={from} to={to} text={text}>
      {text && (
        <Suspense fallback={<TranslationResultSkeleton />}>
          <TranslationResult
            query={{ from, to, text }}
            targetName={languages.find((l) => l.code === to)?.name ?? to}
          />
        </Suspense>
      )}
    </Translator>
  )
}

const promises = [
  {
    title: "Every word shows its work",
    body: "Sources, licences and review counts come with every item, so your app can decide what to trust.",
  },
  {
    title: "Pin a release",
    body: "Dataset releases are versioned. Pin one and the words under your app never change by surprise.",
  },
  {
    title: "Machine output is labelled",
    body: "Ask for machine translation and it arrives marked as machine, never mixed in with verified words.",
  },
]

export default function HomePage({ searchParams }: PageProps<"/">) {
  return (
    <div className="flex flex-col">
      <section aria-labelledby="translate-heading" className="flex flex-col gap-4 pb-16 sm:pb-20">
        <h1 id="translate-heading" className="sr-only">
          Translate between English and Zambian languages
        </h1>
        <Suspense fallback={<TranslatorSkeleton />}>
          <TranslatorSection searchParams={searchParams} />
        </Suspense>
        <p className="text-sm text-pretty text-muted-foreground">
          Every answer shows where it came from and how many native speakers have checked it.{" "}
          <Link href="#how-heading" className="underline underline-offset-4 hover:text-foreground">
            How checking works
          </Link>
        </p>
      </section>

      <Section
        id="about-heading"
        title="Zambian languages, checked by the people who speak them"
        lead="An open API of words and phrases in Bemba, Nyanja and more. Every word shows where it came from, and none is called verified until two native speakers agree."
      >
        <div className="flex flex-wrap gap-3">
          <Button size="lg" nativeButton={false} render={<Link href={keyHref} />}>
            Get a free API key
          </Button>
          <Button
            size="lg"
            variant="outline"
            nativeButton={false}
            render={<Link href="/docs/tutorial" />}
          >
            Read the quickstart
          </Button>
        </div>
      </Section>

      <Section
        id="how-heading"
        title="How a word becomes verified"
        lead="Machine translation guesses. Vernacular keeps the evidence, one step at a time."
      >
        <TrustTrail />
      </Section>

      <Section
        id="developers-heading"
        title="One request away"
        lead="Search a dictionary from your own code. Each example below is run against the API before it ships."
      >
        <div className="flex flex-col gap-10">
          <div className="min-w-0">
            <ExampleTabs />
          </div>
          <ul className="grid gap-6 sm:grid-cols-3">
            {promises.map((p) => (
              <li key={p.title} className="flex flex-col gap-1">
                <h3 className="font-bold text-balance">{p.title}</h3>
                <p className="text-sm text-pretty text-muted-foreground">{p.body}</p>
              </li>
            ))}
          </ul>
          <Link
            href="/docs/api"
            className="inline-flex items-center gap-1 self-start font-medium underline-offset-4 hover:underline"
          >
            Browse the API reference <ArrowRight aria-hidden className="size-4" />
          </Link>
        </div>
      </Section>

      <Section
        id="languages-heading"
        title="Languages"
        lead="Live from the API. Bemba and Nyanja first, then the other regional languages as their reviewers come together."
      >
        <Suspense fallback={<LanguageListSkeleton />}>
          <LanguageList />
        </Suspense>
      </Section>

      <Section
        id="community-heading"
        title="Built by the people who speak them"
        lead="Volunteers add words, examples and pronunciations, and check each other's work. Everyone whose work is accepted can be credited by name."
      >
        <div className="flex flex-wrap gap-3">
          <Button nativeButton={false} render={<Link href={contributeHref} />}>
            Contribute words
          </Button>
          <Button variant="outline" nativeButton={false} render={<Link href="/qualify" />}>
            Become a reviewer
          </Button>
          <Button variant="ghost" nativeButton={false} render={<Link href="/credits" />}>
            See the contributors
          </Button>
        </div>
      </Section>

      <Section id="faq-heading" title="Questions">
        <Faq />
      </Section>

      <section
        aria-labelledby="close-heading"
        className="mt-4 flex flex-col items-start gap-8 rounded-2xl border p-8 sm:p-12"
      >
        <h2 id="close-heading" className="max-w-2xl text-3xl font-bold text-balance sm:text-4xl">
          Build with Zambian languages, or help them be heard correctly
        </h2>
        <div className="grid w-full gap-6 sm:grid-cols-2">
          <div className="flex flex-col items-start gap-3">
            <p className="text-pretty text-muted-foreground">
              For developers: a free key and your first request in five minutes.
            </p>
            <Button size="lg" nativeButton={false} render={<Link href={keyHref} />}>
              Get a free API key
            </Button>
          </div>
          <div className="flex flex-col items-start gap-3">
            <p className="text-pretty text-muted-foreground">
              For native speakers: add and check words in your language.
            </p>
            <Button size="lg" nativeButton={false} render={<Link href={contributeHref} />}>
              Start contributing
            </Button>
          </div>
        </div>
      </section>
    </div>
  )
}
