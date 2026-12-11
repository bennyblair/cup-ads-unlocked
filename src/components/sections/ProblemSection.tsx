import { useState } from "react"
import { Link } from "react-router-dom"
import { ArrowUpRight } from "lucide-react"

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
  compact = false,
}: {
  side: (typeof sides)[number]
  compact?: boolean
}) => (
  <article
    className={`${side.panelClass} ${
      compact
        ? "px-4 py-6"
        : "px-4 py-10 sm:px-10 sm:py-16 lg:px-[max(3rem,calc((100vw-1440px)/2+3rem))] lg:py-24"
    }`}
  >
    <p className={`text-xs font-bold uppercase tracking-[0.2em] ${side.kickerClass} ${compact ? "mb-4" : "mb-8"}`}>
      {side.kicker}
    </p>
    <h2
      className={`font-display uppercase leading-[0.95] tracking-[-0.04em] ${
        compact ? "text-3xl" : "text-4xl sm:text-6xl sm:leading-[0.9] lg:text-7xl"
      }`}
    >
      {side.title}
    </h2>
    <p className={`max-w-xl text-lg leading-relaxed ${side.bodyClass} ${compact ? "mt-4 text-base" : "mt-7"}`}>
      {side.body}
    </p>
    <Link
      to={side.href}
      className={`inline-flex items-center gap-2 border-b-2 pb-1 text-sm font-bold uppercase tracking-[0.1em] ${side.linkClass} ${compact ? "mt-5" : "mt-9"}`}
    >
      {side.cta} <ArrowUpRight className="h-4 w-4" />
    </Link>
  </article>
)

const ProblemSection = () => {
  const [side, setSide] = useState<(typeof sides)[number]["id"]>("brand")

  return (
    <section id="problem" className="border-b-2 border-foreground">
      <div className="hidden md:grid md:grid-cols-2">
        {sides.map((item) => (
          <SidePanel key={item.id} side={item} />
        ))}
      </div>

      <div className="md:hidden">
        <div className="grid grid-cols-2" role="tablist" aria-label="Cafés or brands">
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
        <SidePanel side={sides.find((item) => item.id === side) ?? sides[1]} compact />
      </div>
    </section>
  )
}

export default ProblemSection
