import { type FormEvent, useState } from "react"
import { CheckCircle2 } from "lucide-react"

import { HeroButton } from "@/components/ui/hero-button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { submitNetlifyForm } from "@/lib/netlify-forms"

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
        <h2
          id="plan-heading"
          className="font-display text-3xl uppercase leading-[0.95] tracking-[-0.03em] sm:text-4xl"
        >
          Request a campaign
        </h2>
        <p className="mt-3 max-w-xl text-base font-medium leading-relaxed text-muted-foreground">
          Name, email, phone and suburb. The CupSpace team will be in touch.
        </p>

        <div className="mt-6 border-2 border-foreground bg-card p-4 shadow-elegant sm:p-6">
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
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_1fr_auto] lg:items-end">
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
                  <Label htmlFor="lead-phone">Phone</Label>
                  <Input
                    id="lead-phone"
                    name="phone"
                    type="tel"
                    autoComplete="tel"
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
