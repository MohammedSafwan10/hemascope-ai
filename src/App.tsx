import { useMemo, useState } from 'react'
import { AppHeader } from './components/AppHeader'
import { PatientForm } from './components/PatientForm'
import { ImageUploadCard } from './components/ImageUploadCard'
import { PreprocessingChecklist } from './components/PreprocessingChecklist'
import { AnalysisStepper } from './components/AnalysisStepper'
import { AnalysisProgress } from './components/AnalysisProgress'
import { AnalysisResults } from './components/AnalysisResults'
import { useHemaAnalysis } from './hooks/useHemaAnalysis'
import type { PatientInfo } from './types/analysis'
import { buildTextReport, buildPdfReport } from './utils/report'

const INITIAL_PATIENT: PatientInfo = {
  name: '',
  age: '',
  gender: '',
  patientId: '',
  referringDoctor: '',
  sampleType: 'Peripheral Blood Smear',
  collectedAt: new Date().toISOString().slice(0, 16),
}

const STEPS = [
  { title: 'Patient', description: 'Demographics & sample details' },
  { title: 'Smear Image', description: 'Upload microscopy field' },
  { title: 'Reagents', description: 'Blood grouping agglutination plates' },
  { title: 'Preprocess', description: 'Select enhancement steps' },
  { title: 'Analysis', description: 'Run AI analysis & review report' },
]

function App() {
  const [patient, setPatient] = useState<PatientInfo>(INITIAL_PATIENT)
  const [smearFiles, setSmearFiles] = useState<File[]>([])
  const [reagentFiles, setReagentFiles] = useState<File[]>([])
  const [preprocessing, setPreprocessing] = useState<string[]>(['stain-normalization', 'contrast-enhance'])
  const [notes, setNotes] = useState('')
  const [formError, setFormError] = useState<string | null>(null)
  const [isExporting, setIsExporting] = useState(false)

  const { analyze, summary, isAnalyzing, error, reset } = useHemaAnalysis()

  const currentStep = useMemo(() => {
    if (summary || isAnalyzing) return 4
    if (preprocessing.length > 0) return 3
    if (reagentFiles.length > 0) return 2
    if (smearFiles.length > 0) return 1
    return 0
  }, [summary, isAnalyzing, preprocessing.length, reagentFiles.length, smearFiles.length])

  const handlePatientChange = (field: keyof PatientInfo, value: string) => {
    setPatient((prev) => ({ ...prev, [field]: value }))
  }

  const togglePreprocessing = (step: string) => {
    setPreprocessing((prev) =>
      prev.includes(step) ? prev.filter((item) => item !== step) : [...prev, step],
    )
  }

  const handleAnalyze = async () => {
    if (!smearFiles.length) {
      setFormError('Please upload at least one peripheral smear image before running the analysis.')
      return
    }
    setFormError(null)

    await analyze({
      patient,
      smearImage: smearFiles[0],
      reagentImages: reagentFiles,
      preprocessingSteps: preprocessing,
      additionalNotes: notes,
    })
  }

  const handleDownloadText = () => {
    if (!summary) return
    const payload = buildTextReport(summary)
    const blob = new Blob([payload], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    const id = summary.patient.patientId || 'hema-report'
    link.download = `hema-report-${id}.txt`
    link.click()
    URL.revokeObjectURL(url)
  }

  const handleDownloadPdf = async () => {
    if (!summary) return
    setIsExporting(true)
    try {
      const blob = await buildPdfReport(summary)
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      const id = summary.patient.patientId || 'hema-report'
      link.download = `hema-report-${id}.pdf`
      link.click()
      URL.revokeObjectURL(url)
    } catch (err) {
      console.error('Failed to generate PDF report', err)
      setFormError('Unable to generate PDF report. Please try again.')
    } finally {
      setIsExporting(false)
    }
  }

  const handleReset = () => {
    reset()
    setPatient(INITIAL_PATIENT)
    setSmearFiles([])
    setReagentFiles([])
    setPreprocessing(['stain-normalization', 'contrast-enhance'])
    setNotes('')
    setFormError(null)
    setIsExporting(false)
  }

  return (
    <div className="min-h-screen pb-20">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 pt-10 md:pt-16">
        <AppHeader />

        <AnalysisStepper steps={STEPS} currentIndex={currentStep} />

        <div className="grid gap-6">
          <PatientForm data={patient} onChange={handlePatientChange} />

          <div className="grid gap-6 lg:grid-cols-2">
            <ImageUploadCard
              title="Peripheral smear image"
              description="Upload a sharp, high-magnification image field (1024px or higher)."
              files={smearFiles}
              onFilesChange={setSmearFiles}
              helper="Supported formats: JPG, PNG, HEIC. We recommend imaging through the 100× oil objective."
            />

            <ImageUploadCard
              title="Blood grouping reagents"
              description="Provide the Anti-A, Anti-B, Anti-D, and Control well photographs to cross-check blood group."
              multiple
              files={reagentFiles}
              onFilesChange={setReagentFiles}
              helper="Upload up to four images corresponding to reagent plates."
            />
          </div>

          <section className="glass-panel p-6 lg:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl font-semibold text-slateink">Additional context</h2>
                <p className="text-sm text-slateink/60">
                  Mention clinical suspicion, prior conditions, or anything Gemini should weigh during interpretation.
                </p>
              </div>
              <span className="rounded-full bg-hematology-100 px-3 py-1 text-xs font-medium text-hematology-700">Step 3</span>
            </div>
            <textarea
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              placeholder="e.g. Patient has fever for 3 days; malaria suspected; recent transfusion history unknown."
              className="mt-4 w-full rounded-2xl border border-slate-200 bg-white/80 px-4 py-3 text-sm shadow-sm focus:border-hematology-400 focus:outline-none focus:ring-2 focus:ring-hematology-200"
              rows={4}
            />
          </section>

          <PreprocessingChecklist selected={preprocessing} onToggle={togglePreprocessing} />

          {(formError || error) && (
            <div className="rounded-2xl border border-rose-200 bg-rose-50/80 px-4 py-3 text-sm text-rose-700">
              {formError ?? error}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={handleAnalyze}
              disabled={isAnalyzing}
              className="rounded-2xl bg-gradient-to-r from-hematology-600 to-rose-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-hematology-500/30 transition hover:scale-105 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:scale-100"
            >
              {isAnalyzing ? 'Analyzing...' : 'Run analysis'}
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="rounded-2xl border border-slate-300 bg-white/80 px-6 py-3 text-sm font-semibold text-slateink transition hover:bg-white"
            >
              Reset form
            </button>
          </div>

          <AnalysisProgress isAnalyzing={isAnalyzing} />

          {summary && (
            <AnalysisResults
              summary={summary}
              onDownloadText={handleDownloadText}
              onDownloadPdf={handleDownloadPdf}
              isExporting={isExporting}
              onReset={handleReset}
            />
          )}
        </div>
      </div>
    </div>
  )
}

export default App
