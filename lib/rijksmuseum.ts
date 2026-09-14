// The one seam to the Rijksmuseum collection API. The rest of the app talks
// to searchArtworks and never to the vendor URL directly, so swapping to the
// newer linked-data API later is an edit here, not a hunt through pages.
//
// API reference: https://data.rijksmuseum.nl/docs/api/collection
// A personal key comes with a free Rijksstudio account (advanced settings).

/** How many artworks one page of results carries. Divides evenly into the 2/3/4-column grid. */
export const PAGE_SIZE = 24

// The API refuses to page past the first 10.000 results (p * ps <= 10.000),
// so deep links beyond that must clamp rather than error.
const MAX_RESULTS = 10_000

export type Artwork = {
  id: string
  objectNumber: string
  title: string
  maker: string
  /** Full caption with maker and dating, e.g. "The Night Watch, Rembrandt van Rijn, 1642". */
  longTitle: string
  image: { url: string; width: number; height: number } | null
}

export type SearchResult =
  | { ok: true; artworks: Artwork[]; total: number; page: number; totalPages: number }
  | { ok: false; error: string }

type ApiArtObject = {
  id?: string
  objectNumber?: string
  title?: string
  principalOrFirstMaker?: string
  longTitle?: string
  webImage?: { url?: string; width?: number; height?: number } | null
}

// Published demo key from the Rijksmuseum API documentation — an identifier,
// not a secret. It keeps the page alive before a personal key is configured,
// but it is shared and rate-limited, so set RIJKSMUSEUM_API_KEY for real use.
const DEMO_KEY = '0fiuZFh4'

/**
 * Collection images are served through Google's image proxy, where the `=s0`
 * suffix means "original size" — tens of megabytes for some scans. Asking for
 * `=s800` keeps grid thumbnails light; URLs without the suffix pass through.
 */
function thumbnail(url: string): string {
  return url.replace(/=s0$/, '=s800')
}

/** Search the Rijksmuseum collection. Empty query lists the collection front-to-back by relevance. */
export async function searchArtworks(opts: { q?: string; page?: number } = {}): Promise<SearchResult> {
  const key = process.env.RIJKSMUSEUM_API_KEY || DEMO_KEY
  const totalCap = Math.floor(MAX_RESULTS / PAGE_SIZE)
  const page = Math.min(Math.max(1, Math.floor(opts.page || 1)), totalCap)

  const params = new URLSearchParams({
    key,
    ps: String(PAGE_SIZE),
    p: String(page),
    // Objects without an image would render as holes in the grid.
    imgonly: 'True',
  })
  if (opts.q?.trim()) params.set('q', opts.q.trim())

  let res: Response
  try {
    res = await fetch(`https://www.rijksmuseum.nl/api/en/collection?${params}`)
  } catch {
    return { ok: false, error: 'Could not reach the Rijksmuseum. Check your connection and try again.' }
  }

  // A 401/403 is usually the key, but a proxy or firewall in front of the
  // network answers 403 too — so the message names both, not just the key.
  if (res.status === 401 || res.status === 403) {
    return {
      ok: false,
      error: `The Rijksmuseum refused the request (${res.status}). Set RIJKSMUSEUM_API_KEY — a free key comes with a Rijksstudio account — or check that this network allows rijksmuseum.nl.`,
    }
  }
  if (!res.ok) {
    return { ok: false, error: `The Rijksmuseum answered with an error (${res.status}). Try again in a moment.` }
  }

  let body: { count?: number; artObjects?: ApiArtObject[] }
  try {
    body = await res.json()
  } catch {
    return { ok: false, error: 'The Rijksmuseum sent an answer we could not read. Try again in a moment.' }
  }

  const total = typeof body.count === 'number' ? body.count : 0
  const artworks: Artwork[] = (body.artObjects || []).map(a => ({
    id: a.id || a.objectNumber || '',
    objectNumber: a.objectNumber || '',
    title: a.title || 'Untitled',
    maker: a.principalOrFirstMaker || 'Unknown',
    longTitle: a.longTitle || a.title || 'Untitled',
    image:
      a.webImage?.url
        ? { url: thumbnail(a.webImage.url), width: a.webImage.width || 0, height: a.webImage.height || 0 }
        : null,
  }))

  return {
    ok: true,
    artworks,
    total,
    page,
    totalPages: Math.min(Math.max(1, Math.ceil(total / PAGE_SIZE)), totalCap),
  }
}
