import { ScrollCaption } from '@/components/motion/scroll-caption'
import { Track } from '@/components/motion/track'

/** Act II (The Drop): About DEVOX told across the canyon descent. */
export function AboutAct() {
  return (
    <Track trackId="drop" id="about" className="relative h-[640svh]" aria-label="About DEVOX">
      <div className="pointer-events-none sticky top-0 grid h-svh grid-cols-1 grid-rows-1 overflow-hidden px-5 md:px-10">
        <ScrollCaption track="drop" from={0.02} to={0.24} className="col-start-1 row-start-1 flex flex-col items-center pt-24 md:pt-28">
          <p className="font-sans text-4xl font-medium tracking-tight md:text-6xl">
            DEVOX<sup className="text-base align-super md:text-xl">®</sup>
          </p>
        </ScrollCaption>

        <ScrollCaption track="drop" from={0.03} to={0.2} className="col-start-1 row-start-1 flex items-end justify-between gap-6 pb-10 md:pb-14">
          <h2 className="font-sans text-4xl leading-[1.02] font-medium text-balance md:text-6xl">
            About the studio
            <br />
            <em className="font-serif font-normal italic">&amp; how we work</em>
          </h2>
          <p className="hidden font-sans text-xs uppercase tracking-[0.22em] text-muted-foreground md:block">Scroll to go under</p>
        </ScrollCaption>

        <ScrollCaption track="drop" from={0.27} to={0.37} className="col-start-1 row-start-1 flex items-end pb-12 md:pb-16">
          <div className="flex max-w-sm flex-col gap-3">
            <h3 className="font-serif text-4xl italic md:text-5xl">Spatial thinking.</h3>
            <p className="font-sans text-base leading-relaxed text-pretty text-muted-foreground">
              We design beyond the grid. Depth, light and movement become part of the interface, so every scroll
              carries meaning instead of just moving content.
            </p>
          </div>
        </ScrollCaption>

        <ScrollCaption track="drop" from={0.45} to={0.6} className="col-start-1 row-start-1 flex justify-end pt-28 md:pt-36">
          <div className="flex max-w-sm flex-col gap-3">
            <h3 className="font-serif text-4xl italic md:text-5xl">Immersion.</h3>
            <p className="font-sans text-base leading-relaxed text-pretty text-muted-foreground">
              Craft is the strategy. Engineers sit in design reviews, designers ship code, and every frame is tuned for
              performance on real devices.
            </p>
          </div>
        </ScrollCaption>

        <ScrollCaption track="drop" from={0.66} to={0.74} className="col-start-1 row-start-1 flex items-end pb-12 md:pb-16">
          <ul className="flex flex-wrap gap-x-10 gap-y-4 font-sans text-sm text-muted-foreground">
            <li>Independent studio</li>
            <li>Design and engineering under one roof</li>
            <li>Built for the long run</li>
          </ul>
        </ScrollCaption>

        <ScrollCaption track="drop" from={0.8} to={0.95} className="col-start-1 row-start-1 flex justify-center pt-24 text-center md:pt-28">
          <p className="max-w-xl font-sans text-4xl leading-[1.05] font-medium text-balance md:text-6xl">
            <em className="font-serif font-normal italic">The web</em> is more than a <em className="font-serif font-normal italic">flat page</em>.
          </p>
        </ScrollCaption>
      </div>
    </Track>
  )
}
