import { useState } from 'react'

import { ArrowRight, Check } from './Icons.jsx'
import { api } from '../admin/api.js'

const EMPTY = { name: '', email: '', phone: '', message: '' }

/**
 * Enquiry card pinned beside a blog post's body.
 *
 * Posts arrive from search with a question already in mind, so the ask sits
 * next to the answer rather than at the end of the page. It posts to the same
 * /leads endpoint as the contact page; only `source` differs, so the admin
 * list can tell a blog enquiry from a contact-page one, and `page` records
 * which post produced it.
 */
export default function BlogLeadForm({ postTitle }) {
  const [values, setValues] = useState(EMPTY)
  const [error, setError] = useState('')
  const [sent, setSent] = useState(false)
  const [busy, setBusy] = useState(false)

  const update = (field) => (e) => setValues((v) => ({ ...v, [field]: e.target.value }))

  const onSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setBusy(true)

    try {
      await api.submitLead({
        name: values.name,
        phone: values.phone,
        email: values.email,
        /* The post title travels with the message: by the time the team reads
           the lead, the URL in `page` is the only other clue about what the
           person was reading, and it isn't one you can scan a list by. */
        message: postTitle ? `[${postTitle}] ${values.message}` : values.message,
        source: 'blog',
        page: typeof window === 'undefined' ? '' : window.location.href,
      })
      setSent(true)
    } catch (err) {
      setError(err.message || 'Could not send your message. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  if (sent) {
    return (
      <div className="blog-lead">
        <div className="blog-lead__done" role="status">
          <span className="blog-lead__tick">
            <Check />
          </span>
          <h2 className="blog-lead__title">Thank you — we&apos;ve got it.</h2>
          <p className="blog-lead__sub">
            A consultant will reply within one working day. For anything urgent, call{' '}
            <a href="tel:+971581035519">+971 58 103 5519</a>.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="blog-lead">
      <h2 className="blog-lead__title">Request a call back</h2>
      <p className="blog-lead__sub">
        Have a question about this? Send it over and we&apos;ll come back to you. No obligation.
      </p>

      <form className="blog-lead__form" onSubmit={onSubmit}>
        <div className="blog-lead__fld">
          <input
            id="bl-name"
            type="text"
            placeholder=" "
            autoComplete="name"
            required
            value={values.name}
            onChange={update('name')}
          />
          <label htmlFor="bl-name">Full name</label>
        </div>

        <div className="blog-lead__fld">
          <input
            id="bl-email"
            type="email"
            placeholder=" "
            autoComplete="email"
            required
            value={values.email}
            onChange={update('email')}
          />
          <label htmlFor="bl-email">Email</label>
        </div>

        <div className="blog-lead__fld">
          <input
            id="bl-phone"
            type="tel"
            placeholder=" "
            autoComplete="tel"
            required
            value={values.phone}
            onChange={update('phone')}
          />
          <label htmlFor="bl-phone">Phone number</label>
        </div>

        <div className="blog-lead__fld">
          <textarea
            id="bl-msg"
            rows={4}
            placeholder=" "
            value={values.message}
            onChange={update('message')}
          />
          <label htmlFor="bl-msg">Message</label>
        </div>

        {error && (
          <p className="blog-lead__error" role="alert">
            {error}
          </p>
        )}

        <button className="blog-lead__submit" type="submit" disabled={busy}>
          {busy ? 'Sending…' : 'Send enquiry'}
          <ArrowRight />
        </button>
      </form>
    </div>
  )
}
