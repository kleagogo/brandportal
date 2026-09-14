import { Skeleton } from '@/components/ui/skeleton'

/** Shown while the Rijksmuseum answers — the grid's shape, without the art. */
export default function Loading() {
  return (
    <div className="min-h-screen bg-background">
      <main className="max-w-[1200px] mx-auto px-5 sm:px-8 py-10">
        <header className="mb-8">
          <h1 className="font-display text-[26px] font-semibold text-foreground mb-1">Rijksmuseum</h1>
          <p className="text-[13.5px] text-muted-foreground">
            Browse the collection, or search it by artist, title or subject.
          </p>
        </header>
        <div className="flex gap-2 mb-8 max-w-[480px]">
          <Skeleton className="h-9 flex-1" />
          <Skeleton className="h-9 w-20" />
        </div>
        <Skeleton className="h-4 w-40 mb-4" />
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {Array.from({ length: 12 }, (_, i) => (
            <div key={i} className="bg-card border border-border rounded-2xl overflow-hidden">
              <Skeleton className="aspect-square w-full rounded-none" />
              <div className="p-3 flex flex-col gap-1.5">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  )
}
