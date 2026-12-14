'use client'

import { Menu, X } from 'lucide-react'
import { type MouseEvent, useEffect, useRef, useState } from 'react'
import { scrollToTarget } from '@/components/motion/smooth-scroll'
import { navLinks } from '@/lib/content/site'
import { experience, getProgress } from '@/lib/experience/store'
import { gsap } from '@/lib/motion/gsap'
import { DevoxMark } from './devox-mark'

export function SiteNav() {
  const header = useRef<HTMLElement>(null)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const tick = () => {
      if (!header.current) return
      const light = experience.active === 'atom' && getProgress('atom-ramp', -1) < 0.45 && window.scrollY < window.innerHeight * 6
      header.current.dataset.tone = light && !open ? 'light' : 'dark'
    }
    gsap.ticker.add(tick)
    return () => gsap.ticker.remove(tick)
  }, [open])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const go = (e: MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault()
    setOpen(false)
    scrollToTarget(href === '#top' ? 0 : href)
  }

  return (
    <header ref={header} data-tone="light" className="site-nav fixed inset-x-0 top-0 z-50">
      <nav aria-label="Primary" className="flex items-center justify-between px-5 py-5 md:px-10 md:py-7">
        <a href="#top" onClick={(e) => go(e, '#top')} className="flex items-center gap-3" aria-label="DEVOX, back to top">
          <DevoxMark className="size-7" />
          <span className="font-sans text-sm font-semibold tracking-[0.28em]">DEVOX</span>
        </a>

        <ul className="hidden items-center gap-9 md:flex">
          {navLinks.map((link) => (
            <li key={link.href}>
              <a href={link.href} onClick={(e) => go(e, link.href)} className="nav-link font-sans text-xs uppercase tracking-[0.22em]">
                {link.label}
              </a>
            </li>
          ))}
        </ul>

        <button
          type="button"
          className="flex size-10 items-center justify-center md:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </nav>

      {open && (
        <div id="mobile-menu" className="flex h-[calc(100svh-5rem)] flex-col justify-between bg-background px-5 pb-10 md:hidden">
          <ul className="flex flex-col gap-2 pt-6">
            {navLinks.map((link, i) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  onClick={(e) => go(e, link.href)}
                  className="flex items-baseline gap-4 border-b border-border py-4 font-serif text-5xl text-foreground"
                >
                  <span className="font-sans text-xs text-muted-foreground">{`0${i + 1}`}</span>
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
          <p className="font-sans text-sm leading-relaxed text-muted-foreground">Creative digital agency. Design, code and motion.</p>
        </div>
      )}
    </header>
  )
}
