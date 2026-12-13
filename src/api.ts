import type { Intake, Result, WorkflowEvent } from './data'

export type Answer = { answer?: string; specialty?: string; adapter?: string; routingConfidence?: number; fallback?: boolean; partial?: boolean }
export type Question = { question: string; options: string[]; specialty?: string }

async function request(base: string, path: string, body?: object, signal?: AbortSignal) {
  const custom = !!base.trim()
  const origin = custom ? new URL(base.trim()) : new URL('/api/medpeft', window.location.origin)
  const url = custom ? origin.href.replace(/\/+$/, '') + path : origin.href
  const payload = custom ? body : { ...body, action: path.slice(1) }
  if (!['http:', 'https:'].includes(origin.protocol)) throw new Error('Use an HTTP or HTTPS backend URL.')
  const timeout = AbortSignal.timeout(body ? 180000 : 10000)
  try {
    const response = await fetch(url, {
      ...(body === undefined ? {} : { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) }),
      signal: signal ? AbortSignal.any([timeout, signal]) : timeout,
    })
    if (!response.ok) {
      const detail = custom ? null : await response.json().catch(() => null)
      throw new Error(detail?.error || `Backend returned HTTP ${response.status}.`)
    }
    if (!custom && !response.headers.get('content-type')?.includes('json')) throw new Error('MedPEFTLLM endpoint unavailable.')
    return response
  } catch (error) {
    if (timeout.aborted) throw new Error('The backend request timed out. No complete result was received.')
    if (error instanceof TypeError) throw new Error(custom ? 'Could not reach the custom backend. Check the URL and connection.' : 'Connection to MedPEFTLLM interrupted. Check your connection and retry.')
    throw error
  }
}

export const checkBackend = (base: string) => request(base, '/health')

function validateResult(value: unknown): Result {
  if (!value || typeof value !== 'object' || !('specialists' in value) || !Array.isArray(value.specialists) || !value.specialists.every((specialty) => typeof specialty === 'string')) {
    throw new Error('The backend returned an unexpected consultation format.')
  }
  const result = value as Result
  const text = (item: unknown) => typeof item === 'string' && item.trim() ? item : undefined
  const summary = text(result.summary)
  return {
    specialists: [...new Set(result.specialists)],
    duration: typeof result.duration === 'number' && Number.isFinite(result.duration) && result.duration >= 0 ? result.duration : undefined,
    summary,
    assessments: Array.isArray(result.assessments) ? result.assessments.filter(item => item && text(item.specialty) && text(item.content)) : undefined,
    differential: Array.isArray(result.differential) ? result.differential.filter(item => text(item)) : undefined,
    workup: text(result.workup),
    management: text(result.management),
    notes: text(result.notes),
    partial: result.partial === true || !summary,
  }
}

// The Python HTTP wrapper should map these endpoints to process_case() and infer_medical.py.
// Consultations accept JSON results or an NDJSON stream of { event } / { result } records.
export async function consult(base: string, body: Intake, onEvent: (event: WorkflowEvent) => void, signal: AbortSignal) {
  if (base.trim()) return streamConsultation(base, body, onEvent, signal)
  const deadline = AbortSignal.timeout(45000)
  try {
    return await streamConsultation(base, body, onEvent, AbortSignal.any([signal, deadline]))
  } catch (error) {
    signal.throwIfAborted()
    if (error instanceof Error && /quota|API key|HTTP 40[013]|invalid case/i.test(error.message)) throw error
    onEvent({ stage: 'triage', message: 'Live stream interrupted. Requesting a single-pass report…' })
    const response = await request('', '/report', body, AbortSignal.any([signal, AbortSignal.timeout(45000)]))
    const report = validateResult(await response.json())
    onEvent({ stage: 'specialists', specialists: report.specialists, message: 'Specialist assessments received in one response.' })
    onEvent({ stage: 'synthesis', message: 'Single-pass report received.' })
    return report
  }
}

async function streamConsultation(base: string, body: Intake, onEvent: (event: WorkflowEvent) => void, signal: AbortSignal) {
  const response = await request(base, '/consultations', body, signal)
  if (!response.headers.get('content-type')?.includes('ndjson') || !response.body) return validateResult(await response.json())
  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader()
  let buffer = ''
  let result: Result | undefined
  let checkpoint: Result | undefined
  function parse(line: string) {
    if (!line.trim()) return
    const item = JSON.parse(line)
    if (typeof item.error === "string") throw new Error(item.error)
    if (item.event && typeof item.event.message === 'string' && ['triage', 'specialists', 'synthesis'].includes(item.event.stage)) {
      const event = item.event
      onEvent({
        stage: event.stage,
        message: event.message,
        specialists: Array.isArray(event.specialists) ? event.specialists.filter((s: unknown) => typeof s === 'string') : undefined,
        active: typeof event.active === 'string' ? event.active : undefined,
        completed: typeof event.completed === 'string' ? event.completed : undefined,
      })
    }
    if (!base.trim() && item.checkpoint) checkpoint = validateResult(item.checkpoint)
    if (item.result) result = validateResult(item.result)
  }
  try {
    while (true) {
      const { value, done } = await reader.read()
      if (done) break
      buffer += value
      const lines = buffer.split('\n')
      buffer = lines.pop() ?? ''
      lines.forEach(parse)
    }
    parse(buffer)
  } catch (error) {
    if (signal.aborted) throw error
    if (result) return result
    if (checkpoint) {
      const reason = error instanceof Error && !(error instanceof TypeError) ? error.message : 'Connection interrupted.'
      return { ...(checkpoint as Result), partial: true, notes: reason + ' Only completed reviews are available. Synthesis did not finish.' }
    }
    if (error instanceof TypeError && !signal.aborted) {
      throw new Error('The connection closed before the report arrived. Return to case intake and retry your saved input.')
    }
    if (error instanceof DOMException && error.name === 'TimeoutError') throw new Error('The consultation stream timed out.')
    throw error
  } finally {
    reader.releaseLock()
  }
  if (!result && checkpoint) return { ...(checkpoint as Result), notes: 'Connection closed before synthesis. Only completed reviews are available.' }
  if (!result) throw new Error('The stream ended before a report was received. The activity log remains available.')
  return result
}

export async function answerQuestion(base: string, question: Question, signal: AbortSignal): Promise<Answer> {
  const value = await (await request(base, '/mcq', question, signal)).json()
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('The backend returned an unexpected answer format.')
  const answer = typeof value.answer === 'string' && value.answer.trim() ? value.answer : undefined
  return {
    answer,
    specialty: typeof value.specialty === 'string' ? value.specialty : undefined,
    adapter: typeof value.adapter === 'string' ? value.adapter : undefined,
    routingConfidence: typeof value.routingConfidence === 'number' && value.routingConfidence >= 0 && value.routingConfidence <= 1 ? value.routingConfidence : undefined,
    fallback: typeof value.fallback === 'boolean' ? value.fallback : undefined,
    partial: value.partial === true || !answer,
  }
}
