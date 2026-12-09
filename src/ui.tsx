import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Network, ChevronDown } from 'lucide-react'

export const button = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-[9px] px-4 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-muted'
export const variants = { primary: 'bg-med text-white hover:bg-[#08665e]', secondary: 'border border-line bg-white text-navy hover:bg-canvas', quiet: 'text-navy hover:bg-slate-100', dark: 'bg-navy text-white hover:bg-[#1b4054]' }
export const panel = 'rounded-lg border border-line bg-white'
export const input = 'w-full min-h-11 rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-ink placeholder:text-muted focus:border-med'
export const shell = 'mx-auto w-full max-w-[1360px] px-5 sm:px-9 lg:px-[60px]'
export function Button({ variant = 'primary', className = '', ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: keyof typeof variants }) {
  return <button type="button" className={`${button} ${variants[variant]} ${className}`} {...props} />
}
export function Brand({ inverse = false }: { inverse?: boolean }) {
  return <a href="#home" className={`inline-flex min-h-11 shrink-0 items-center gap-3 ${inverse ? 'text-white' : 'text-navy'}`} aria-label="Med-PEFT home">
    <span className={`grid size-9 place-items-center ${inverse ? 'text-[#afdbd3]' : 'text-med'}`}>
      <svg width="29" height="29" viewBox="0 0 32 32" fill="none" aria-hidden="true">
        <path d="m16 4 10 6v12l-10 6-10-6V10l10-6Zm0 0v6m10 0-5 3m5 9-5-3m-5 9v-6M6 22l5-3m-5-9 5 3" stroke="currentColor" strokeWidth="1.35" strokeLinejoin="round"/>
        <path d="M16 12v8m-4-4h8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
        {[ [16,4],[26,10],[26,22],[16,28],[6,22],[6,10] ].map(([x,y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="1.65" fill="currentColor"/>)}
      </svg>
    </span>
    <span><span className="block font-heading text-[20px] leading-tight font-extrabold tracking-[-.04em]">Med-PEFT</span><span className={`block text-sm leading-tight ${inverse ? 'text-[#c3d7e0]' : 'text-muted'}`}>Clinical Intelligence</span></span>
  </a>
}
export function Eyebrow({ children }: { children: ReactNode }) {
  return <div className="text-sm font-semibold text-med">{children}</div>
}
export function Badge({ children, neutral = false }: { children: ReactNode; neutral?: boolean }) {
  return <span className={`inline-flex w-fit items-center gap-1.5 rounded-sm border px-2 py-0.5 text-xs font-medium ${neutral ? 'border-line bg-[#f8fafb] text-muted' : 'border-[#c9ddd8] bg-[#eff6f4] text-[#08675e]'}`}>{children}</span>
}
export function Notice({ children, error = false }: { children: ReactNode; error?: boolean }) {
  return <div role={error ? 'alert' : 'note'} className={`border-l-2 px-4 py-3 text-sm leading-relaxed ${error ? 'border-red-600 bg-red-50 text-red-900' : 'border-med bg-[#edf5f3] text-[#20514e]'}`}>{children}</div>
}
export function Heading({ label, title, description, action }: { label: string; title: string; description: string; action?: ReactNode }) {
  return <div className="mb-7 flex flex-wrap items-end justify-between gap-4 border-b border-line pb-5"><div><Eyebrow>{label}</Eyebrow><h1 className="mt-1 text-3xl font-bold tracking-[-.035em] text-navy sm:text-[38px]">{title}</h1><p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">{description}</p></div>{action}</div>
}
export function Disclosure({ title, children }: { title: ReactNode; children: ReactNode }) {
  return <details className="group rounded-lg border border-line bg-white"><summary className="flex min-h-11 list-none items-center justify-between gap-3 px-4 py-2.5 font-semibold text-navy [&::-webkit-details-marker]:hidden">{title}<ChevronDown size={17} className="shrink-0 transition-transform group-open:rotate-180"/></summary><div className="border-t border-line p-4 leading-relaxed text-muted">{children}</div></details>
}
export function LinkButton({ href, children, variant = 'primary' }: { href: string; children: ReactNode; variant?: keyof typeof variants }) {
  return <a href={href} className={`${button} ${variants[variant]}`}>{children}</a>
}
export function ResearchLink() { return <LinkButton href="#analytics" variant="secondary">View research results</LinkButton> }
export function NetworkMark() { return <Network size={19} strokeWidth={1.7} /> }
