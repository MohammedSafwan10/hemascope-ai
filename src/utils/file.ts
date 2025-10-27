export async function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(file)
  })
}

export async function fileToBase64(file: File): Promise<string> {
  const dataUrl = await fileToDataUrl(file)
  const base64 = dataUrl.split(',')[1]
  return base64 ?? ''
}

export function detectMimeType(file: File | string | undefined): string {
  if (!file) return 'image/png'
  if (typeof file === 'string') {
    if (file.startsWith('data:')) {
      const match = /^data:([^;]+);/.exec(file)
      return match?.[1] ?? 'image/png'
    }
    return 'image/png'
  }
  return file.type || 'image/png'
}
