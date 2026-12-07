'use client'

import { type FormEvent, useEffect, useState } from 'react'

// The form reads the spaces from the database and saves each booking through
// POST /api/bookings, so reception sees it and the server enforces capacity.

type Space = { id: string; name: string; kind: string; capacity: number }
type FieldErrors = Partial<Record<'spaceId' | 'date' | 'email', string[]>>

const fieldStyle = { display: 'block', width: '100%' }
const errorStyle = { color: '#b00020', margin: '4px 0 0', fontSize: 14 }

function FieldError({ messages }: { messages?: string[] }) {
  if (!messages?.length) return null
  return <p style={errorStyle}>{messages.join(' ')}</p>
}

export default function BookPage() {
  const [spaces, setSpaces] = useState<Space[]>([])
  const [loadError, setLoadError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [booked, setBooked] = useState(false)

  useEffect(() => {
    fetch('/api/spaces')
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        return res.json() as Promise<{ spaces: Space[] }>
      })
      .then((data) => setSpaces(data.spaces))
      .catch(() => setLoadError('Could not load the spaces. Try again later.'))
  }, [])

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFieldErrors({})
    setFormError(null)
    setSubmitting(true)

    const values = Object.fromEntries(new FormData(event.currentTarget))
    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      })
      if (res.status === 201) {
        setBooked(true)
        return
      }
      const body = await res.json().catch(() => ({}))
      if (res.status === 400) {
        setFieldErrors(body.fields ?? {})
      } else if (res.status === 409) {
        setFormError(
          'This space is full on that date. Pick another day or space.'
        )
      } else {
        setFormError('Something went wrong. Please try again.')
      }
    } catch {
      setFormError('Could not reach the server. Check your connection.')
    } finally {
      setSubmitting(false)
    }
  }

  if (booked) return <p>Booked! See you at reception.</p>

  return (
    <form onSubmit={onSubmit} noValidate style={{ display: 'grid', gap: 12 }}>
      <h1>Book a space</h1>
      <label>
        Email
        <input name="email" type="email" style={fieldStyle} />
        <FieldError messages={fieldErrors.email} />
      </label>
      <label>
        Space
        <select name="spaceId" style={fieldStyle} disabled={!spaces.length}>
          {spaces.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
        {loadError && <p style={errorStyle}>{loadError}</p>}
        <FieldError messages={fieldErrors.spaceId} />
      </label>
      <label>
        Date
        <input name="date" type="date" style={fieldStyle} />
        <FieldError messages={fieldErrors.date} />
      </label>
      {formError && (
        <p role="alert" style={errorStyle}>
          {formError}
        </p>
      )}
      <button type="submit" disabled={submitting || !spaces.length}>
        {submitting ? 'Booking…' : 'Book'}
      </button>
    </form>
  )
}
