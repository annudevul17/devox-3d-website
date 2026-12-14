import type { Project } from '@/lib/content/site'
import { cn } from '@/lib/utils'

type ProjectCardProps = { project: Project; index: number; active: boolean }

/** Reusable project summary. Placeholders are labelled until real case studies are supplied. */
export function ProjectCard({ project, index, active }: ProjectCardProps) {
  return (
    <article
      aria-hidden={!active}
      className={cn(
        'col-start-1 row-start-1 flex max-w-md flex-col gap-4 transition-all duration-700',
        active ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-6 opacity-0',
      )}
    >
      <div className="flex items-center gap-3 font-sans text-xs tracking-[0.22em] text-muted-foreground">
        <span>{`0${index + 1}`}</span>
        <span className="h-px w-8 bg-border" aria-hidden="true" />
        <span className="uppercase">{project.discipline}</span>
      </div>
      <h3 className="font-serif text-6xl leading-none md:text-8xl">{project.title}</h3>
      <p className="font-sans text-base leading-relaxed text-pretty text-muted-foreground">{project.line}</p>
      <span className="w-fit border border-primary px-3 py-1.5 font-sans text-xs uppercase tracking-[0.22em] text-foreground">
        Placeholder project
      </span>
    </article>
  )
}
