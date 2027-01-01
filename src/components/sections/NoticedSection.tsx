const NoticedSection = () => (
  <section
    id="noticed"
    aria-labelledby="noticed-heading"
    className="poster-grid relative overflow-hidden border-b-2 border-foreground py-12 sm:py-16 md:py-20"
  >
    <div
      aria-hidden
      className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 text-foreground/10 halftone"
    />
    <div className="container-custom relative grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-end lg:gap-16">
      <div>
        <span className="eyebrow mb-6 sm:mb-7">Why cups work</span>
        <h2 id="noticed-heading" className="heading-section mb-0 max-w-4xl">
          Why coffee cups get noticed when other ads don't
        </h2>
      </div>
      <p className="max-w-xl border-l-4 border-primary pl-4 text-lg font-medium leading-relaxed text-muted-foreground sm:pl-5 sm:text-xl">
        Online ads get scrolled past in a split second, flyers go straight in the bin, and billboards get walked past without a glance. Coffee cup advertising is still fresh and novel, so people actually stop and notice it. Your brand sits in their hands while they drink their morning coffee, and because it's unexpected, people talk about it and even snap photos to send to friends. It's one of the few formats that guarantees your brand gets seen.
      </p>
    </div>
  </section>
)

export default NoticedSection
