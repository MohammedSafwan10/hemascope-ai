import type { ChangeEvent } from 'react'
import type { PatientInfo } from '../types/analysis'

interface PatientFormProps {
  data: PatientInfo
  onChange: (field: keyof PatientInfo, value: string) => void
}

const FIELD_CONFIG: Array<{ key: keyof PatientInfo; label: string; placeholder: string }> = [
  { key: 'name', label: 'Patient Name', placeholder: 'Rohan Sharma' },
  { key: 'age', label: 'Age', placeholder: '24' },
  { key: 'gender', label: 'Gender', placeholder: 'Male / Female' },
  { key: 'patientId', label: 'Patient ID', placeholder: 'P1026' },
  { key: 'referringDoctor', label: 'Referring Doctor', placeholder: 'Dr. Anjali Mehta' },
  { key: 'sampleType', label: 'Sample Type', placeholder: 'Peripheral Blood Smear' },
  { key: 'collectedAt', label: 'Collected At', placeholder: new Date().toISOString() },
]

export function PatientForm({ data, onChange }: PatientFormProps) {
  const handleChange = (key: keyof PatientInfo) => (event: ChangeEvent<HTMLInputElement>) => {
    onChange(key, event.target.value)
  }

  return (
    <section className="glass-panel p-6 lg:p-8">
      <div className="flex items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="font-display text-2xl font-semibold text-slateink">Patient Information</h2>
          <p className="text-sm text-slateink/60">Enter demographic details to personalize the report.</p>
        </div>
        <span className="rounded-full bg-hematology-100 px-3 py-1 text-xs font-medium text-hematology-700">Step 1</span>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {FIELD_CONFIG.map(({ key, label, placeholder }) => (
          <label key={key} className="space-y-1.5">
            <span className="text-sm font-medium text-slateink/80">{label}</span>
            <input
              className="w-full rounded-xl border border-slate-200 bg-white/80 px-4 py-3 text-sm shadow-sm focus:border-hematology-400 focus:outline-none focus:ring-2 focus:ring-hematology-200"
              placeholder={placeholder}
              value={data[key] ?? ''}
              onChange={handleChange(key)}
            />
          </label>
        ))}
      </div>
    </section>
  )
}
