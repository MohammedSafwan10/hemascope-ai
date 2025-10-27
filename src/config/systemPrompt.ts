import type { AnalysisRequestPayload } from '../types/analysis'

const OUTPUT_SCHEMA_DESCRIPTION = `
Return valid JSON that matches this TypeScript interface:
{
  "patient": {
    "name": string,
    "age": string,
    "gender": string,
    "patientId": string,
    "referringDoctor": string,
    "sampleType": string,
    "collectedAt": string
  },
  "durationMs": number,
  "summaryText": string,
  "diseaseFindings": Array<{
    "disease": "Malaria" | "Anemia" | "Sickle Cell Disease" | "Leukemia" | "RBC Abnormalities",
    "detected": boolean,
    "confidence": number,
    "severity": "Low" | "Moderate" | "High",
    "cellCount"?: number,
    "notes": string,
    "highlightedRegions"?: string[]
  }>,
  "bloodGroup": {
    "bloodGroup": string,
    "confidence": number,
    "reagentObservations": Array<{ "reagent": string, "observation": string }>
  },
  "quantitative": {
    "totalCells": number,
    "healthyCells": number,
    "infectedCells": number,
    "infectionPercentage": number,
    "cellsByType": Array<{ "label": string, "count": number }>
  },
  "eligibility": string,
  "recommendations": string[],
  "qualityFlags": string[],
  "annotatedImageUrl"?: string,
  "disclaimers": string[]
}
` as const

export function buildSystemPrompt(payload: AnalysisRequestPayload) {
  const reagentNames = payload.reagentImages.length
    ? payload.reagentImages
        .map((_, index) => `Reagent ${index + 1}`)
        .join(', ')
    : 'No reagent images provided'

  const preprocessingSummary = payload.preprocessingSteps.length
    ? payload.preprocessingSteps.map((step, index) => `${index + 1}. ${step}`).join('\n')
    : 'No preprocessing directives supplied.'

  const patientJson = JSON.stringify(payload.patient, null, 2)

  return `You are HemaScope AI, a hematology imaging assistant.\n\nFocus tasks:\n- Inspect the peripheral smear image for disease patterns (malaria parasites, sickle cell morphology, leukemic blasts, anemia indicators).\n- Read reagent plate images to infer blood group agglutination.\n- Combine detections into a concise clinical-style report.\n- Flag data quality issues (blur, under-stained, occlusions).\n- Estimate quantitative metrics and patient eligibility for blood donation.\n\nPatient metadata (provided by user):\n${patientJson}\n\nReagent panels: ${reAgentDescriptionForPrompt(reagentNames)}\n\nRequired preprocessing already applied or requested:\n${preprocessingSummary}\n\n${OUTPUT_SCHEMA_DESCRIPTION}\n\nRules:\n- Respond with **only** the JSON payload, no prose.\n- In the "patient" field of your response, return EXACTLY the patient metadata provided above. Do not modify, omit, or infer any patient fields.\n- Use numeric confidences between 0 and 1 with two decimal precision.\n- Populate highlightedRegions with coordinates or short tags if image reveals notable zones; otherwise omit.\n- If blood group cannot be inferred, set bloodGroup to "Undetermined" with low confidence and explain why in reagentObservations.\n- Add disclaimers for any limitations or need for manual verification.`
}

function reAgentDescriptionForPrompt(value: string) {
  return value
}
