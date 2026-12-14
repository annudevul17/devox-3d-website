'use client'

import { useEffect, useRef, useState } from 'react'
import { scrollToTarget } from '@/components/motion/smooth-scroll'
import { Track } from '@/components/motion/track'
import { projects } from '@/lib/content/site'
import { experience, getProgress } from '@/lib/experience/store'
import { gsap } from '@/lib/motion/gsap'
import { cn } from '@/lib/utils'
import { ProjectCard } from './project-card'

/** Pinned gallery: scroll steps through projects and tells the Gyre scene which one to float. */
export function ProjectStage() {
  const [focus, setFocus] = useState(0)
  const track = useRef<HTMLDivElement>(null)
  const panel = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let last = -1
    const tick = () => {
      const p = getProgress('projects', -1)
      const index = Math.min(projects.length - 1, Math.max(0, Math.floor(p * projects.length)))
      const shown = p > -0.2 && p < 1.15
      if (panel.current) panel.current.style.opacity = shown ? '1' : '0'
      if (index !== last) {
        last = index
        experience.projectFocus = index
        setFocus(index)
      }
    }
    gsap.ticker.add(tick)
    return () => gsap.ticker.remove(tick)
  }, [])

  const jumpTo = (i: number) => {
    const el = track.current?.parentElement?.querySelector<HTMLElement>('[data-track="projects"]')
    if (!el) return
    const top = el.getBoundingClientRect().top + window.scrollY
    const length = el.offsetHeight - window.innerHeight
    scrollToTarget(top + ((i + 0.5) / projects.length) * length)
  }

  return (
    <div ref={track}>
      <Track trackId="projects" style={{ height: `${(projects.length + 1) * 100}svh` }}>
        <div ref={panel} className="sticky top-0 flex h-svh flex-col justify-end px-5 pb-10 transition-opacity duration-500 md:px-10 md:pb-14">
          <div className="flex items-end justify-between gap-10">
            <div className="grid grid-cols-1 grid-rows-1">
              {projects.map((project, i) => (
                <ProjectCard key={project.id} project={project} index={i} active={i === focus} />
              ))}
            </div>

            <nav aria-label="Project index" className="hidden md:block">
              <ul className="flex flex-col items-end gap-2">
                {projects.map((project, i) => (
                  <li key={project.id}>
                    <button
                      type="button"
                      onClick={() => jumpTo(i)}
                      aria-current={i === focus ? 'true' : undefined}
                      className={cn(
                        'flex items-center gap-3 font-sans text-xs transition-colors',
                        i === focus ? 'text-foreground' : 'text-muted-foreground hover:text-foreground',
                      )}
                    >
                      {project.title}
                      <span className={cn('h-px bg-current transition-all duration-500', i === focus ? 'w-8' : 'w-3')} aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </div>
      </Track>
    </div>
  )
}
