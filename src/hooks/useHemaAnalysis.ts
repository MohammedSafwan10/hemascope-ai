import { useState, useCallback } from 'react'
import type { AnalysisRequestPayload, AnalysisSummary, PatientInfo } from '../types/analysis'
import { fileToBase64, detectMimeType } from '../utils/file'
import { buildSystemPrompt } from '../config/systemPrompt'

const FALLBACK_MODEL = import.meta.env.VITE_GEMINI_MODEL || 'gemini-2.5-flash'
const ANALYSIS_ENDPOINT = import.meta.env.VITE_ANALYSIS_ENDPOINT || '/api/analyze'

async function callGemini(formattedPrompt: string, images: Array<{ inlineData: { data: string; mimeType: string } }>) {
  const payload = {
    contents: [
      {
        role: 'user',
        parts: [
          { text: formattedPrompt },
          ...images,
        ],
      },
    ],
    generationConfig: {
      temperature: 0.1,
      topP: 0.9,
      topK: 40,
      responseMimeType: 'application/json',
    },
  }

  const response = await fetch(ANALYSIS_ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: FALLBACK_MODEL,
      payload,
    }),
  })

  if (!response.ok) {
    const errorBody = await response.json().catch(() => ({}))
    throw new Error(errorBody.error?.message || 'Gemini request failed')
  }

  const result = await response.json()
  const candidate = result.candidates?.[0]?.content?.parts?.[0]?.text
  if (typeof candidate !== 'string') {
    throw new Error('Gemini returned no content')
  }

  const trimmed = candidate.trim()
  if (!trimmed) {
    throw new Error('Gemini returned empty content')
  }

  try {
    return JSON.parse(trimmed) as AnalysisSummary
  } catch {
    throw new Error('Gemini returned invalid JSON')
  }
}

const PATIENT_FIELDS: Array<keyof PatientInfo> = [
  'name',
  'age',
  'gender',
  'patientId',
  'referringDoctor',
  'sampleType',
  'collectedAt',
]

function mergePatientInfo(result: AnalysisSummary, input: PatientInfo): AnalysisSummary {
  const merged: PatientInfo = { ...input }

  for (const field of PATIENT_FIELDS) {
    const value = result.patient?.[field]
    if (typeof value === 'string') {
      const trimmed = value.trim()
      if (trimmed.length > 0) {
        merged[field] = trimmed
      }
    }
  }

  return {
    ...result,
    patient: merged,
  }
}

export function useHemaAnalysis() {
  const [isAnalyzing, setAnalyzing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [summary, setSummary] = useState<AnalysisSummary | null>(null)

  const analyze = useCallback(async (payload: AnalysisRequestPayload) => {
    setAnalyzing(true)
    setError(null)

    try {
      const prompt = buildSystemPrompt(payload)
      const inlineImages: Array<{ inlineData: { data: string; mimeType: string } }> = []

      if (payload.smearImage && payload.smearImage instanceof File) {
        inlineImages.push({
          inlineData: {
            data: await fileToBase64(payload.smearImage),
            mimeType: detectMimeType(payload.smearImage),
          },
        })
      }

      for (const reagent of payload.reagentImages) {
        if (reagent instanceof File) {
          inlineImages.push({
            inlineData: {
              data: await fileToBase64(reagent),
              mimeType: detectMimeType(reagent),
            },
          })
        }
      }

      const result = await callGemini(prompt, inlineImages)
      const normalized = mergePatientInfo(result, payload.patient)
      setSummary(normalized)
      return normalized
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error'
      setError(message)
      throw err
    } finally {
      setAnalyzing(false)
    }
  }, [])

  const reset = useCallback(() => {
    setSummary(null)
    setError(null)
    setAnalyzing(false)
  }, [])

  return {
    isAnalyzing,
    error,
    summary,
    analyze,
    reset,
  }
}
