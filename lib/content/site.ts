export const navLinks = [
  { label: 'Work', href: '#work' },
  { label: 'Services', href: '#services' },
  { label: 'About', href: '#about' },
  { label: 'Contact', href: '#contact' },
] as const

export const services = [
  {
    n: '01',
    title: 'UI/UX Design',
    body: 'Research-led product flows and interfaces that feel obvious the first time someone uses them.',
  },
  {
    n: '02',
    title: 'Website Design',
    body: 'Art-directed marketing sites with editorial pacing, strong type and a point of view.',
  },
  {
    n: '03',
    title: 'Web Development',
    body: 'Fast, accessible, production-grade builds on modern frameworks, made to be maintained.',
  },
  {
    n: '04',
    title: 'Branding & Visual Identity',
    body: 'Naming, marks, type systems and guidelines that hold up from favicon to billboard.',
  },
  {
    n: '05',
    title: 'Motion Design',
    body: 'Interaction choreography and brand motion that gives every state change intent.',
  },
  {
    n: '06',
    title: '3D Interactive Experiences',
    body: 'Real-time WebGL worlds, product stages and scroll-driven stories that run in the browser.',
  },
] as const

export const processSteps = [
  {
    n: '01',
    title: 'Discover',
    body: 'We dig into your audience, market and constraints until the real problem is on the table.',
  },
  {
    n: '02',
    title: 'Define',
    body: 'Strategy, structure and creative direction, agreed before a single pixel is pushed.',
  },
  {
    n: '03',
    title: 'Design',
    body: 'Interfaces, identity and motion developed together, prototyped in the medium they ship in.',
  },
  {
    n: '04',
    title: 'Develop',
    body: 'Engineered, tested and tuned for performance, then handed over with care and documentation.',
  },
] as const

export type Project = {
  id: string
  title: string
  discipline: string
  line: string
  bg: string
  fg: string
}

/** Temporary placeholders. Replace with real case studies once they are approved. */
export const projects: Project[] = [
  { id: 'atlas', title: 'Atlas', discipline: 'Brand + Website', line: 'Reserved for a brand and website case study.', bg: '#B51F2B', fg: '#E7E2DF' },
  { id: 'meridian', title: 'Meridian', discipline: 'Product UI/UX', line: 'Reserved for a product design case study.', bg: '#171717', fg: '#E7E2DF' },
  { id: 'halcyon', title: 'Halcyon', discipline: '3D Experience', line: 'Reserved for a real-time 3D case study.', bg: '#E7E2DF', fg: '#080808' },
  { id: 'vesper', title: 'Vesper', discipline: 'Motion Design', line: 'Reserved for a motion and identity case study.', bg: '#75151D', fg: '#E7E2DF' },
  { id: 'lumen', title: 'Lumen', discipline: 'Web Development', line: 'Reserved for an engineering case study.', bg: '#101827', fg: '#d9e2ff' },
]
