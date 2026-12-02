import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

import { api } from '../admin/api.js'

const formatDate = (d) =>
  d
    ? new Date(`${d}T00:00:00`).toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    : ''

const LATEST_COUNT = 5

/**
 * Categories + recent posts, under the enquiry card on a post page.
 *
 * Both lists come from the one /blog/posts call the listing page already
 * uses — it returns every published post newest-first plus the de-duped
 * category set, so neither needs an endpoint of its own.
 *
 * The whole block renders nothing until the fetch lands, and nothing at all
 * if it fails: these are a sidebar extra, and a half-drawn panel or an error
 * message beside the article would cost more than their absence. The post
 * itself is unaffected either way.
 *
 * `currentSlug` drops the post being read from its own "latest" list, which
 * would otherwise offer a link back to the page you are on.
 */
export default function BlogSidebar({ currentSlug }) {
  const [posts, setPosts] = useState([])
  const [categories, setCategories] = useState([])

  useEffect(() => {
    let cancelled = false

    api.blog
      .list()
      .then(({ posts: all, categories: cats }) => {
        if (cancelled) return
        setPosts(all.filter((p) => p.slug !== currentSlug).slice(0, LATEST_COUNT))
        setCategories(cats)
      })
      .catch(() => {
        /* Left empty on purpose — see the note above. */
      })

    return () => {
      cancelled = true
    }
  }, [currentSlug])

  if (!posts.length && !categories.length) return null

  return (
    <>
      {categories.length > 0 && (
        <section className="blog-widget">
          <h2 className="blog-widget__title">Categories</h2>
          <ul className="blog-widget__cats">
            {categories.map((c) => (
              <li key={c}>
                <Link className="blog-widget__cat" to={`/blog?category=${encodeURIComponent(c)}`}>
                  {c}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {posts.length > 0 && (
        <section className="blog-widget">
          <h2 className="blog-widget__title">Latest posts</h2>
          <ul className="blog-widget__posts">
            {posts.map((p) => (
              <li key={p.slug}>
                <Link className="blog-widget__post" to={`/blog/${p.slug}`}>
                  {p.image ? (
                    <img
                      className="blog-widget__thumb"
                      src={p.image}
                      alt=""
                      loading="lazy"
                      width="64"
                      height="64"
                    />
                  ) : (
                    /* Keeps the text column aligned across rows whether or not
                       a post has an image. */
                    <span className="blog-widget__thumb blog-widget__thumb--none" aria-hidden="true" />
                  )}
                  <span className="blog-widget__post-body">
                    <span className="blog-widget__post-title">{p.title}</span>
                    {p.date && <span className="blog-widget__post-date">{formatDate(p.date)}</span>}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  )
}
