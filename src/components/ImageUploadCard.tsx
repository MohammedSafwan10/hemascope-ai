import { useRef } from 'react'
import type { ChangeEvent } from 'react'

interface ImageUploadCardProps {
  title: string
  description: string
  accept?: string
  multiple?: boolean
  files: File[]
  onFilesChange: (files: File[]) => void
  actionLabel?: string
  helper?: string
}

function formatBytes(bytes: number) {
  if (!bytes) return '0 B'
  const sizes = ['B', 'KB', 'MB']
  const i = Math.floor(Math.log(bytes) / Math.log(1024))
  const value = bytes / Math.pow(1024, i)
  return `${value.toFixed(1)} ${sizes[i]}`
}

export function ImageUploadCard({
  title,
  description,
  accept = 'image/*',
  multiple = false,
  files,
  onFilesChange,
  actionLabel = 'Select image',
  helper,
}: ImageUploadCardProps) {
  const inputRef = useRef<HTMLInputElement | null>(null)

  const handleClick = () => inputRef.current?.click()

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const fileList = event.target.files
    if (!fileList) return
    const next = multiple ? Array.from(fileList) : [fileList[0]]
    onFilesChange(next)
  }

  const handleRemove = (index: number) => () => {
    const next = files.filter((_, idx) => idx !== index)
    onFilesChange(next)
  }

  return (
    <div className="glass-panel p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="font-display text-xl font-semibold text-slateink">{title}</h3>
          <p className="text-sm text-slateink/60">{description}</p>
        </div>
        <button
          type="button"
          onClick={handleClick}
          className="rounded-xl border border-hematology-200 bg-white/80 px-4 py-2 text-sm font-medium text-hematology-600 transition hover:bg-hematology-50"
        >
          {actionLabel}
        </button>
      </div>

      {helper && <p className="mt-3 text-xs text-slateink/50">{helper}</p>}

      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        onChange={handleChange}
        className="hidden"
      />

      <div className="mt-6 space-y-3">
        {files.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-hematology-200 bg-white/70 px-6 py-8 text-center text-sm text-slateink/60">
            Drop files here or use the button above.
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {files.map((file, index) => {
              const objectUrl = URL.createObjectURL(file)
              return (
                <figure
                  key={`${file.name}-${index}`}
                  className="group relative overflow-hidden rounded-2xl border border-hematology-100 bg-white/90 shadow-sm"
                >
                  <img
                    src={objectUrl}
                    alt={file.name}
                    className="h-44 w-full object-cover transition duration-200 group-hover:scale-105"
                    onLoad={() => URL.revokeObjectURL(objectUrl)}
                  />
                  <figcaption className="flex items-center justify-between gap-3 px-4 py-3 text-xs text-slateink/70">
                    <div className="flex flex-col truncate">
                      <span className="truncate text-sm font-medium text-slateink">{file.name}</span>
                      <span className="text-[11px] text-slateink/50">{formatBytes(file.size)}</span>
                    </div>
                    <button
                      type="button"
                      onClick={handleRemove(index)}
                      className="rounded-lg border border-hematology-200 px-3 py-1 text-xs font-medium text-hematology-600 transition hover:bg-hematology-50"
                    >
                      Remove
                    </button>
                  </figcaption>
                </figure>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
