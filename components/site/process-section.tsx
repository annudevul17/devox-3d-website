import { Reveal } from '@/components/motion/reveal'
import { processSteps } from '@/lib/content/site'

export function ProcessSection() {
  return (
    <section aria-labelledby="process-title" className="flex flex-col gap-14 px-5 pt-12 pb-40 md:px-10 md:pb-56">
      <Reveal>
        <p className="mb-4 font-sans text-xs uppercase tracking-[0.22em] text-muted-foreground">Creative process</p>
        <h2 id="process-title" className="max-w-3xl font-sans text-4xl leading-[1.05] font-medium tracking-tight text-balance md:text-6xl">
          How an idea becomes something you can <em className="font-serif font-normal italic">feel</em>.
        </h2>
      </Reveal>

      <ol className="grid grid-cols-1 gap-px bg-border md:grid-cols-2 lg:grid-cols-4">
        {processSteps.map((step, i) => (
          <li key={step.n} className="bg-background">
            <Reveal delay={i * 0.1} className="flex h-full flex-col gap-10 p-6 md:p-8">
              <div className="flex items-center gap-3">
                <span className="font-serif text-4xl leading-none text-primary">{step.n}</span>
                <span className="h-px flex-1 bg-border" aria-hidden="true" />
              </div>
              <div className="flex flex-col gap-3">
                <h3 className="font-sans text-2xl font-medium">{step.title}</h3>
                <p className="font-sans text-sm leading-relaxed text-pretty text-muted-foreground">{step.body}</p>
              </div>
            </Reveal>
          </li>
        ))}
      </ol>
    </section>
  )
}
