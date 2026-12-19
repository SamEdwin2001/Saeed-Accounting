import { useEffect, useRef, useState } from 'react'

import { Check, Facebook, LinkIcon, LinkedIn, WhatsApp, XLogo } from './Icons.jsx'

/**
 * Share row under a blog post's date and categories.
 *
 * The primary button is the native share sheet where the browser has one —
 * on a phone that is the control people already know, and it reaches whatever
 * apps they actually use. Desktop browsers mostly do not implement it, so
 * there the same button copies the URL instead, and the per-network links
 * beside it cover the rest.
 *
 * `canShare` is resolved in an effect rather than during render: navigator is
 * absent while the page is server-rendered, and deciding the label on the
 * first client render would make it differ from the server's markup.
 */
export default function SharePost({ title }) {
  const [canShare, setCanShare] = useState(false)
  const [copied, setCopied] = useState(false)
  const [isMobile, setIsMobile] = useState(false)
  const timer = useRef(null)

  useEffect(() => {
    setCanShare(typeof navigator !== 'undefined' && typeof navigator.share === 'function')
    setIsMobile(/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent))
  }, [])

  /* A pending "Copied" reset must not fire into an unmounted component. */
  useEffect(() => () => clearTimeout(timer.current), [])

  const url = typeof window === 'undefined' ? '' : window.location.href

  const flagCopied = () => {
    setCopied(true)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setCopied(false), 2000)
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url)
      flagCopied()
    } catch {
      /* Clipboard access is refused on an insecure origin and in some
         embedded browsers. Selecting the URL lets the reader copy it by
         hand rather than leaving the button doing nothing at all. */
      const box = document.createElement('textarea')
      box.value = url
      box.setAttribute('readonly', '')
      box.style.position = 'fixed'
      box.style.opacity = '0'
      document.body.appendChild(box)
      box.select()
      try {
        document.execCommand('copy')
        flagCopied()
      } finally {
        document.body.removeChild(box)
      }
    }
  }

  const onPrimary = async () => {
    if (!canShare) return copy()

    try {
      await navigator.share({ title, url })
    } catch {
      /* Dismissing the share sheet rejects too, so this is not necessarily a
         failure — there is nothing to report either way. */
    }
    return undefined
  }

  const NETWORKS = [
    {
      label: 'Share on WhatsApp',
      Icon: WhatsApp,
      /* On a computer this opens WhatsApp Web with the message filled in. A
         phone cannot use WhatsApp Web, so there the link opens the app. */
      href: `https://${isMobile ? 'api' : 'web'}.whatsapp.com/send?text=${encodeURIComponent(
        `${title} ${url}`,
      )}`,
    },
    {
      label: 'Share on Facebook',
      Icon: Facebook,
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
    },
    {
      label: 'Share on X',
      Icon: XLogo,
      href: `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`,
    },
    {
      label: 'Share on LinkedIn',
      Icon: LinkedIn,
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
    },
  ]

  return (
    <div className="blog-share">
      <p className="blog-share__label">Share this article</p>

      <div className="blog-share__row">
        <button className="blog-share__btn" type="button" onClick={onPrimary}>
          {copied ? <Check /> : <LinkIcon />}
          {copied ? 'Link copied' : canShare ? 'Share' : 'Copy link'}
        </button>

        <ul className="blog-share__nets">
          {NETWORKS.map(({ label, Icon, href }) => (
            <li key={label}>
              <a
                className="blog-share__net"
                href={href}
                target="_blank"
                rel="noreferrer noopener"
                aria-label={label}
                title={label}
              >
                <Icon />
              </a>
            </li>
          ))}
        </ul>
      </div>

      {/* Announced to a screen reader, which otherwise gets no notice that
          the button did anything. */}
      <span className="sr-only" role="status" aria-live="polite">
        {copied ? 'Link copied to clipboard' : ''}
      </span>
    </div>
  )
}
