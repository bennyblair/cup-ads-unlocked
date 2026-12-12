import { type FormEvent, useState } from "react"
import { ArrowRight, CheckCircle2 } from "lucide-react"
import { Link } from "react-router-dom"

import { HeroButton } from "@/components/ui/hero-button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { submitNetlifyForm } from "@/lib/netlify-forms"
import { cn } from "@/lib/utils"

const sides = [
  {
    id: "brand",
    kicker: "I'm a brand",
    title: "Put your campaign in hand.",
    body: "Tell us who you want to reach and where you want the cups to land.",
    href: "/advertiser-form",
    cta: "Build a campaign brief",
  },
  {
    id: "cafe",
    kicker: "I run a café",
    title: "Get your cup costs covered.",
    body: "Join the network and tell us what your café needs each week.",
    href: "/cafe-form",
    cta: "Apply as a café",
  },
] as const

const SideCard = ({ side }: { side: (typeof sides)[number] }) => {
  const isBrand = side.id === "brand"
  return (
    <article
      id={isBrand ? "brand-cta" : "cafe-join"}
      className={
        isBrand
          ? "h-full bg-primary p-5 text-primary-foreground md:p-10 lg:p-12"
          : "h-full bg-accent p-5 text-accent-foreground md:p-10 lg:p-12"
      }
    >
      <p className={`text-xs font-bold uppercase tracking-[0.2em] ${isBrand ? "text-accent" : ""}`}>
        {side.kicker}
      </p>
      <h3 className="mt-4 font-display text-3xl uppercase leading-[0.95] md:mt-8 md:text-6xl md:leading-[0.9]">
        {side.title}
      </h3>
      <p className={`mt-3 max-w-lg text-base leading-relaxed md:mt-6 md:text-lg ${isBrand ? "text-primary-foreground/75" : "text-accent-foreground/75"}`}>
        {side.body}
      </p>
      <Link
        to={side.href}
        className={`mt-5 inline-flex items-center gap-2 border-b-2 pb-1 text-sm font-bold uppercase tracking-[0.1em] md:mt-9 ${isBrand ? "border-accent" : "border-foreground"}`}
      >
        {side.cta} <ArrowRight className="h-4 w-4" />
      </Link>
    </article>
  )
}

const CTASection = () => {
  const [submissionState, setSubmissionState] = useState<"idle" | "submitting" | "success" | "error">("idle")
  const [side, setSide] = useState<(typeof sides)[number]["id"]>("brand")

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = event.currentTarget
    setSubmissionState("submitting")

    try {
      await submitNetlifyForm("contact-form", form)
      form.reset()
      setSubmissionState("success")
    } catch {
      setSubmissionState("error")
    }
  }

  return (
    <section id="cta" className="paper-noise border-b-2 border-foreground py-8 sm:py-14 md:py-24">
      <div className="container-custom">
        <span className="eyebrow mb-7">Choose your side</span>
        <h2 className="heading-section max-w-5xl">Ready for the next coffee run?</h2>

        <div className="mt-8 border-2 border-foreground md:grid md:grid-cols-2">
          <div className="grid grid-cols-2 md:hidden" role="tablist" aria-label="Choose your side">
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
                    selected
                      ? item.id === "brand"
                        ? "bg-primary text-primary-foreground"
                        : "bg-accent text-accent-foreground"
                      : "bg-background text-foreground"
                  }`}
                >
                  {item.kicker}
                </button>
              )
            })}
          </div>
          {sides.map((item, index) => (
            <div
              key={item.id}
              className={cn(
                index > 0 && "md:border-l-2 md:border-foreground",
                side === item.id ? undefined : "max-md:hidden",
              )}
            >
              <SideCard side={item} />
            </div>
          ))}
        </div>

        <div className="mt-8 grid gap-6 border-t-2 border-foreground pt-8 sm:mt-12 sm:gap-10 sm:pt-10 lg:grid-cols-[0.75fr_1.25fr]">
          <div>
            <p className="font-display text-4xl uppercase leading-[0.95] sm:text-5xl">Not sure where you fit?</p>
            <p className="mt-5 max-w-md text-lg leading-relaxed text-muted-foreground">Send a straight question. It goes to the CupSpace team.</p>
            <a className="mt-6 inline-block border-b-2 border-foreground text-sm font-bold" href="mailto:info@cupspace.com.au">info@cupspace.com.au</a>
          </div>

          <div className="poster-panel p-4 sm:p-8">
            {submissionState === "success" ? (
              <div className="flex min-h-[360px] flex-col items-center justify-center text-center">
                <CheckCircle2 className="h-14 w-14 text-primary" />
                <h3 className="mt-5 font-display text-3xl uppercase">Message received</h3>
                <p className="mt-3 max-w-sm text-muted-foreground">The CupSpace team will reply shortly.</p>
              </div>
            ) : (
              <form name="contact-form" method="POST" data-netlify="true" data-netlify-honeypot="bot-field" onSubmit={handleSubmit} className="space-y-5">
                <input type="hidden" name="form-name" value="contact-form" />
                <div className="hidden"><label>Do not fill this out: <input name="bot-field" /></label></div>
                <div className="grid gap-5 sm:grid-cols-2">
                  <div><Label htmlFor="firstName">First name</Label><Input id="firstName" name="firstName" autoComplete="given-name" className="mt-2" required /></div>
                  <div><Label htmlFor="lastName">Last name</Label><Input id="lastName" name="lastName" autoComplete="family-name" className="mt-2" required /></div>
                </div>
                <div className="grid gap-5 sm:grid-cols-2">
                  <div><Label htmlFor="email">Email</Label><Input id="email" name="email" type="email" autoComplete="email" className="mt-2" required /></div>
                  <div><Label htmlFor="company">Company</Label><Input id="company" name="company" autoComplete="organization" className="mt-2" /></div>
                </div>
                <div><Label htmlFor="message">Message</Label><Textarea id="message" name="message" className="mt-2" rows={4} required /></div>
                <HeroButton type="submit" disabled={submissionState === "submitting"}>{submissionState === "submitting" ? "Sending..." : "Send it"}</HeroButton>
                {submissionState === "error" && <p role="alert" className="text-sm font-bold text-destructive">We could not send this. Try again or email info@cupspace.com.au.</p>}
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

export default CTASection
