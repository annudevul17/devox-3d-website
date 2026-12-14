import { Quote } from 'lucide-react'
import { Reveal } from '@/components/motion/reveal'

const SLOTS = 3

/** Intentionally empty: real client quotes are added only once they are approved. */
export function TestimonialsSection() {
  return (
    <section aria-labelledby="testimonials-title" className="flex flex-col gap-12 px-5 py-28 md:px-10 md:py-40">
      <Reveal className="flex flex-col gap-4">
        <p className="font-sans text-xs uppercase tracking-[0.22em] text-muted-foreground">Testimonials</p>
        <h2 id="testimonials-title" className="max-w-2xl font-sans text-4xl leading-[1.05] font-medium tracking-tight text-balance md:text-5xl">
          Kind words, <em className="font-serif font-normal italic">once they are real</em>.
        </h2>
      </Reveal>
      <ul className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {Array.from({ length: SLOTS }, (_, i) => (
          <li key={i}>
            <Reveal delay={i * 0.08} className="flex h-full min-h-56 flex-col justify-between gap-8 border border-dashed border-border p-6">
              <Quote className="size-6 text-secondary" aria-hidden="true" />
              <div className="flex flex-col gap-2">
                <p className="font-sans text-sm font-medium">Testimonial slot {i + 1}</p>
                <p className="font-sans text-sm leading-relaxed text-muted-foreground">
                  Reserved for an approved client quote. Nothing here is invented.
                </p>
              </div>
            </Reveal>
          </li>
        ))}
      </ul>
    </section>
  )
}
