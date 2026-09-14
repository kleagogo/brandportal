import Link from 'next/link'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { searchArtworks } from '@/lib/rijksmuseum'

export const metadata = {
  title: 'Rijksmuseum collection',
  description: 'Browse and search the Rijksmuseum collection.',
}

/** Builds a /rijks URL that keeps the current query while changing the page. */
function pageHref(q: string, page: number): string {
  const params = new URLSearchParams()
  if (q) params.set('q', q)
  if (page > 1) params.set('p', String(page))
  const qs = params.toString()
  return qs ? `/rijks?${qs}` : '/rijks'
}

export default async function RijksPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; p?: string }>
}) {
  const { q = '', p } = await searchParams
  const result = await searchArtworks({ q, page: Number(p) || 1 })

  return (
    <div className="min-h-screen bg-background">
      <main className="max-w-[1200px] mx-auto px-5 sm:px-8 py-10">
        <header className="mb-8">
          <h1 className="font-display text-[26px] font-semibold text-foreground mb-1">Rijksmuseum</h1>
          <p className="text-[13.5px] text-muted-foreground">
            Browse the collection, or search it by artist, title or subject.
          </p>
        </header>

        {/* A plain GET form: the query lives in the URL, so results are
            shareable links and the search works before any script loads.
            Filters will join it later as more query parameters. */}
        <form action="/rijks" method="get" className="flex gap-2 mb-8 max-w-[480px]">
          <Input
            type="search"
            name="q"
            defaultValue={q}
            placeholder="Search for Rembrandt, still life, Delft…"
            aria-label="Search the collection"
            className="h-9 text-sm md:text-sm px-3"
          />
          <Button type="submit" className="h-9 px-4">
            Search
          </Button>
        </form>

        {!result.ok ? (
          <div className="border-2 border-dashed border-border rounded-2xl p-10 text-center max-w-[560px] mx-auto">
            <p className="text-[15px] font-medium text-foreground mb-1">The collection is out of reach</p>
            <p className="text-[13px] text-muted-foreground">{result.error}</p>
          </div>
        ) : result.artworks.length === 0 ? (
          <div className="border-2 border-dashed border-border rounded-2xl p-10 text-center max-w-[560px] mx-auto">
            <p className="text-[15px] font-medium text-foreground mb-1">Nothing found for “{q}”</p>
            <p className="text-[13px] text-muted-foreground">
              Try a broader word, or an artist&apos;s name — the collection speaks English and Dutch.
            </p>
          </div>
        ) : (
          <>
            <p className="text-[13px] text-muted-foreground mb-4">
              {result.total.toLocaleString('en-US')} artworks{q ? <> for “{q}”</> : null}
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {result.artworks.map(art => (
                <figure
                  key={art.id}
                  className="bg-card border border-border rounded-2xl overflow-hidden hover:border-ring transition-colors"
                >
                  <div className="aspect-square bg-muted overflow-hidden">
                    {art.image ? (
                      // Artwork scans come in every aspect ratio; cover-cropping
                      // into a square keeps the grid calm. The detail view will
                      // show the full frame.
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={art.image.url}
                        alt={art.longTitle}
                        loading="lazy"
                        className="w-full h-full object-cover"
                      />
                    ) : null}
                  </div>
                  <figcaption className="p-3">
                    <p className="text-[13.5px] font-medium text-foreground truncate" title={art.title}>
                      {art.title}
                    </p>
                    <p className="text-[12px] text-muted-foreground truncate">{art.maker}</p>
                  </figcaption>
                </figure>
              ))}
            </div>

            {result.totalPages > 1 && (
              <nav className="flex items-center justify-center gap-4 mt-8" aria-label="Pages">
                {result.page > 1 ? (
                  <Link href={pageHref(q, result.page - 1)} className="text-[13px] font-medium text-foreground hover:underline">
                    ← Previous
                  </Link>
                ) : (
                  <span className="text-[13px] text-muted-foreground/50">← Previous</span>
                )}
                <span className="text-[13px] text-muted-foreground">
                  Page {result.page} of {result.totalPages.toLocaleString('en-US')}
                </span>
                {result.page < result.totalPages ? (
                  <Link href={pageHref(q, result.page + 1)} className="text-[13px] font-medium text-foreground hover:underline">
                    Next →
                  </Link>
                ) : (
                  <span className="text-[13px] text-muted-foreground/50">Next →</span>
                )}
              </nav>
            )}
          </>
        )}
      </main>
    </div>
  )
}
