'use client'

import { Button, useDocumentInfo, useField, useForm, useFormFields } from '@payloadcms/ui'
import React, { useCallback, useEffect, useRef, useState } from 'react'

// Longest side of the saved still. Hero clips are at most 720×1280, so this
// keeps full quality there without saving huge images from 4K footage.
const MAX_SIDE = 1280
const QUALITY = 0.82

type Status = { kind: 'idle' | 'working' | 'done' | 'error'; text?: string }

const waitFor = (el: HTMLVideoElement, event: string) =>
  new Promise<void>((resolve, reject) => {
    const ok = () => {
      el.removeEventListener('error', fail)
      resolve()
    }
    const fail = () => {
      el.removeEventListener(event, ok)
      reject(new Error('The video could not be read in this browser.'))
    }
    el.addEventListener(event, ok, { once: true })
    el.addEventListener('error', fail, { once: true })
  })

function frameToBlob(video: HTMLVideoElement): Promise<Blob> {
  const w = video.videoWidth
  const h = video.videoHeight
  if (!w || !h) return Promise.reject(new Error('The video has no picture to capture.'))
  const scale = Math.min(1, MAX_SIDE / Math.max(w, h))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(w * scale)
  canvas.height = Math.round(h * scale)
  const ctx = canvas.getContext('2d')
  if (!ctx) return Promise.reject(new Error('Could not capture the frame.'))
  ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error('Could not capture the frame.'))),
      'image/jpeg',
      QUALITY,
    ),
  )
}

/**
 * Media → a video: makes its poster from a still of the video itself.
 *
 * When a saved video has no poster yet, a frame about a second in is captured
 * in the browser, uploaded to the media library as a JPEG and linked as this
 * video's poster, with no extra step. The preview below lets you scrub to any
 * other frame and use that instead.
 */
export const VideoPoster: React.FC = () => {
  const { id } = useDocumentInfo()
  const url = useFormFields(([fields]) => fields.url?.value as string | undefined)
  const filename = useFormFields(([fields]) => fields.filename?.value as string | undefined)
  const { value: poster, setValue } = useField<number | string | { id: number | string } | null>({
    path: 'poster',
  })
  const { setModified } = useForm()
  const previewRef = useRef<HTMLVideoElement>(null)
  const autoTried = useRef(false)
  const [status, setStatus] = useState<Status>({ kind: 'idle' })

  const save = useCallback(
    async (blob: Blob) => {
      const base = (filename ?? 'video').replace(/\.[^.]+$/, '')
      const form = new FormData()
      form.append('file', new File([blob], `${base}-poster.jpg`, { type: 'image/jpeg' }))
      form.append('_payload', JSON.stringify({ alt: `Still from ${base}` }))

      const created = await fetch('/api/media', { method: 'POST', body: form, credentials: 'include' })
      if (!created.ok) throw new Error('Could not upload the still.')
      const posterId = (await created.json())?.doc?.id
      if (posterId == null) throw new Error('Could not upload the still.')

      // Link it straight away, so it is kept even if this page is never saved.
      const linked = await fetch(`/api/media/${id}`, {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ poster: posterId }),
      })
      if (!linked.ok) throw new Error('Saved the still, but could not link it to this video.')

      setValue(posterId)
      setModified(false)
    },
    [filename, id, setModified, setValue],
  )

  // Default still: about a second in (or a third of the way, for very short clips),
  // which skips the black or blurry first frame most phone clips start with.
  const captureDefault = useCallback(async () => {
    if (!url) return
    setStatus({ kind: 'working', text: 'Making a poster from the video…' })
    const v = document.createElement('video')
    v.muted = true
    v.playsInline = true
    v.preload = 'auto'
    v.crossOrigin = 'anonymous'
    try {
      v.src = url
      await waitFor(v, 'loadeddata')
      const t = Number.isFinite(v.duration) ? Math.min(1, v.duration / 3) : 1
      v.currentTime = t
      await waitFor(v, 'seeked')
      await save(await frameToBlob(v))
      setStatus({ kind: 'done', text: 'Poster made from the video.' })
    } catch (err) {
      setStatus({ kind: 'error', text: (err as Error).message })
    } finally {
      v.removeAttribute('src')
      v.load()
    }
  }, [save, url])

  const captureCurrent = async () => {
    const v = previewRef.current
    if (!v) return
    v.pause()
    setStatus({ kind: 'working', text: 'Saving this frame…' })
    try {
      await save(await frameToBlob(v))
      setStatus({ kind: 'done', text: `Poster updated to the frame at ${v.currentTime.toFixed(1)}s.` })
    } catch (err) {
      setStatus({ kind: 'error', text: (err as Error).message })
    }
  }

  useEffect(() => {
    if (!id || !url || poster || autoTried.current) return
    autoTried.current = true
    void captureDefault()
  }, [captureDefault, id, poster, url])

  if (!url) return null

  if (!id) {
    return (
      <p style={{ color: 'var(--theme-elevation-500)', margin: '0 0 24px' }}>
        A poster is made from the video automatically once it is saved.
      </p>
    )
  }

  return (
    <div style={{ marginBottom: 32 }}>
      <p style={{ margin: '0 0 8px', fontWeight: 600 }}>Pick a different frame</p>
      <p style={{ margin: '0 0 12px', color: 'var(--theme-elevation-500)' }}>
        Play or scrub to the moment you want, then use that frame as the poster.
      </p>
      <video
        ref={previewRef}
        src={url}
        crossOrigin="anonymous"
        controls
        muted
        playsInline
        preload="metadata"
        style={{
          display: 'block',
          maxWidth: '100%',
          maxHeight: 420,
          borderRadius: 4,
          background: 'var(--theme-elevation-100)',
        }}
      />
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginTop: 4 }}>
        <Button buttonStyle="secondary" size="small" disabled={status.kind === 'working'} onClick={captureCurrent}>
          Use this frame as the poster
        </Button>
        {status.text && (
          <span
            role="status"
            style={{ color: status.kind === 'error' ? 'var(--theme-error-500)' : 'var(--theme-elevation-600)' }}
          >
            {status.text}
            {status.kind === 'error' && (
              <>
                {' '}
                <button
                  type="button"
                  onClick={() => void captureDefault()}
                  style={{ background: 'none', border: 0, padding: 0, color: 'inherit', textDecoration: 'underline', cursor: 'pointer' }}
                >
                  Try again
                </button>
              </>
            )}
          </span>
        )}
      </div>
    </div>
  )
}
