import { useEffect, useState, type FormEvent } from 'react'

const EMAILJS_SRC = 'https://cdn.jsdelivr.net/npm/@emailjs/browser@3/dist/email.min.js'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function loadEmailJs(): Promise<any> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const w = window as any
  if (w.emailjs) return Promise.resolve(w.emailjs)

  return new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.src = EMAILJS_SRC
    script.onload = () => {
      w.emailjs.init('jO3YXlVaSKW0V3MAc')
      resolve(w.emailjs)
    }
    script.onerror = () => {
      script.remove() // lets the next attempt retry
      reject(new Error('Failed to load EmailJS'))
    }
    document.head.appendChild(script)
  })
}

export default function ContactModal({ onClose }: { onClose: () => void }) {
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'failed'>('idle')

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [onClose])

  useEffect(() => {
    if (status !== 'sent') return
    const timer = setTimeout(onClose, 2000)
    return () => clearTimeout(timer)
  }, [status, onClose])

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    setStatus('sending')
    try {
      const emailjs = await loadEmailJs()
      await emailjs.send('service_kpxk7ih', 'template_wov0i27', {
        from_name: data.get('name'),
        from_email: data.get('email'),
        message: data.get('message'),
      })
      setStatus('sent')
    } catch (error) {
      console.error(error)
      setStatus('failed')
    }
  }

  const label = { idle: 'Send Message', sending: 'Sending…', sent: '✓ Message Sent!', failed: '✗ Failed. Try again?' }[status]

  return (
    <div className="modal" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-content" role="dialog" aria-modal="true" aria-labelledby="contact-title">
        <button className="close-modal" onClick={onClose} aria-label="Close">&times;</button>
        <h2 id="contact-title">Get in touch</h2>
        <p>Have a project in mind, or just want to say hi? Send me a message.</p>
        <form onSubmit={onSubmit}>
          <div className="form-group">
            <label htmlFor="name">Name</label>
            <input id="name" name="name" autoComplete="name" autoFocus required />
          </div>
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input type="email" id="email" name="email" autoComplete="email" required />
          </div>
          <div className="form-group">
            <label htmlFor="message">Message</label>
            <textarea id="message" name="message" required />
          </div>
          <button
            type="submit"
            className={`btn-primary btn-block ${status === 'failed' ? 'btn-error' : ''}`}
            disabled={status === 'sending' || status === 'sent'}
          >
            {label}
          </button>
        </form>
      </div>
    </div>
  )
}
