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
  { value: '10', label: 'Specialist adapters', note: 'One shared 4-bit backbone' },
  { value: '85%', label: 'Router validation accuracy', note: 'Embedding-based routing' },
  { value: '74%', label: 'MedQA accuracy', note: 'Enhanced inference · 1,273 test questions' },
  { value: '66%', label: 'MedMCQA accuracy', note: 'Enhanced inference · 4,183 validation questions' },
]
export const comparison = [
  { benchmark: 'MedQA', 'Single-pass': 70, Enhanced: 74 },
  { benchmark: 'MedMCQA', 'Single-pass': 64, Enhanced: 66 },
]
export const nav = [
  ['overview', 'Overview'], ['intake', 'New Consultation'], ['history', 'Case History'], ['qa', 'Medical Q&A'], ['models', 'Specialist Adapters'], ['analytics', 'Research Analytics'], ['architecture', 'System Architecture'], ['settings', 'Settings'], ['about', 'About'],
] as const
