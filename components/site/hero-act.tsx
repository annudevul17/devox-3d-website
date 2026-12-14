import { ArrowDownRight, ArrowUpRight } from 'lucide-react'
import { ScrollCaption } from '@/components/motion/scroll-caption'
import { Track } from '@/components/motion/track'

/** Act I (Atom): hero, agency introduction and the diagonal ramp hand-off. */
export function HeroAct() {
  return (
    <Track trackId="atom" id="top" className="text-background">
      <Track trackId="atom-orbit" className="h-[320svh]">
        <div className="pointer-events-none sticky top-0 h-svh overflow-hidden">
          <ScrollCaption
            track="atom-orbit"
            from={0}
            to={0.34}
            className="flex h-full flex-col justify-between px-5 pt-24 pb-6 md:px-10 md:pt-32 md:pb-10"
          >
            <h1 className="max-w-[11ch] font-sans text-4xl leading-[1.02] font-medium tracking-tight text-balance md:text-6xl lg:text-7xl">
              We create digital experiences that <em className="font-serif font-normal italic">move</em> people.
            </h1>

            <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
              <a
                href="#contact"
                className="group flex w-full max-w-60 flex-col justify-between gap-10 bg-background p-4 text-foreground transition-colors hover:bg-primary md:max-w-64"
              >
                <span className="font-sans text-xs uppercase tracking-[0.22em] text-muted-foreground group-hover:text-foreground">
                  Project inquiry
                </span>
                <span className="flex items-center justify-between font-sans text-sm font-medium">
                  Start a project
                  <span className="flex size-7 items-center justify-center rounded-full bg-foreground text-background transition-transform group-hover:rotate-45">
                    <ArrowUpRight className="size-4" aria-hidden="true" />
                  </span>
                </span>
              </a>
              <div className="flex max-w-sm flex-col gap-4 md:items-end md:text-right">
                <p className="font-sans text-xl leading-snug font-medium text-pretty md:text-2xl">
                  A studio for design, code and <em className="font-serif font-normal italic">real-time</em> 3D.
                </p>
                <p className="flex items-center gap-2 font-sans text-xs uppercase tracking-[0.22em] opacity-60">
                  <ArrowDownRight className="size-4" aria-hidden="true" />
                  Scroll to start
                </p>
              </div>
            </div>
          </ScrollCaption>
        </div>

        <div className="pointer-events-none sticky top-0 -mt-[100svh] h-svh overflow-hidden">
          <ScrollCaption
            track="atom-orbit"
            from={0.62}
            to={0.96}
            className="flex h-full flex-col justify-end px-5 pb-10 md:px-10 md:pb-14"
          >
            <div className="flex max-w-md flex-col gap-5 md:ml-auto md:mr-[6vw]">
              <span className="font-serif text-5xl leading-none">01</span>
              <h2 className="font-sans text-3xl leading-tight font-medium text-balance md:text-4xl">
                A small studio for bold, considered digital work.
              </h2>
              <p className="font-sans text-base leading-relaxed text-pretty opacity-75">
                DEVOX is a creative digital agency. We pair strategy and art direction with engineering, so ideas
                arrive on screen exactly as intended: fast, accessible and unmistakably yours.
              </p>
            </div>
          </ScrollCaption>
        </div>
      </Track>

      <Track trackId="atom-ramp" className="h-[220svh]">
        <div className="pointer-events-none sticky top-0 flex h-svh items-end px-5 pb-12 md:px-10">
          <ScrollCaption track="atom-ramp" from={0.8} to={1} className="text-foreground">
            <p className="font-sans text-xs uppercase tracking-[0.22em] text-muted-foreground">What we do</p>
          </ScrollCaption>
        </div>
      </Track>
    </Track>
  )
}
