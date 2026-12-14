import { ArrowUpRight } from 'lucide-react'
import { Reveal } from '@/components/motion/reveal'
import { services } from '@/lib/content/site'

export function ServicesSection() {
  return (
    <section id="services" aria-labelledby="services-title" className="flex flex-col gap-14 px-5 py-28 md:px-10 md:py-40">
      <Reveal className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <h2 id="services-title" className="max-w-3xl font-sans text-4xl leading-[1.05] font-medium tracking-tight text-balance md:text-6xl">
          Six disciplines, <em className="font-serif font-normal italic">one</em> studio.
        </h2>
        <p className="max-w-sm font-sans text-base leading-relaxed text-pretty text-muted-foreground">
          Every engagement is staffed by designers and engineers working side by side, from first sketch to launch.
        </p>
      </Reveal>

      <ul className="grid grid-cols-1 border-t border-border md:grid-cols-2 lg:grid-cols-3">
        {services.map((service, i) => (
          <li key={service.n} className="border-b border-border md:odd:border-r lg:border-r lg:[&:nth-child(3n)]:border-r-0">
            <Reveal delay={(i % 3) * 0.08} className="h-full">
              <article className="service-card group relative flex h-full min-h-72 flex-col justify-between gap-12 p-6 md:p-8">
                <div className="flex items-start justify-between">
                  <span className="font-sans text-xs tracking-[0.22em] text-muted-foreground transition-colors group-hover:text-foreground">
                    {service.n}
                  </span>
                  <ArrowUpRight
                    aria-hidden="true"
                    className="size-5 -translate-x-2 translate-y-2 text-primary opacity-0 transition-all duration-500 group-hover:translate-0 group-hover:opacity-100"
                  />
                </div>
                <div className="flex flex-col gap-4">
                  <h3 className="font-sans text-2xl leading-tight font-medium text-balance transition-transform duration-500 group-hover:-translate-y-1 md:text-3xl">
                    {service.title}
                  </h3>
                  <p className="max-w-xs font-sans text-sm leading-relaxed text-pretty text-muted-foreground">{service.body}</p>
                </div>
              </article>
            </Reveal>
          </li>
        ))}
      </ul>
    </section>
  )
}
