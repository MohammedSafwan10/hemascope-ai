export function AppHeader() {
  return (
    <header className="flex flex-col gap-5 text-slateink">
      <div className="inline-flex items-center gap-4">
        <span className="inline-flex h-14 w-14 items-center justify-center rounded-3xl bg-blood-spectrum text-white text-2xl font-semibold shadow-panel">
          HB
        </span>
        <div>
          <p className="font-display text-4xl font-extrabold tracking-tight text-gradient">
            HemaScope AI
          </p>
          <p className="mt-1 text-sm text-slateink/60">
            Precision hematology insights from peripheral smear and reagent imaging in minutes.
          </p>
        </div>
      </div>
      <div className="flex flex-wrap gap-3 text-xs font-medium text-slateink/70">
        <span className="rounded-full bg-white/70 px-4 py-1 shadow-sm">Smart smear triage</span>
        <span className="rounded-full bg-white/70 px-4 py-1 shadow-sm">Multi-disease detection</span>
        <span className="rounded-full bg-white/70 px-4 py-1 shadow-sm">Automated blood grouping</span>
        <span className="rounded-full bg-white/70 px-4 py-1 shadow-sm">Clinician-ready reports</span>
      </div>
    </header>
  )
}
