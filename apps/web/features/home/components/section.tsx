/**
 * One home page section: a rule above, a heading and a one-line lead, then its content.
 * Every section uses it, so the page keeps one rhythm from top to bottom.
 */
export function Section({
  id,
  title,
  lead,
  children,
}: {
  id: string
  title: string
  lead?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <section aria-labelledby={id} className="flex flex-col gap-8 border-t py-16 sm:py-20">
      <div className="flex max-w-2xl flex-col gap-3">
        <h2 id={id} className="text-2xl font-bold text-balance sm:text-3xl">
          {title}
        </h2>
        {lead && <p className="text-lg text-pretty text-muted-foreground">{lead}</p>}
      </div>
      {children}
    </section>
  )
}
