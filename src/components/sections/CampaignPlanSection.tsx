import { type FormEvent, useState } from "react"
import { ArrowRight, CheckCircle2 } from "lucide-react"
import { Link } from "react-router-dom"

import { HeroButton } from "@/components/ui/hero-button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { submitNetlifyForm } from "@/lib/netlify-forms"

const tiers = [
  { name: "Gold", cups: "30,000 cups", price: "$10,000" },
  { name: "Silver", cups: "20,000 cups", price: "$8,000" },
  { name: "Bronze", cups: "10,000 cups", price: "$5,000" },
] as const

const setHiddenField = (form: HTMLFormElement, name: string, value: string) => {
  const existing = form.elements.namedItem(name)
  if (existing instanceof HTMLInputElement) {
    existing.value = value
    return
  }

  const input = document.createElement("input")
  input.type = "hidden"
  input.name = name
  input.value = value
  form.appendChild(input)
}

const CampaignPlanSection = () => {
  const [submissionState, setSubmissionState] = useState<
    "idle" | "submitting" | "success" | "error"
  >("idle")

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    const name = String(data.get("name") ?? "").trim()
    const suburb = String(data.get("suburb") ?? "").trim()
    setHiddenField(form, "firstName", name)
    setHiddenField(form, "locations", suburb)
    setHiddenField(form, "requestType", "homepage-lead")
    setSubmissionState("submitting")

    try {
      await submitNetlifyForm("advertiser-form", form)
      form.reset()
      setSubmissionState("success")
    } catch {
      setSubmissionState("error")
    }
  }

  return (
    <section
      id="plan"
      aria-labelledby="plan-heading"
      className="border-b-2 border-foreground bg-background py-8 sm:py-12"
    >
      <div className="container-custom">
        <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-start lg:gap-12">
          <div>
            <span className="eyebrow mb-5">Campaign plans</span>
            <h2 id="plan-heading" className="font-display text-3xl uppercase leading-[0.95] tracking-[-0.03em] sm:text-5xl">
              Pick a cup run.
            </h2>
            <p className="mt-4 max-w-xl text-base font-medium leading-relaxed text-muted-foreground sm:text-lg">
              Every tier includes design, print, café delivery, QR scan tracking
              and launch photo proof.
            </p>
          </div>

          <div>
            <ul className="grid grid-cols-3 border-2 border-foreground bg-card">
              {tiers.map((tier) => (
                <li
                  key={tier.name}
                  className="border-r-2 border-foreground p-3 last:border-r-0 sm:p-5"
                >
                  <p className="text-[0.65rem] font-bold uppercase tracking-[0.14em] text-primary sm:text-xs">
                    {tier.name}
                  </p>
                  <p className="mt-2 font-display text-xl leading-none sm:text-3xl">
                    {tier.price}
                  </p>
                  <p className="mt-1 text-[0.65rem] font-bold uppercase tracking-[0.08em] sm:text-xs">
                    + GST
                  </p>
                  <p className="mt-3 text-xs font-medium text-muted-foreground sm:text-sm">
                    {tier.cups}
                  </p>
                </li>
              ))}
            </ul>
            <Link to="/advertiser-form" className="mt-5 inline-flex">
              <HeroButton>
                Plan a campaign <ArrowRight className="ml-2 h-4 w-4" />
              </HeroButton>
            </Link>
          </div>
        </div>

        <div className="mt-8 border-2 border-foreground bg-card p-4 shadow-elegant sm:mt-10 sm:p-6">
          {submissionState === "success" ? (
            <div className="flex flex-col items-start gap-3 py-4 sm:flex-row sm:items-center">
              <CheckCircle2 className="h-8 w-8 text-primary" />
              <div>
                <h3 className="font-display text-2xl uppercase">Request received</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  Thanks. The CupSpace team will contact you about a campaign in
                  your suburb.
                </p>
              </div>
            </div>
          ) : (
            <form
              name="advertiser-form"
              method="POST"
              action="/"
              data-netlify="true"
              data-netlify-honeypot="bot-field"
              onSubmit={handleSubmit}
            >
              <input type="hidden" name="form-name" value="advertiser-form" />
              <input type="hidden" name="requestType" value="homepage-lead" />
              <div className="hidden">
                <label>
                  Do not fill this out: <input name="bot-field" />
                </label>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_auto] lg:items-end">
                <div>
                  <Label htmlFor="lead-name">Name</Label>
                  <Input
                    id="lead-name"
                    name="name"
                    autoComplete="name"
                    required
                    className="mt-2"
                  />
                </div>
                <div>
                  <Label htmlFor="lead-email">Email</Label>
                  <Input
                    id="lead-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    className="mt-2"
                  />
                </div>
                <div>
                  <Label htmlFor="lead-suburb">Suburb</Label>
                  <Input
                    id="lead-suburb"
                    name="suburb"
                    autoComplete="address-level2"
                    required
                    className="mt-2"
                  />
                </div>
                <HeroButton
                  type="submit"
                  className="w-full lg:w-auto"
                  disabled={submissionState === "submitting"}
                >
                  {submissionState === "submitting" ? "Sending..." : "Send"}
                </HeroButton>
              </div>
              {submissionState === "error" && (
                <p role="alert" className="mt-3 text-sm font-bold text-destructive">
                  We could not send this. Try again or email info@cupspace.com.au.
                </p>
              )}
            </form>
          )}
        </div>
      </div>
    </section>
  )
}

export default CampaignPlanSection
