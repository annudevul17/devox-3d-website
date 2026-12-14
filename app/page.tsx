import { ExperienceRoot } from '@/components/experience/experience-root'
import { SmoothScroll } from '@/components/motion/smooth-scroll'
import { AboutAct } from '@/components/site/about-act'
import { ContactSection } from '@/components/site/contact-section'
import { HeroAct } from '@/components/site/hero-act'
import { ProcessSection } from '@/components/site/process-section'
import { ServicesSection } from '@/components/site/services-section'
import { SiteFooter } from '@/components/site/site-footer'
import { SiteNav } from '@/components/site/site-nav'
import { TestimonialsSection } from '@/components/site/testimonials-section'
import { WorkAct } from '@/components/site/work-act'

export default function Page() {
  return (
    <>
      <SmoothScroll />
      <ExperienceRoot />
      <SiteNav />
      <main className="relative z-10">
        <HeroAct />
        <ServicesSection />
        <ProcessSection />
        <AboutAct />
        <WorkAct />
        <TestimonialsSection />
        <ContactSection />
      </main>
      <div className="relative z-10">
        <SiteFooter />
      </div>
    </>
  )
}
