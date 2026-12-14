import { navLinks } from '@/lib/content/site'
import { DevoxMark } from './devox-mark'

export function SiteFooter() {
  return (
    <footer className="flex flex-col gap-16 bg-background px-5 pt-20 pb-8 md:px-10">
      <div className="flex flex-col justify-between gap-10 md:flex-row">
        <div className="flex items-center gap-3">
          <DevoxMark className="size-8 text-primary" />
          <span className="font-sans text-sm font-semibold tracking-[0.28em]">DEVOX</span>
        </div>
        <nav aria-label="Footer">
          <ul className="grid grid-cols-2 gap-x-16 gap-y-3">
            {navLinks.map((link) => (
              <li key={link.href}>
                <a href={link.href} className="nav-link font-sans text-xs uppercase tracking-[0.22em] text-muted-foreground hover:text-foreground">
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <p className="font-sans text-[22vw] leading-[0.8] font-semibold tracking-tighter text-card select-none" aria-hidden="true">
        DEVOX
      </p>
      <div className="flex flex-col justify-between gap-3 font-sans text-xs text-muted-foreground md:flex-row">
        <p>{`© ${new Date().getFullYear()} DEVOX. Creative digital agency.`}</p>
        <p>Design · Code · Motion · 3D</p>
      </div>
    </footer>
  )
}
