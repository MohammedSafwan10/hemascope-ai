import type { Config, Context } from '@netlify/functions'

interface GeminiPayload {
  contents: Array<{
    role: string
    parts: Array<{ text?: string; inlineData?: { data: string; mimeType: string } }>
  }>
  generationConfig?: Record<string, unknown>
}

interface ProxyRequestBody {
  model?: string
  payload: GeminiPayload
}

const DEFAULT_MODEL = 'gemini-2.5-flash'

export default async (req: Request, _context: Context) => {
  if (req.method !== 'POST') {
    return new Response('Method Not Allowed', { status: 405 })
  }

  let requestBody: ProxyRequestBody
  try {
    requestBody = (await req.json()) as ProxyRequestBody
  } catch {
    return new Response('Invalid JSON body', { status: 400 })
  }

  const apiKey = Netlify.env.get('GEMINI_API_KEY')
  if (!apiKey) {
    return new Response('Missing GEMINI_API_KEY', { status: 500 })
  }

  const model = requestBody.model || DEFAULT_MODEL
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody.payload),
    }
  )

  if (!response.ok) {
    const message = await response.text()
    return new Response(message, { status: response.status })
  }

  return new Response(await response.text(), {
    status: 200,
    headers: {
      'Content-Type': 'application/json',
    },
  })
}

export const config: Config = {
  path: '/api/analyze',
}
