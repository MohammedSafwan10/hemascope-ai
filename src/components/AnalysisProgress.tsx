interface AnalysisProgressProps {
  isAnalyzing: boolean
  message?: string
}

export function AnalysisProgress({ isAnalyzing, message }: AnalysisProgressProps) {
  if (!isAnalyzing) return null

  return (
    <div className="glass-panel primary-gradient text-white">
      <div className="flex flex-col items-center gap-3 py-10 text-center">
        <div className="relative h-14 w-14">
          <span className="absolute inset-0 animate-ping rounded-full bg-white/30" />
          <span className="absolute inset-1 rounded-full border-2 border-white/70" />
          <span className="absolute inset-3 rounded-full border-t-2 border-white animate-spin" />
        </div>
        <p className="font-display text-2xl font-semibold tracking-wide">Analyzing sample</p>
        <p className="max-w-xl text-sm text-white/80">
          {message ?? 'Running multi-modal hematology analysis on your smear and reagent images. This may take a few seconds.'}
        </p>
      </div>
    </div>
  )
}
