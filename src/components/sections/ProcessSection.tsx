import type { LucideIcon } from "lucide-react"
import {
  ArrowDown,
  ArrowRight,
  BadgeCheck,
  ClipboardList,
  CupSoda,
  MapPin,
  PenTool,
  PiggyBank,
  QrCode,
} from "lucide-react"
import { Link } from "react-router-dom"

import { heroButtonVariants } from "@/components/ui/hero-button"
import { cn } from "@/lib/utils"

export type JourneyAudience = "brand" | "cafe"

type Step = {
  number: string
  title: string
  body: string
  icon: LucideIcon
  cta?: string
  href?: string
}

const brandSteps: Step[] = [
  {
    number: "01",
    title: "Name the suburb",
    body: "Tell us the suburb you want to reach, and the goal.",
    icon: MapPin,
  },
  {
    number: "02",
    title: "You approve the cafés",
    body: "We find the right cafés with you. You approve them before anything is printed, and before you commit.",
    icon: BadgeCheck,
  },
  {
    number: "03",
    title: "We design the cup",
    body: "Send your logo. CupSpace handles the artwork.",
    icon: PenTool,
  },
  {
    number: "04",
    title: "Served and scanned",
    body: "Cups go over the counter at your approved cafés. Track every QR scan.",
    icon: QrCode,
    cta: "Request a campaign",
    href: "#plan",
  },
]

const cafeSteps: Step[] = [
  {
    number: "01",
    title: "Tell us about your café",
    body: "Share your café and how many cups you use each week.",
    icon: ClipboardList,
  },
  {
    number: "02",
    title: "Free cups arrive",
    body: "Receive free branded takeaway cups.",
    icon: CupSoda,
  },
  {
    number: "03",
    title: "Cut a recurring cost",
    body: "Take a cup cost out of the business, every week.",
    icon: PiggyBank,
    cta: "Join as a café",
    href: "/cafe-form",
  },
]

const audiences = [
  {
    id: "brand" as const,
    label: "I'm a brand",
    pitchTitle: "Reach that leaves the screen.",
    pitch:
      "Put your campaign in people's hands, choose the areas that matter, and use trackable QR codes to turn attention into action.",
    steps: brandSteps,
  },
  {
    id: "cafe" as const,
    label: "I'm a café",
    pitchTitle: "Cups cost money. Ours don't.",
    pitch:
      "CupSpace supplies branded takeaway cups at no cost, helping cafés remove a recurring expense without changing how they serve coffee.",
    steps: cafeSteps,
  },
]

const ProcessSection = ({
  audience,
  onAudienceChange,
}: {
  audience: JourneyAudience
  onAudienceChange: (audience: JourneyAudience) => void
}) => {
  const active = audiences.find((item) => item.id === audience) ?? audiences[0]
  const rowClass = audience === "brand" ? "md:grid-cols-2 xl:grid-cols-4" : "md:grid-cols-3"

  return (
    <section id="journey" className="relative overflow-hidden border-b-2 border-foreground bg-foreground py-12 text-background sm:py-16 md:py-20">
      <div
        aria-hidden
        className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 text-background/15 halftone"
      />
      <div className="container-custom relative">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <span className="eyebrow mb-6 border-background bg-accent">Choose your path</span>
            <h2 id="journey-heading" className="font-display text-4xl uppercase leading-[0.95] tracking-[-0.04em] sm:text-7xl sm:leading-[0.9] md:text-8xl">
              How it moves.
            </h2>
          </div>
          <p className="max-w-sm text-lg leading-relaxed text-background/70">
            Brands choose the cafés. Cafés get the cups.
          </p>
        </div>

        <div className="mt-8 grid max-w-xl grid-cols-2 border-2 border-background" role="tablist" aria-label="Choose your path">
          {audiences.map((item) => {
            const selected = audience === item.id
            return (
              <button
                key={item.id}
                id={`journey-tab-${item.id}`}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-controls="journey-panel"
                onClick={() => onAudienceChange(item.id)}
                className={cn(
                  "min-h-14 px-3 text-sm font-bold uppercase tracking-[0.08em] transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent sm:px-4",
                  selected
                    ? item.id === "brand"
                      ? "bg-primary text-primary-foreground"
                      : "bg-accent text-accent-foreground"
                    : "bg-foreground text-background/70 hover:text-background",
                )}
              >
                {item.label}
              </button>
            )
          })}
        </div>

        <div
          key={active.id}
          className={cn(
            "journey-step mt-6 border-2 border-foreground p-4 shadow-[6px_6px_0_hsl(var(--background))] sm:p-6",
            audience === "brand"
              ? "bg-accent text-accent-foreground"
              : "bg-primary text-primary-foreground",
          )}
        >
          <h3 className="max-w-4xl font-display text-3xl uppercase leading-[0.95] tracking-[-0.03em] sm:text-5xl">
            {active.pitchTitle}
          </h3>
          <p className="mt-3 max-w-2xl text-base leading-relaxed sm:text-lg">
            {active.pitch}
          </p>
        </div>

        <div
          id="journey-panel"
          role="tabpanel"
          aria-labelledby={`journey-tab-${active.id}`}
          className="relative mt-8"
        >
          <ol className={cn("grid items-stretch gap-3 sm:gap-4", rowClass)}>
            {active.steps.map((step, index) => {
              const Icon = step.icon
              const isLast = index === active.steps.length - 1
              return (
                <li
                  key={step.number}
                  className="journey-step relative flex h-full"
                  style={{ animationDelay: `${index * 70}ms` }}
                >
                  <article className="flex h-full w-full flex-col border-2 border-foreground bg-background p-4 text-foreground shadow-[5px_5px_0_hsl(var(--accent))] sm:p-5">
                    <div className="flex items-center gap-3">
                      <span
                        className={cn(
                          "relative z-10 flex h-14 w-14 shrink-0 items-center justify-center border-2 border-foreground",
                          audience === "brand"
                            ? "bg-primary text-primary-foreground"
                            : "bg-accent text-accent-foreground",
                        )}
                      >
                        <Icon className="h-6 w-6" aria-hidden />
                      </span>
                      <span className="font-display text-4xl leading-none text-accent [-webkit-text-stroke:1.5px_hsl(var(--foreground))]">
                        {step.number}
                      </span>
                    </div>
                    <h3 className="mt-5 font-display text-2xl uppercase leading-[0.95] tracking-[-0.03em]">
                      {step.title}
                    </h3>
                    <p className="mt-3 flex-1 text-base leading-relaxed text-foreground/75">{step.body}</p>
                    {step.cta && step.href && (
                      <div className="mt-6">
                        {step.href.startsWith("/") ? (
                          <Link
                            to={step.href}
                            className={heroButtonVariants({
                              variant: "accent",
                              className: "w-full",
                            })}
                          >
                            {step.cta} <ArrowRight className="ml-2 h-4 w-4" />
                          </Link>
                        ) : (
                          <a
                            href={step.href}
                            className={heroButtonVariants({
                              variant: "primary",
                              className: "w-full",
                            })}
                          >
                            {step.cta} <ArrowRight className="ml-2 h-4 w-4" />
                          </a>
                        )}
                      </div>
                    )}
                  </article>
                  {!isLast && (
                    <span
                      aria-hidden
                      className="absolute -bottom-3 left-7 z-10 flex h-6 w-6 items-center justify-center border-2 border-foreground bg-accent text-foreground md:hidden"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </span>
                  )}
                  {!isLast && (
                    <span
                      aria-hidden
                      className={cn(
                        "absolute top-9 z-10 hidden h-7 w-7 items-center justify-center border-2 border-foreground bg-accent text-foreground",
                        audience === "brand" ? "-right-4 xl:flex" : "-right-[1.15rem] md:flex",
                      )}
                    >
                      <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  )}
                </li>
              )
            })}
          </ol>
        </div>
      </div>
    </section>
  )
}

export default ProcessSection
