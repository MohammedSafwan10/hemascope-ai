interface PreprocessingChecklistProps {
  selected: string[]
  onToggle: (step: string) => void
}

const OPTIONS: Array<{ value: string; label: string; description: string }> = [
  {
    value: 'stain-normalization',
    label: 'Stain normalization',
    description: 'Balance color levels to reduce lab-to-lab variation before inference.',
  },
  {
    value: 'denoise',
    label: 'Noise reduction',
    description: 'Apply median blur / denoise filters to suppress sensor noise and artifacts.',
  },
  {
    value: 'contrast-enhance',
    label: 'Contrast enhancement',
    description: 'Adaptive histogram equalization for highlighting erythrocyte boundaries.',
  },
  {
    value: 'resize',
    label: 'Resize and center crop',
    description: 'Standardize inputs to 1024×1024 with square crop for the vision encoder.',
  },
  {
    value: 'opencv-segmentation',
    label: 'Cell segmentation overlay',
    description: 'Run watershed segmentation to outline cells for Gemini context.',
  },
]

export function PreprocessingChecklist({ selected, onToggle }: PreprocessingChecklistProps) {
  return (
    <div className="glass-panel p-6 lg:p-8">
      <div className="flex items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="font-display text-2xl font-semibold text-slateink">Preprocessing Pipeline</h2>
          <p className="text-sm text-slateink/60">Select steps already performed or to be emulated before analysis.</p>
        </div>
        <span className="rounded-full bg-hematology-100 px-3 py-1 text-xs font-medium text-hematology-700">Step 4</span>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {OPTIONS.map((option) => {
          const isChecked = selected.includes(option.value)
          return (
            <label
              key={option.value}
              className={`flex flex-col gap-2 rounded-2xl border px-4 py-4 transition ${
                isChecked ? 'border-hematology-400 bg-white shadow shadow-hematology-200/40' : 'border-slate-200 bg-white/80'
              }`}
            >
              <span className="inline-flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={isChecked}
                  onChange={() => onToggle(option.value)}
                  className="h-4 w-4 rounded border-slate-300 text-hematology-500 focus:ring-hematology-300"
                />
                <span className="text-sm font-semibold text-slateink">{option.label}</span>
              </span>
              <span className="text-xs text-slateink/60">{option.description}</span>
            </label>
          )
        })}
      </div>
    </div>
  )
}
