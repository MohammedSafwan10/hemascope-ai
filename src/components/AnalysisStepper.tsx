interface Step {
  title: string
  description: string
}

interface AnalysisStepperProps {
  steps: Step[]
  currentIndex: number
}

export function AnalysisStepper({ steps, currentIndex }: AnalysisStepperProps) {
  return (
    <ol className="grid gap-3 md:grid-cols-5">
      {steps.map((step, index) => {
        const isActive = index === currentIndex
        const isComplete = index < currentIndex
        return (
          <li
            key={step.title}
            className={`rounded-2xl border px-4 py-3 transition ${
              isActive
                ? 'border-hematology-300 bg-white shadow-lg shadow-hematology-200/40'
                : isComplete
                  ? 'border-emerald-200 bg-emerald-50/70'
                  : 'border-slate-200 bg-white/70'
            }`}
          >
            <div className="flex items-start gap-3">
              <span
                className={`mt-0.5 flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold ${
                  isActive
                    ? 'primary-gradient text-white'
                    : isComplete
                      ? 'bg-emerald-500 text-white'
                      : 'bg-slate-200 text-slate-600'
                }`}
              >
                {index + 1}
              </span>
              <div>
                <p className="text-sm font-semibold text-slateink">{step.title}</p>
                <p className="text-xs text-slateink/60">{step.description}</p>
              </div>
            </div>
          </li>
        )
      })}
    </ol>
  )
}
