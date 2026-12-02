import { ArrowRight } from "lucide-react"
import { Link } from "react-router-dom"

import KrakenVideoPlayer from "@/components/sections/KrakenVideoPlayer"

const KrakenCampaignSection = () => (
  <section
    id="kraken-campaign"
    aria-labelledby="kraken-campaign-heading"
    className="border-b-2 border-foreground bg-background py-12 sm:py-16 lg:py-20"
  >
    <div className="container-custom flex flex-col items-center gap-8 text-center md:flex-row md:justify-center md:gap-16 md:text-left">
      <div className="max-w-md">
        <h2
          id="kraken-campaign-heading"
          className="font-display text-3xl uppercase leading-[1.02] tracking-[-0.03em] sm:text-5xl"
        >
          This is what a campaign looks like out in the world.
        </h2>
        <Link
          to="/case-studies/kraken"
          className="mt-7 inline-flex min-h-12 items-center gap-2 border-b-2 border-primary pb-1 text-sm font-bold uppercase tracking-[0.1em] text-foreground transition hover:text-primary"
        >
          See the Kraken campaign <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
      <div className="w-full md:w-[360px] md:shrink-0">
        <KrakenVideoPlayer
          maxWidth="360px"
          className="rounded-2xl border-2 border-foreground shadow-elegant"
        />
      </div>
    </div>
  </section>
)

export default KrakenCampaignSection
