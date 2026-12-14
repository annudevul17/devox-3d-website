import { ScrollCaption } from '@/components/motion/scroll-caption'
import { Track } from '@/components/motion/track'
import { ProjectStage } from './project-stage'

/** Act III (Gyre): the rotating tunnel unfurls into the selected-work gallery. */
export function WorkAct() {
  return (
    <Track trackId="gyre" id="work" aria-label="Selected work">
      <Track trackId="gyre-intro" className="h-[300svh]">
        <div className="pointer-events-none sticky top-0 grid h-svh place-items-center px-5 text-center">
          <ScrollCaption track="gyre-intro" from={0} to={0.3} className="flex flex-col items-center gap-5">
            <p className="font-sans text-xs uppercase tracking-[0.22em] text-muted-foreground">DEVOX presents</p>
            <h2 className="font-serif text-7xl leading-none md:text-9xl">Selected Work</h2>
            <p className="font-sans text-sm text-muted-foreground">Placeholder case studies, in orbit until they are ready.</p>
            <span className="mt-2 h-px w-40 bg-foreground/50" aria-hidden="true" />
          </ScrollCaption>
        </div>
        <div className="pointer-events-none sticky top-0 -mt-[100svh] flex h-svh items-end px-5 pb-12 md:px-10 md:pb-16">
          <ScrollCaption track="gyre-intro" from={0.42} to={0.66} className="flex max-w-md flex-col gap-3">
            <p className="font-sans text-xs tracking-[0.22em] text-muted-foreground">— 01</p>
            <p className="font-serif text-4xl leading-tight text-balance md:text-5xl">Every frame is a real interface.</p>
          </ScrollCaption>
        </div>
      </Track>

      <ProjectStage />

      <Track trackId="gyre-outro" className="h-[220svh]">
        <div className="pointer-events-none sticky top-0 grid h-svh place-items-center px-5 text-center">
          <ScrollCaption track="gyre-outro" from={0.2} to={0.7} className="flex flex-col items-center gap-6">
            <p className="font-serif text-6xl leading-none text-balance md:text-8xl">Your project, next.</p>
            <a href="#contact" className="font-sans text-xs uppercase tracking-[0.22em] underline-offset-8 hover:underline">
              Start a conversation
            </a>
          </ScrollCaption>
        </div>
      </Track>
    </Track>
  )
}
