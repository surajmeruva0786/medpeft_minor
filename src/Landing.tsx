import { ArrowRight, ChevronRight } from 'lucide-react'
import { Brand, Eyebrow, LinkButton, Notice, ResearchLink, input, shell } from './ui'
import { metrics, specialists } from './data'
import type { FormEvent } from 'react'

function FlowNode({ x, y, width, name, detail, accent = false }: { x: number; y: number; width: number; name: string; detail: string; accent?: boolean }) {
  return <div className={`absolute flex h-[19%] items-center rounded-sm border px-[2%] ${accent ? 'border-[#81a69c] bg-[#e8f2ee]' : 'border-[#acbbb9] bg-white'}`} style={{ left: `${x}%`, top: `${y}%`, width: `${width}%` }}>
    <span className="min-w-0"><span className="block text-xs font-semibold leading-tight text-navy [overflow-wrap:anywhere] @min-[360px]:text-sm">{name}</span><span className="mt-1 hidden text-sm leading-tight text-muted @min-[480px]:block">{detail}</span></span>
  </div>
}

export function NetworkVisual() {
  return <div className="@container overflow-hidden rounded-lg border border-[#c7d4d0] bg-[#f9fbfa] text-navy">
    <div className="flex flex-wrap items-center justify-between gap-1 border-b border-[#c7d4d0] px-4 py-3.5 sm:px-5">
      <strong>How a case is reviewed</strong>
      <span className="text-sm text-muted">Synthetic example</span>
    </div>
    <div className="relative h-[clamp(11rem,50cqw,16.5625rem)]">
      {[[4, 'Triage'], [38, 'Specialists'], [72, 'Synthesis']].map(([left, label]) => <div key={label} style={{ left: `${left}%` }} className="absolute top-[8%] text-xs font-semibold text-muted @min-[360px]:text-sm">{label}</div>)}
      <svg viewBox="0 0 600 270" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden="true">
        <g fill="none" stroke="#6e938b" strokeWidth="1.4"><path d="M174 136H208V93H234 M208 136V181H234 M384 93H414V136H437 M384 181H414V136 M507 161V205"/></g>
        <g fill="none" stroke="#08796f" strokeWidth="2" strokeDasharray="3 23" className="signal-line"><path d="M174 136H208V93H234 M208 136V181H234 M384 93H414V136H437 M384 181H414V136"/></g>
        <circle cx="208" cy="136" r="2.5" fill="#08796f"/><circle cx="414" cy="136" r="2.5" fill="#08796f"/>
      </svg>
      <FlowNode x={4} y={41} width={26} name="Adaptive triage" detail="Rank specialties" />
      <FlowNode x={38} y={25} width={27} name="Cardiology" detail="First review" accent />
      <FlowNode x={38} y={58} width={27} name="Radiology" detail="Second review" accent />
      <FlowNode x={72} y={41} width={25} name="Base model" detail="Combine reviews" />
      <div className="absolute top-[76%] left-[72%] w-[25%] rounded-sm border border-[#acbbb9] bg-white px-1 py-2 text-center text-xs font-semibold @min-[360px]:text-sm">Case report</div>
    </div>
    <div className="border-t border-[#c7d4d0] px-4 py-3 text-sm text-muted sm:px-5">Research backbone · 4-bit <span className="font-mono text-ink">Qwen2.5-7B-Instruct</span></div>
  </div>
}

const steps = [
  { title: 'Route the case', body: 'Adaptive triage ranks specialties by relevance and limits how many review the case.' },
  { title: 'Review in sequence', body: 'Each selected specialist adapter uses the shared backbone to write a separate assessment.' },
  { title: 'Assemble the report', body: 'The base model combines the assessments into a summary, possible diagnoses and a proposed work-up.' },
]

export function Landing() {
  return <div id="home" className="bg-white">
    <header className="border-b border-[#e1eeeb] bg-white"><div className={`${shell} flex min-h-[76px] flex-wrap items-center justify-between gap-x-4 py-2 lg:py-3 max-[380px]:gap-x-2 max-[380px]:px-3`}>
      <Brand/>
      <nav aria-label="Main navigation" className="order-last flex basis-full flex-wrap items-center justify-between gap-x-2 border-t border-line pt-1 lg:order-0 lg:basis-auto lg:justify-start lg:gap-7 lg:border-0 lg:pt-0">
        {[['specialties-section','Specialties'], ['workflow-section','Workflow'], ['analytics','Research'], ['architecture','Architecture']].map(([id, label]) => <a key={id} href={`#${id}`} className="flex min-h-11 items-center font-medium text-muted transition-colors hover:text-med">{label}</a>)}
      </nav>
      <LinkButton href="#login" variant="dark"><span className="hidden sm:inline">Open </span>Workspace</LinkButton>
    </div></header>
    <section className="border-b border-[#dfece9] bg-[#f2f6f3]">
      <div className={`${shell} relative grid grid-cols-[minmax(0,1fr)] items-center gap-7 py-9 sm:gap-9 sm:pt-[66px] sm:pb-[61px] lg:grid-cols-[minmax(0,.94fr)_minmax(0,1fr)] xl:gap-14`}>
        <div>
          <Eyebrow>Academic research project</Eyebrow>
          <h1 className="mt-4 max-w-[13ch] text-balance font-bold text-navy [font-size:clamp(2.35rem,4.5vw,4.125rem)] leading-[1.08] tracking-[-.05em]">Clinical cases rarely fit one specialty.</h1>
          <p className="mt-5 max-w-[465px] text-base leading-[1.75] text-muted">MedPEFTLLM routes a synthetic case to specialist roles and combines their assessments in one report.</p>
          <div className="mt-7 flex flex-wrap gap-3"><LinkButton href="#login">Open workspace <ArrowRight size={16}/></LinkButton><ResearchLink/></div>
          <p className="mt-5 text-sm text-muted">For research only. Not validated for clinical use.</p>
        </div>
        <figure className="min-w-0"><NetworkVisual/><figcaption className="mt-3 text-sm text-muted"><strong className="font-semibold text-navy">Figure 1.</strong> An example consultation for acute chest pain.</figcaption></figure>
      </div>
    </section>
    <section aria-label="Extended Med-PEFT results" className="border-b border-line bg-white">
      <div className={`${shell} py-6 sm:py-7`}>
        <div className="flex flex-wrap items-center justify-between gap-x-4"><h2 className="text-base font-bold text-navy">Extended Med-PEFT results</h2><a href="#analytics" className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-med hover:underline">Methods and results <ArrowRight size={15}/></a></div>
        <div className="mt-2 grid grid-cols-2 gap-y-5 lg:grid-cols-4">{metrics.map((metric, i) => <div key={metric.label} className={`${i ? 'lg:border-l lg:border-line lg:pl-7' : ''} ${i % 2 ? 'border-l border-line pl-4' : 'pr-3'}`}><div className="font-heading text-[33px] leading-[1.1] font-extrabold tracking-[-.055em] text-navy sm:text-[41px]">{metric.value}</div><div className="mt-1 font-semibold text-navy">{metric.label}</div><div className="mt-1 text-sm text-muted">{metric.note}</div></div>)}</div>
      </div>
    </section>
    <section id="specialties-section" className="scroll-mt-4 bg-canvas"><div className={`${shell} py-12 sm:py-[58px]`}>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4"><div><h2 className="text-3xl font-bold tracking-tight text-navy">Specialties</h2><p className="mt-2 text-base text-muted">Ten specialist adapters build on a generalist trained with medical explanations.</p></div><LinkButton href="#models" variant="secondary">View specialist adapters</LinkButton></div>
      <ul className="grid gap-x-8 md:grid-cols-2">{specialists.map(({ name, id }, index) => <li key={id} className="border-t border-[#d3dedc]"><a href={`#models/${id}`} className="group flex min-h-12 items-center gap-4 py-2.5 hover:text-med"><span className="font-mono text-xs text-muted">{String(index + 1).padStart(2, '0')}</span><span className="font-semibold">{name}</span><ChevronRight size={15} className="ml-auto shrink-0 text-muted group-hover:text-med"/></a></li>)}</ul>
    </div></section>
    <section id="workflow-section" className={`${shell} scroll-mt-4 py-14 sm:py-20`}><h2 className="text-3xl font-bold tracking-tight text-navy">From case notes to a report</h2><ol className="mt-7 grid gap-6 md:grid-cols-3">{steps.map(({ title, body }, i) => <li key={title} className="border-t border-[#a8c6be] pt-4"><span className="font-mono text-sm text-med">0{i+1}</span><h3 className="mt-2 text-xl font-bold text-navy">{title}</h3><p className="mt-2 leading-relaxed text-muted">{body}</p></li>)}</ol></section>
    <section className="bg-[#edf6f3]"><div className={`${shell} flex flex-wrap items-center justify-between gap-5 py-12`}><div><h2 className="text-3xl font-bold tracking-tight text-navy">System architecture</h2><p className="mt-2 text-base text-muted">Explore rationale training, adaptive routing and the two inference workflows.</p></div><LinkButton href="#architecture" variant="dark">View architecture <ArrowRight size={16}/></LinkButton></div></section>
    <footer className="bg-navy text-[#c3d7e0]"><div className={`${shell} grid gap-7 py-9 sm:grid-cols-[1fr_1fr_auto]`}><Brand inverse/><div><p className="font-semibold text-white">Department of DSAI, IIIT Naya Raipur</p><p className="mt-2">Academic research prototype. Human review required.</p></div><a href="#about" className="inline-flex min-h-11 items-center gap-2 text-white hover:underline">About the project <ArrowRight size={16}/></a></div></footer>
  </div>
}

export function Login({ onEnter }: { onEnter: () => void }) {
  function submit(event: FormEvent) { event.preventDefault(); onEnter() }
  return <main className="grid min-h-dvh grid-cols-[minmax(0,1fr)] lg:grid-cols-2">
    <section className="flex flex-col justify-between gap-8 bg-navy p-7 text-white sm:p-12 lg:p-14"><Brand inverse/><div><p className="mb-5 max-w-md text-lg leading-relaxed text-[#c3d7e0]">Try the consultation workflow with a synthetic case using MedPEFTLLM.</p><div className="hidden max-w-[640px] lg:block"><NetworkVisual/></div></div><p className="text-[#c1dae2]">Department of DSAI, IIIT Naya Raipur</p></section>
    <section className="flex items-center justify-center p-6 py-12"><div className="w-full max-w-[430px]"><h1 className="mb-5 text-4xl font-bold tracking-tight text-navy">Research workspace</h1><Notice>No account is needed. The fields below are optional and are never sent or stored. Do not use a real password.</Notice><form onSubmit={submit} className="mt-6 grid gap-4"><label className="grid gap-2 font-semibold">Demo email<input type="email" autoComplete="off" className={input} placeholder="researcher@example.test"/></label><label className="grid gap-2 font-semibold">Demo password<input type="password" autoComplete="off" className={input} placeholder="Optional"/></label><button className="mt-2 flex min-h-11 items-center justify-center gap-2 rounded-lg bg-med px-4 font-semibold text-white hover:bg-[#08665e]">Enter workspace <ArrowRight size={16}/></button></form><a href="#home" className="mt-3 inline-flex min-h-11 items-center text-med hover:underline">Back to Med-PEFT</a></div></section>
  </main>
}
