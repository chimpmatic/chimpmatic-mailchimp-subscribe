import { useState, type FormEvent } from 'react'

export interface FieldConfig {
  tag: string
  name: string
}

export interface SubscribeFormProps {
  /** API endpoint that handles Mailchimp subscription (default: "/api/subscribe") */
  action?: string
  /** Custom fields to show above the email input */
  fields?: FieldConfig[]
  /** Submit button text (default: "Subscribe") */
  buttonText?: string
  /** Email placeholder (default: "you@example.com") */
  placeholder?: string
  /** Success message (default: "You're subscribed!") */
  successMessage?: string
  /** Custom class name for the form wrapper */
  className?: string
  /** Called on successful subscription */
  onSuccess?: (email: string) => void
  /** Called on error */
  onError?: (error: string) => void
}

function inputTypeFor(tag: string): string {
  if (tag === 'PHONE') return 'tel'
  return 'text'
}

export function SubscribeForm({
  action = '/api/subscribe',
  fields = [],
  buttonText = 'Subscribe',
  placeholder = 'you@example.com',
  successMessage = "You're subscribed!",
  className,
  onSuccess,
  onError,
}: SubscribeFormProps) {
  const [email, setEmail] = useState('')
  const [mergeFields, setMergeFields] = useState<Record<string, string>>({})
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [message, setMessage] = useState('')

  function updateMergeField(tag: string, value: string) {
    setMergeFields((prev) => ({ ...prev, [tag]: value }))
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setStatus('loading')
    setMessage('')

    try {
      const res = await fetch(action, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, mergeFields }),
      })

      const data = await res.json()

      if (res.ok) {
        setStatus('success')
        setMessage(data.message || successMessage)
        setEmail('')
        setMergeFields({})
        onSuccess?.(email)
      } else {
        setStatus('error')
        const errorMsg = data.error || 'Something went wrong.'
        setMessage(errorMsg)
        onError?.(errorMsg)
      }
    } catch {
      setStatus('error')
      const errorMsg = 'Network error. Please try again.'
      setMessage(errorMsg)
      onError?.(errorMsg)
    }
  }

  const isLoading = status === 'loading'

  return (
    <form onSubmit={handleSubmit} className={className} style={{ width: '100%', maxWidth: '28rem' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        {fields.length > 0 && (
          <div style={{
            display: 'grid',
            gridTemplateColumns: fields.length === 1 ? '1fr' : '1fr 1fr',
            gap: '0.75rem',
          }}>
            {fields.map((field) => (
              <input
                key={field.tag}
                type={inputTypeFor(field.tag)}
                value={mergeFields[field.tag] || ''}
                onChange={(e) => updateMergeField(field.tag, e.target.value)}
                placeholder={field.name}
                aria-label={field.name}
                disabled={isLoading}
                style={{
                  width: '100%',
                  padding: '0.75rem 1rem',
                  borderRadius: '0.5rem',
                  border: '1px solid #d1d5db',
                  fontSize: '0.875rem',
                  outline: 'none',
                  opacity: isLoading ? 0.5 : 1,
                }}
              />
            ))}
          </div>
        )}

        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={placeholder}
            required
            disabled={isLoading}
            style={{
              flex: 1,
              padding: '0.75rem 1rem',
              borderRadius: '0.5rem',
              border: '1px solid #d1d5db',
              fontSize: '0.875rem',
              outline: 'none',
              opacity: isLoading ? 0.5 : 1,
            }}
          />
          <button
            type="submit"
            disabled={isLoading}
            style={{
              padding: '0.75rem 1.5rem',
              backgroundColor: '#111827',
              color: '#ffffff',
              fontSize: '0.875rem',
              fontWeight: 600,
              borderRadius: '0.5rem',
              border: 'none',
              cursor: isLoading ? 'not-allowed' : 'pointer',
              opacity: isLoading ? 0.5 : 1,
              flexShrink: 0,
            }}
          >
            {isLoading ? 'Subscribing…' : buttonText}
          </button>
        </div>
      </div>

      {status === 'success' && (
        <p style={{ marginTop: '0.75rem', fontSize: '0.875rem', color: '#16a34a' }}>{message}</p>
      )}
      {status === 'error' && (
        <p style={{ marginTop: '0.75rem', fontSize: '0.875rem', color: '#dc2626' }}>{message}</p>
      )}
    </form>
  )
}
