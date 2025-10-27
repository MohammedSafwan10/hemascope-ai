# HemaScope AI

HemaScope AI is a single-page laboratory assistant that ingests microscopic blood-smear images and reagent-plate photos to:

- Detect malaria, anemia, sickle-cell disease, leukemia, and other RBC abnormalities.
- Infer the patient’s blood group based on Anti-A/B/D and control reactions.
- Produce a structured patient report with quantitative metrics, donation eligibility, and AI-generated recommendations.

The UI walks lab technicians through patient intake, image uploads, preprocessing notes, Gemini 2.5 Flash analysis, and a downloadable JSON report.

## Stack

- **Frontend**: React 19 + TypeScript + Vite
- **Styling**: Tailwind CSS with custom hematology theme tokens
- **AI Orchestration**: Direct Google Gemini 2.5 Flash (text+vision) calls from the browser
- **Deployment target**: Netlify (static hosting + future serverless proxy)

## Getting started

```bash
# install dependencies
npm install

# run the dev server
npm run dev

# build for production
npm run build
```

## Environment variables

Create a `.env` file (or rename the sample `.env`) with the following keys:

```dotenv
VITE_GEMINI_API_KEY=your_google_gemini_key
VITE_GEMINI_MODEL=gemini-2.5-flash # optional override
VITE_USE_MOCK_ANALYSIS=false       # set true to bypass live calls during demos
```

> **Note**: For production you should proxy Gemini requests through a serverless function so the API key is not exposed. Netlify Functions or Google Cloud Functions are good drop-in options.

## Workflow overview

1. **Patient intake** – collect demographics, clinician reference, and sample metadata.
2. **Image upload** – capture one high-quality smear image plus up to four reagent plate photos.
3. **Preprocessing checklist** – indicate which enhancements (stain normalization, denoise, etc.) were applied.
4. **Gemini analysis** – the `useHemaAnalysis()` hook packages the data, sends it to Gemini 2.5 Flash, and parses JSON results.
5. **Report** – `AnalysisResults` renders findings, quantitative summaries, blood-group assessment, recommendations, and disclaimers. Users can download the JSON payload for downstream reporting/PDF generation.

## Customising

- Update theme tokens in `tailwind.config.js` to match your brand.
- Adjust the prompt in `src/config/systemPrompt.ts` to control Gemini’s output style or schema.
- Extend `src/types/analysis.ts` with additional diseases or metrics as your models evolve.
- Connect a serverless endpoint to perform image preprocessing or secure Gemini calls if the analysis should run off-device.

## Roadmap ideas

- Generate PDF/HTML reports instead of JSON downloads.
- Add cell-level heatmaps by integrating classic CV algorithms or model-attention overlays.
- Persist patient history via Supabase / Firebase or any backend of choice.
- Introduce role-based access and audit trails for accredited labs.

## License

This project is private for the client engagement. Obtain approval before distributing binaries or source.
