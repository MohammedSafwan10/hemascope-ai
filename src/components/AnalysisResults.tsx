import type { AnalysisSummary, DiseaseFinding } from '../types/analysis'

interface AnalysisResultsProps {
  summary: AnalysisSummary
  onDownloadText: () => void
  onDownloadPdf: () => void
  isExporting: boolean
  onReset: () => void
}

const severityStyles: Record<string, string> = {
  Low: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Moderate: 'bg-amber-50 text-amber-700 border-amber-200',
  High: 'bg-rose-50 text-rose-700 border-rose-200',
}

const formatPercentage = (value: number) => `${value.toFixed(1)}%`
const formatConfidence = (value: number) => `${Math.round(value * 100)}%`
const formatDuration = (ms: number) => `${(ms / 1000).toFixed(1)} s`

function DiseaseBadge({ finding }: { finding: DiseaseFinding }) {
  return (
    <div className="rounded-2xl border bg-white/90 px-5 py-4 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-lg font-semibold text-slateink">{finding.disease}</p>
          <p className="text-sm text-slateink/60">Confidence {formatConfidence(finding.confidence)}</p>
        </div>
        <span
          className={`rounded-full border px-3 py-1 text-xs font-semibold ${
            severityStyles[finding.severity] ?? 'bg-slate-100 text-slate-600 border-slate-200'
          }`}
        >
          {finding.severity}
        </span>
      </div>
      <div className="mt-4 space-y-2 text-sm text-slateink/80">
        <p>{finding.notes}</p>
        {typeof finding.cellCount === 'number' && (
          <p className="text-xs text-slateink/60">Cell count estimate: {finding.cellCount}</p>
        )}
        {finding.highlightedRegions && finding.highlightedRegions.length > 0 && (
          <p className="text-xs text-hematology-600">
            Highlighted regions: {finding.highlightedRegions.join(', ')}
          </p>
        )}
      </div>
    </div>
  )
}

export function AnalysisResults({ summary, onDownloadText, onDownloadPdf, isExporting, onReset }: AnalysisResultsProps) {
  return (
    <section className="flex flex-col gap-6">
      <div className="glass-panel p-6 lg:p-8 bg-aurora-haze/40">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-slateink/50">Results ready</p>
            <h2 className="font-display text-3xl font-semibold text-slateink">Comprehensive hematology report</h2>
            <p className="text-sm text-slateink/60">
              AI-assisted interpretation completed in {formatDuration(summary.durationMs)}.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={onDownloadText}
              className="rounded-2xl border border-white/40 bg-white/70 px-5 py-2 text-sm font-semibold text-slateink transition hover:bg-white"
            >
              Export as .txt
            </button>
            <button
              type="button"
              onClick={onDownloadPdf}
              disabled={isExporting}
              className="rounded-2xl bg-blood-spectrum px-5 py-2 text-sm font-semibold text-white shadow-lg shadow-hematology-500/30 transition hover:scale-105 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:scale-100"
            >
              {isExporting ? 'Preparing PDF…' : 'Export as PDF'}
            </button>
            <button
              type="button"
              onClick={onReset}
              className="rounded-2xl border border-slate-300 bg-white/80 px-5 py-2 text-sm font-semibold text-slateink transition hover:bg-white"
            >
              Run new analysis
            </button>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        <div className="glass-panel p-6 lg:p-8">
          <h3 className="font-display text-xl font-semibold text-slateink">Clinical summary</h3>
          <p className="mt-2 text-sm text-slateink/70">{summary.summaryText}</p>

          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <div className="metric-tile">
              <p className="text-xs uppercase tracking-wide text-slateink/50">Blood group</p>
              <p className="mt-1 text-2xl font-semibold text-slateink">{summary.bloodGroup.bloodGroup}</p>
              <p className="text-xs text-slateink/50">Confidence {formatConfidence(summary.bloodGroup.confidence)}</p>
              <ul className="mt-3 space-y-1 text-xs text-slateink/60">
                {summary.bloodGroup.reagentObservations.map((item) => (
                  <li key={item.reagent}>
                    <span className="font-medium text-slateink/70">{item.reagent}:</span> {item.observation}
                  </li>
                ))}
              </ul>
            </div>
            <div className="metric-tile">
              <p className="text-xs uppercase tracking-wide text-slateink/50">Donation eligibility</p>
              <p className="mt-1 text-lg font-semibold text-slateink">{summary.eligibility}</p>
              <p className="mt-3 text-xs text-slateink/60">Quality flags</p>
              <ul className="mt-1 space-y-1 text-xs text-slateink/60">
                {summary.qualityFlags.map((flag, index) => (
                  <li key={index}>• {flag}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <aside className="glass-panel p-6 lg:p-8">
          <h4 className="text-sm font-semibold text-slateink/70">Patient details</h4>
          <dl className="mt-4 grid gap-3 text-sm text-slateink/80">
            <div className="flex justify-between gap-3">
              <dt className="font-medium text-slateink">Name</dt>
              <dd>{summary.patient.name || '—'}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="font-medium text-slateink">Age / Gender</dt>
              <dd>
                {summary.patient.age || '—'} / {summary.patient.gender || '—'}
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="font-medium text-slateink">Patient ID</dt>
              <dd>{summary.patient.patientId || '—'}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="font-medium text-slateink">Ref. doctor</dt>
              <dd>{summary.patient.referringDoctor || '—'}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="font-medium text-slateink">Sample type</dt>
              <dd>{summary.patient.sampleType}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="font-medium text-slateink">Collected at</dt>
              <dd>{summary.patient.collectedAt}</dd>
            </div>
          </dl>
        </aside>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="glass-panel p-6 lg:p-8">
          <h3 className="font-display text-xl font-semibold text-slateink">Disease findings</h3>
          <div className="mt-4 grid gap-4">
            {summary.diseaseFindings.map((finding) => (
              <DiseaseBadge key={finding.disease} finding={finding} />
            ))}
          </div>
        </div>

        <div className="glass-panel p-6 lg:p-8">
          <h3 className="font-display text-xl font-semibold text-slateink">Quantitative indices</h3>
          <div className="mt-4 grid gap-4">
            <div className="metric-tile">
              <p className="text-xs uppercase tracking-wide text-slateink/50">Cells analysed</p>
              <p className="text-3xl font-bold text-slateink">{summary.quantitative.totalCells}</p>
              <p className="text-xs text-slateink/60">
                Healthy {summary.quantitative.healthyCells} • Infected {summary.quantitative.infectedCells}
              </p>
            </div>
            <div className="metric-tile">
              <p className="text-xs uppercase tracking-wide text-slateink/50">Infection load</p>
              <p className="text-3xl font-bold text-slateink">{formatPercentage(summary.quantitative.infectionPercentage)}</p>
              <ul className="mt-3 space-y-1 text-xs text-slateink/60">
                {summary.quantitative.cellsByType.map((item) => (
                  <li key={item.label}>{item.label}: {item.count}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      {summary.annotatedImageUrl && (
        <div className="glass-panel p-6 lg:p-8">
          <h3 className="font-display text-xl font-semibold text-slateink">Annotated smear field</h3>
          <img
            src={summary.annotatedImageUrl}
            alt="Annotated smear"
            className="mt-4 w-full rounded-2xl border border-slate-200 object-cover shadow-lg"
          />
        </div>
      )}

      <div className="glass-panel p-6 lg:p-8">
        <h3 className="font-display text-xl font-semibold text-slateink">Recommendations</h3>
        <ul className="mt-3 space-y-2 text-sm text-slateink/80">
          {summary.recommendations.map((item, index) => (
            <li key={index}>
              <span className="font-medium text-slateink/70">{index + 1}.</span> {item}
            </li>
          ))}
        </ul>
        <h4 className="mt-6 text-xs font-semibold uppercase tracking-wider text-slateink/50">Disclaimers</h4>
        <ul className="mt-2 space-y-1 text-xs text-slateink/50">
          {summary.disclaimers.map((item, index) => (
            <li key={index}>• {item}</li>
          ))}
        </ul>
      </div>
    </section>
  )
}
