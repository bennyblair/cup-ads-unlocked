import { useState } from "react"
import { Link } from "react-router-dom"
import { ArrowUpRight } from "lucide-react"

import { cn } from "@/lib/utils"

const sides = [
  {
    id: "cafe",
    kicker: "For cafés",
    title: "Cups cost money. Ours don't.",
    body: "CupSpace supplies branded takeaway cups at no cost, helping cafés remove a recurring expense without changing how they serve coffee.",
    href: "/savings-calculator",
    cta: "See the savings",
    kickerClass: "text-accent",
    panelClass: "bg-primary text-primary-foreground",
    bodyClass: "text-primary-foreground/80",
    linkClass: "border-accent",
  },
  {
    id: "brand",
    kicker: "For brands",
    title: "Reach that leaves the screen.",
    body: "Put your campaign in people's hands, choose the areas that matter, and use trackable QR codes to turn attention into action.",
    href: "/locations",
    cta: "Choose an area",
    kickerClass: "",
    panelClass: "bg-accent text-accent-foreground",
    bodyClass: "text-accent-foreground/80",
    linkClass: "border-foreground",
  },
] as const

const SidePanel = ({
  side,
  className,
}: {
  side: (typeof sides)[number]
  className?: string
}) => (
  <article
    className={cn(
      side.panelClass,
      "px-4 py-6 md:px-10 md:py-16 lg:px-[max(3rem,calc((100vw-1440px)/2+3rem))] lg:py-24",
      className,
    )}
  >
    <p className={`mb-4 text-xs font-bold uppercase tracking-[0.2em] md:mb-8 ${side.kickerClass}`}>
      {side.kicker}
    </p>
    <h2 className="font-display text-3xl uppercase leading-[0.95] tracking-[-0.04em] md:text-6xl md:leading-[0.9] lg:text-7xl">
      {side.title}
    </h2>
    <p className={`mt-4 max-w-xl text-base leading-relaxed md:mt-7 md:text-lg ${side.bodyClass}`}>
      {side.body}
    </p>
    <Link
      to={side.href}
      className={`mt-5 inline-flex items-center gap-2 border-b-2 pb-1 text-sm font-bold uppercase tracking-[0.1em] md:mt-9 ${side.linkClass}`}
    >
      {side.cta} <ArrowUpRight className="h-4 w-4" />
    </Link>
  </article>
)

const ProblemSection = () => {
  const [side, setSide] = useState<(typeof sides)[number]["id"]>("brand")

  return (
    <section id="problem" className="border-b-2 border-foreground">
      <div className="grid grid-cols-2 md:hidden" role="tablist" aria-label="Cafés or brands">
        {sides.map((item) => {
          const selected = side === item.id
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setSide(item.id)}
              className={`min-h-12 border-b-2 border-foreground px-3 text-xs font-bold uppercase tracking-[0.08em] ${
                selected ? item.panelClass : "bg-background text-foreground"
              }`}
            >
              {item.kicker}
            </button>
          )
        })}
      </div>
      <div className="md:grid md:grid-cols-2">
        {sides.map((item) => (
          <SidePanel
            key={item.id}
            side={item}
            className={side === item.id ? undefined : "max-md:hidden"}
          />
        ))}
      </div>
    </section>
  )
}

export default ProblemSection
