import { useState } from "react"

import SiteHeader from "@/components/layout/SiteHeader"
import CampaignPlanSection from "@/components/sections/CampaignPlanSection"
import CTASection from "@/components/sections/CTASection"
import Footer from "@/components/sections/Footer"
import ExplainerVideoSection from "@/components/sections/ExplainerVideoSection"
import KrakenCampaignSection from "@/components/sections/KrakenCampaignSection"
import HeroSection from "@/components/sections/HeroSection"
import NetworkSection from "@/components/sections/NetworkSection"
import ProblemSection from "@/components/sections/ProblemSection"
import ProcessSection, { type JourneyAudience } from "@/components/sections/ProcessSection"
import SolutionSection from "@/components/sections/SolutionSection"

const Index = () => {
  const [audience, setAudience] = useState<JourneyAudience>("brand")

  const chooseAudience = (next: JourneyAudience) => {
    setAudience(next)
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    document.getElementById("journey")?.scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",
      block: "start",
    })
  }

  return (
    <div className="public-site">
      <SiteHeader />
      <main>
        <HeroSection onChooseAudience={chooseAudience} />
        <ProcessSection audience={audience} onAudienceChange={setAudience} />
        <KrakenCampaignSection />
        <ExplainerVideoSection />
        <CampaignPlanSection />
        <ProblemSection />
        <SolutionSection />
        <NetworkSection />
        <CTASection />
      </main>
      <Footer />
    </div>
  )
}

export default Index
