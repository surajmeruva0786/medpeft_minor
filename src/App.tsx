import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, BookOpen, ChartNoAxesColumnIncreasing, ChevronDown, ChevronRight, CircleHelp, ClipboardList, Cpu, FlaskConical, GitBranch, History as HistoryIcon, LayoutDashboard, LogOut, Menu, PanelLeftClose, PanelLeftOpen, Search, Settings as SettingsIcon, UserRound, X } from 'lucide-react'
import { Landing, Login } from './Landing'
import { History, IntakeView, Orchestration, Report, type Run } from './Clinical'
import { About, Analytics, Architecture, Models, Overview, QA, Settings, type Config } from './Research'
import { Brand, Button, Badge, input } from './ui'
import { makeExample, nav, sample, sampleDetails, sampleResult, type CaseRecord, type Intake, type Result, type WorkflowEvent } from './data'
import { consult } from './api'
import savedReport from './saved-example.json'

const icons = [LayoutDashboard, ClipboardList, HistoryIcon, CircleHelp, Cpu, ChartNoAxesColumnIncreasing, GitBranch, SettingsIcon, BookOpen]
const empty = (): Intake => ({ narrative: '', details: {} })
const readRoute = () => location.hash.slice(1) || 'home'
const go = (route: string) => { location.hash = route }
const landingRoutes = ['home', 'specialties-section', 'workflow-section']

function SearchDialog({ records, dialog }: { records: CaseRecord[]; dialog: React.RefObject<HTMLDialogElement | null> }) {
  const [query, setQuery] = useState('')
  const links = [...nav.map(([id, title]) => ({ id, title, type: 'Workspace' })), ...records.map(r => ({ id: `report/${r.id}`, title: r.title, type: 'Case report' }))]
    .filter(item => `${item.title} ${item.id}`.toLowerCase().includes(query.trim().toLowerCase()))
  return <dialog ref={dialog} onClose={() => setQuery('')} aria-labelledby="workspace-search-title" className="m-auto max-h-[min(600px,85dvh)] w-[min(540px,calc(100%-2rem))] overflow-auto rounded-xl border border-line bg-white p-4 backdrop:bg-navy/50"><div className="flex items-center justify-between"><h2 id="workspace-search-title" className="text-lg font-extrabold text-navy">Search workspace</h2><Button variant="quiet" aria-label="Close search" onClick={() => dialog.current?.close()}><X size={18}/></Button></div><label className="relative block"><span className="sr-only">Search pages or cases</span><Search size={17} className="absolute top-3.5 left-3 text-muted"/><input autoFocus className={`${input} pl-9`} placeholder="Find a page or consultation…" value={query} onChange={e => setQuery(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && links[0]) { dialog.current?.close(); go(links[0].id) } }}/></label><ul className="mt-3">{links.map(link => <li key={link.id}><a href={`#${link.id}`} onClick={() => dialog.current?.close()} className="flex min-h-11 flex-wrap items-center justify-between gap-2 rounded-lg px-3 py-2 font-semibold text-navy hover:bg-canvas">{link.title}<span className="font-normal text-muted">{link.type}</span></a></li>)}</ul>{!links.length && <p className="p-3 text-muted">No results match your search.</p>}</dialog>
}

export default function App() {
  const [route, setRoute] = useState(readRoute)
  const [records, setRecords] = useState<CaseRecord[]>(() => [makeExample()])
  const [draft, setDraft] = useState<Intake>(empty)
  const [savedDraft, setSavedDraft] = useState<Intake | null>(null)
  const [config, setConfig] = useState<Config>({ demo: false, url: '', compact: false })
  const [connected, setConnected] = useState(false)
  const [collapsed, setCollapsed] = useState(false)
  const [mobile, setMobile] = useState(false)
  const [run, setRun] = useState<Run | null>(null)
  const running = useRef<AbortController | null>(null)
  const search = useRef<HTMLDialogElement>(null)
  const scrollArea = useRef<HTMLDivElement>(null)
  const main = useRef<HTMLElement>(null)
  const profile = useRef<HTMLDetailsElement>(null)
  const [view, param] = route.split('/')
  const workspace = !landingRoutes.includes(view) && view !== 'login'
  useEffect(() => {
    const navigation = () => { setRoute(readRoute()); setMobile(false); if (profile.current) profile.current.open = false }
    window.addEventListener('hashchange', navigation)
    return () => window.removeEventListener('hashchange', navigation)
  }, [])
  useEffect(() => {
    document.title = workspace ? `${nav.find(([id]) => id === view)?.[1] ?? (view === 'report' ? 'Consultation report' : 'Orchestration')} · Med-PEFT` : 'Med-PEFT — Clinical Intelligence'
    const frame = requestAnimationFrame(() => {
      if (view.endsWith('-section')) document.getElementById(view)?.scrollIntoView()
      else { scrollArea.current?.scrollTo({ top: 0, behavior: 'instant' }); if (workspace) main.current?.focus({ preventScroll: true }) }
    })
    return () => cancelAnimationFrame(frame)
  }, [route, view, workspace])
  useEffect(() => {
    function keyboard(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k' && search.current) { e.preventDefault(); if (!search.current.open) search.current.showModal() }
      if (e.key === 'Escape') { setMobile(false); if (profile.current?.open) { profile.current.open = false; profile.current.querySelector('summary')?.focus() } }
    }
    window.addEventListener('keydown', keyboard)
    return () => window.removeEventListener('keydown', keyboard)
  }, [])

  const updateConfig = (next: Config) => { if (next.compact !== config.compact) setCollapsed(next.compact); setConfig(next) }
  const cancel = () => { running.current?.abort(); running.current = null; setRun(previous => previous?.state === 'running' ? { ...previous, state: 'cancelled', finished: Date.now() } : previous) }
  const clear = () => { cancel(); setRun(null); setRecords([]); setDraft(empty()); setSavedDraft(null) }
  async function start() {
    if (running.current) { go('orchestration'); return }
    const controller = new AbortController()
    running.current = controller
    const demo = config.demo
    const started = Date.now()
    const data = { ...draft, narrative: draft.narrative.trim() }
    setRun({ started, demo, state: 'running', events: [] })
    go('orchestration')
    const emit = (event: WorkflowEvent) => {
      if (controller.signal.aborted) return
      const at = Date.now()
      setRun(previous => previous?.started === started ? { ...previous, events: [...previous.events, { ...event, at }] } : previous)
    }
    const pause = (ms: number) => new Promise<void>(resolve => window.setTimeout(resolve, ms))
    try {
      let result: Result
      if (demo) {
        if (data.narrative !== sample) throw new Error('No recorded demo result exists for this narrative. Load the acute chest pain sample or disable demonstration mode in Settings.')
        emit({ stage: 'triage', message: 'Triage replay started.' })
        await pause(750)
        emit({ stage: 'specialists', message: 'Cardiology and Radiology selected. Cardiology replay started.', specialists: sampleResult.specialists, active: 'Cardiology' })
        await pause(1100)
        emit({ stage: 'specialists', message: 'Cardiology finished. Radiology replay started.', completed: 'Cardiology', active: 'Radiology' })
        await pause(1100)
        emit({ stage: 'specialists', message: 'Radiology finished.', completed: 'Radiology' })
        emit({ stage: 'synthesis', message: 'Synthesis stage reached. Source report text is unavailable.' })
        await pause(700)
        result = sampleResult
      } else {
        try {
          result = await consult(config.url, data, emit, controller.signal)
        } catch (error) {
          const exactExample = data.narrative === sample && Object.keys(data.details).length === Object.keys(sampleDetails).length &&
            Object.entries(sampleDetails).every(([field, value]) => data.details[field as keyof typeof sampleDetails] === value)
          if (controller.signal.aborted || config.url.trim() || !exactExample) throw error
          result = { ...savedReport, savedExample: true }
          emit({ stage: 'synthesis', specialists: result.specialists, message: 'Loaded a previously generated example. Live analysis could not finish.' })
        }
      }
      if (controller.signal.aborted) return
      const record = { id: `MP-${crypto.randomUUID().slice(0, 8).toUpperCase()}`, gemini: !demo && !config.url.trim(), title: result.savedExample ? 'Acute chest pain · Saved example' : demo ? 'Acute chest pain' : result.specialists.join(' + ') || 'Consultation', created: new Date(started).toISOString(), input: data, result, demo }
      setRecords(previous => [record, ...previous])
      setRun(previous => previous?.started === started ? { ...previous, state: 'done', finished: Date.now(), record } : previous)
    } catch (error) {
      if (!controller.signal.aborted) setRun(previous => previous?.started === started ? { ...previous, state: 'error', finished: Date.now(), error: error instanceof Error ? error.message : 'Consultation failed.' } : previous)
    } finally {
      if (running.current === controller) running.current = null
    }
  }
  const label = nav.find(([id]) => id === view)?.[1] ?? (view === 'report' ? 'Consultation report' : 'Live orchestration')
  const content = workspace ? (() => {
    switch (view) {
      case 'intake': return <IntakeView value={draft} change={setDraft} onRun={start} onSave={setSavedDraft} savedDraft={savedDraft} demo={config.demo} gemini={!config.url.trim()} busy={run?.state === 'running'}/>
      case 'orchestration': return <Orchestration run={run} cancel={cancel}/>
      case 'report': return <Report key={param} record={records.find(r => r.id === param)}/>
      case 'history': return <History records={records} rename={(id, title) => setRecords(list => list.map(r => r.id === id ? { ...r, title } : r))} remove={id => setRecords(list => list.filter(r => r.id !== id))}/>
      case 'qa': return <QA config={config}/>
      case 'models': return <Models selected={param}/>
      case 'analytics': return <Analytics/>
      case 'architecture': return <Architecture/>
      case 'settings': return <Settings config={config} update={updateConfig} clear={clear} connected={connected} setConnected={setConnected}/>
      case 'about': return <About/>
      default: return <Overview records={records} demo={config.demo}/>
    }
  })() : null
  const workspaceLinks = (compact: boolean) => <nav aria-label="Workspace navigation" className="grid gap-0.5">{nav.map(([id, title], i) => { const Icon = icons[i]; const active = view === id || (id === 'intake' && view === 'orchestration') || (id === 'history' && view === 'report'); return <a href={`#${id}`} key={id} onClick={() => setMobile(false)} aria-current={active ? 'page' : undefined} title={compact ? title : undefined} className={`flex min-h-11 items-center rounded-sm border-l-2 ${compact ? 'justify-center' : 'px-3'} ${active ? 'border-med bg-[#edf5f3] font-semibold text-[#08675e]' : 'border-transparent font-medium text-muted hover:bg-canvas hover:text-navy'}`}>{compact && <Icon aria-hidden="true" size={18} strokeWidth={1.5}/>}<span className={compact ? 'sr-only' : ''}>{title}</span></a> })}{run?.state === 'running' && <a href="#orchestration" onClick={() => setMobile(false)} className={`flex min-h-11 items-center gap-2 rounded-sm px-3 font-semibold text-med hover:bg-canvas ${compact ? 'justify-center' : ''}`} title="Active consultation"><span className="size-2 shrink-0 rounded-full bg-clinical"/><span className={compact ? 'sr-only' : ''}>Active consultation</span></a>}</nav>
  return <div ref={scrollArea} tabIndex={0} role="region" aria-label="Med-PEFT page" className="h-dvh w-full overflow-x-hidden overflow-y-auto focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-med print:h-auto print:overflow-visible">
  {landingRoutes.includes(view) ? <Landing/> : view === 'login' ? <Login onEnter={() => { setCollapsed(config.compact); go('overview') }}/> : <div className="min-h-dvh bg-canvas">
    <a className="print-hide fixed top-1 left-1 z-50 -translate-y-24 rounded-lg bg-white p-3 text-navy focus:translate-y-0" href="#main-content" onClick={e => { e.preventDefault(); main.current?.focus() }}>Skip to content</a>
    <div className={`mx-auto grid min-h-dvh max-w-[1920px] grid-cols-[minmax(0,1fr)] ${collapsed ? 'lg:grid-cols-[72px_minmax(0,1fr)]' : 'lg:grid-cols-[236px_minmax(0,1fr)]'} print:block`}>
      <aside id="desktop-workspace-nav" className="print-hide hidden border-r border-line bg-white px-3 py-3 lg:sticky lg:top-0 lg:block lg:h-dvh lg:self-start lg:overflow-y-auto">
        <div className={`hidden min-h-[53px] items-center ${collapsed ? 'justify-center' : 'pl-1'} lg:flex`}>{collapsed ? <a href="#home" aria-label="Med-PEFT home" title="Med-PEFT home" className="grid size-11 place-items-center rounded-lg bg-[#e5f4ef] text-med"><GitBranch size={21}/></a> : <Brand/>}</div>
        <p className={`mt-5 mb-2 px-3 text-sm font-semibold text-muted ${collapsed ? 'lg:sr-only' : ''}`}>Workspace</p>
        {workspaceLinks(collapsed)}
        <div className={`mt-6 border-t border-line pt-3 ${collapsed ? 'lg:hidden' : ''}`}><a href="#home" className="flex min-h-11 items-center gap-2 px-2.5 font-semibold text-muted hover:text-med"><ArrowUpRight size={17}/> Public site</a></div>
      </aside>
      <div className="min-w-0">
        <header className="print-hide relative z-40 flex min-h-[64px] items-center justify-between gap-2 border-b border-line bg-white px-3 sm:px-5">
          <div className="flex min-w-0 items-center gap-2"><Button variant="quiet" className="w-11 shrink-0 px-0 lg:hidden" aria-label={mobile ? 'Close navigation' : 'Open navigation'} aria-expanded={mobile} aria-controls="mobile-workspace-nav" onClick={() => setMobile(!mobile)}>{mobile ? <X size={20}/> : <Menu size={20}/>}</Button><Button variant="quiet" className="hidden w-11 shrink-0 px-0 lg:inline-flex" aria-label={collapsed ? 'Expand navigation' : 'Collapse navigation'} aria-expanded={!collapsed} aria-controls="desktop-workspace-nav" onClick={() => setCollapsed(!collapsed)}>{collapsed ? <PanelLeftOpen size={19}/> : <PanelLeftClose size={19}/>}</Button><nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-2 text-muted"><a href="#overview" className="hidden min-h-11 items-center hover:text-med sm:inline-flex">Workspace</a><ChevronRight size={14} className="hidden shrink-0 sm:block"/><span aria-current="page" className="font-semibold leading-tight text-navy">{label}</span></nav></div>
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-3"><div className="hidden md:block"><Badge neutral={!config.demo}>{config.demo ? 'Demo mode' : !config.url.trim() ? 'MedPEFTLLM' : connected ? 'Live · verified' : 'Live · not verified'}</Badge></div><Button variant="secondary" className="w-11 px-0 sm:w-auto sm:px-3" aria-label="Search workspace" onClick={() => search.current?.showModal()}><Search size={17}/><span className="hidden sm:inline">Search</span><kbd className="hidden rounded border border-line px-1 font-mono text-xs text-muted xl:inline">Ctrl K</kbd></Button>
            <details ref={profile} className="relative"><summary aria-label="Researcher profile menu" className="flex min-h-11 min-w-11 list-none items-center justify-center gap-1 rounded-lg text-navy hover:bg-canvas [&::-webkit-details-marker]:hidden"><span className="grid size-8 place-items-center rounded-lg bg-[#e5f4ef] text-med"><UserRound size={17}/></span><ChevronDown size={14} className="hidden sm:block"/></summary><div className="absolute top-[calc(100%+7px)] right-0 w-48 rounded-lg border border-line bg-white p-2 shadow-lg"><p className="px-2 py-2 font-semibold text-navy">Researcher session</p><a className="flex min-h-11 items-center gap-2 rounded px-2 hover:bg-canvas" href="#settings" onClick={() => { if (profile.current) profile.current.open = false }}><SettingsIcon size={16}/> Settings</a><a className="flex min-h-11 items-center gap-2 rounded px-2 hover:bg-canvas" href="#login" onClick={() => { if (profile.current) profile.current.open = false }}><LogOut size={16}/> Exit workspace</a></div></details>
          </div>
        </header>
        <aside id="mobile-workspace-nav" hidden={!mobile} className="print-hide border-b border-line bg-white p-3 lg:hidden">{workspaceLinks(false)}</aside>
        <main ref={main} id="main-content" tabIndex={-1} className="mx-auto max-w-[1390px] px-4 py-6 focus:outline-none sm:p-7 lg:p-8 print:max-w-none print:p-0"><div className="print-hide mb-4 md:hidden"><Badge neutral={!config.demo}>{config.demo ? 'Demonstration mode' : config.url.trim() ? 'Live mode' : 'MedPEFTLLM'}</Badge></div><div key={view} className="emerge">{content}</div></main>
      </div>
    </div>
    <SearchDialog records={records} dialog={search}/>
  </div>}
  </div>
}
