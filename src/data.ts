import { Activity, ScanLine, Brain, Scissors, Baby, BrainCircuit, Eye, Smile, Pill, Microscope } from 'lucide-react'

export const specialists = [
  { name: 'Cardiology', id: 'cardiology', icon: Activity, description: 'Cardiovascular presentations and hemodynamic findings.' },
  { name: 'Radiology', id: 'radiology', icon: ScanLine, description: 'Imaging interpretation and diagnostic work-up.' },
  { name: 'Neurology', id: 'neurology', icon: Brain, description: 'Central and peripheral nervous system presentations.' },
  { name: 'Surgery', id: 'surgery', icon: Scissors, description: 'Operative considerations and acute presentations.' },
  { name: 'Pediatrics', id: 'pediatrics', icon: Baby, description: 'Clinical reasoning for pediatric presentations.' },
  { name: 'Psychiatry', id: 'psychiatry', icon: BrainCircuit, description: 'Mental health and behavioral presentations.' },
  { name: 'Ophthalmology', id: 'ophthalmology', icon: Eye, description: 'Ocular findings and visual symptoms.' },
  { name: 'Odontology', id: 'odontology', icon: Smile, description: 'Oral health and dental presentations.' },
  { name: 'Pharmacology', id: 'pharmacology', icon: Pill, description: 'Medication mechanisms and therapeutic considerations.' },
  { name: 'Pathology', id: 'pathology', icon: Microscope, description: 'Disease mechanisms and laboratory findings.' },
]
export const sample = 'A 65-year-old male with long-standing hypertension presents with sudden severe tearing chest pain radiating to his scapula, shortness of breath and diaphoresis. Chest X-ray shows mediastinal widening and a blunted aortic knob. Blood pressure is 185/110 mmHg.'
export const sampleDetails = { Age: '65', Sex: 'Male', 'Vital signs': 'BP 185/110 mmHg' }
export const fields = ['Age', 'Sex', 'Medical history', 'Symptoms', 'Medication', 'Allergies', 'Vital signs', 'Investigation findings'] as const
export type Intake = { narrative: string; details: Partial<Record<(typeof fields)[number], string>> }
export type Stage = 'triage' | 'specialists' | 'synthesis'
export type WorkflowEvent = { stage: Stage; message: string; specialists?: string[]; active?: string; completed?: string }
export type Findings = { summary?: string; assessments?: { specialty: string; content: string }[]; differential?: string[]; workup?: string; management?: string }
export type Result = Findings & { savedExample?: boolean; specialists: string[]; duration?: number; partial?: boolean; notes?: string }
export type CaseRecord = { id: string; title: string; created: string; input: Intake; result: Result; demo: boolean; gemini?: boolean }
export const sampleResult: Result = { specialists: ['Cardiology', 'Radiology'], duration: 74.77, partial: true, notes: 'The source transcript was not provided. Only the supplied specialty selections and observed execution duration are shown. No findings were reconstructed.' }
export const makeExample = (): CaseRecord => ({ id: 'MP-DEMO-01', title: 'Acute chest pain', created: new Date().toISOString(), input: { narrative: sample, details: {} }, result: sampleResult, demo: true })
export const metrics = [
  { value: '10', label: 'Specialty adapters', note: 'Modular QLoRA experts' },
  { value: '559', label: 'Benchmark questions', note: 'HPAI and USMLE evaluation' },
  { value: '93.25%', label: 'Original HPAI routing agreement', note: 'Specialty classification' },
  { value: '92.19s', label: 'Mean consultation latency', note: 'Observed research runs' },
]
export const comparison = [
  { benchmark: 'HPAI', Base: 55.99, Generalist: 27.02, 'Specialist MoE': 29.85 },
  { benchmark: 'USMLE', Base: 57, Generalist: 25, 'Specialist MoE': 43 },
]
export const nav = [
  ['overview', 'Overview'], ['intake', 'New Consultation'], ['history', 'Case History'], ['qa', 'Medical Q&A'], ['models', 'Specialist Models'], ['analytics', 'Research Analytics'], ['architecture', 'System Architecture'], ['settings', 'Settings'], ['about', 'About'],
] as const
