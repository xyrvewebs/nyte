import { Skeleton } from "@/components/ui/skeleton";

function CarouselSkeleton({ title }: { title: string }) {
  return (
    <section>
      <div className="mb-4 flex items-baseline justify-between px-4 sm:px-8">
        <span className="font-display text-xl text-nyte-offwhite">{title}</span>
      </div>
      <div className="flex gap-4 overflow-hidden px-4 sm:px-8">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="w-52 flex-shrink-0 sm:w-60">
            <Skeleton className="aspect-[4/3] w-full rounded-card" />
            <Skeleton className="mt-2 h-4 w-3/4" />
            <Skeleton className="mt-1.5 h-3 w-1/3" />
          </div>
        ))}
      </div>
    </section>
  );
}

export default function ShopLoading() {
  return (
    <>
      {/* Sticky header skeleton */}
      <div className="sticky top-16 z-30 border-b border-nyte-border/40 bg-nyte-bg/95 backdrop-blur-md">
        <div className="flex items-center gap-3 px-4 py-3 sm:px-8">
          <Skeleton className="h-9 w-28 rounded-chip" />
          <Skeleton className="hidden h-9 flex-1 rounded-chip sm:block" />
          <Skeleton className="ml-auto h-9 w-9 rounded-full sm:ml-0" />
        </div>
        {/* Category rail skeleton */}
        <div className="flex gap-2 overflow-hidden px-4 py-3 sm:px-8">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Skeleton key={i} className="h-8 w-24 flex-shrink-0 rounded-chip" />
          ))}
        </div>
      </div>

      {/* Carousel skeletons */}
      <div className="space-y-10 py-10">
        <CarouselSkeleton title="Featured" />
        <CarouselSkeleton title="New on NYTE" />
        <CarouselSkeleton title="Great for gifting" />
      </div>

      {/* Feed skeleton */}
      <div className="px-4 pb-16 sm:px-8">
        <div className="grid gap-5 sm:grid-cols-2">
          {[1, 2, 3, 4].map((i) => (
            <div key={i}>
              <Skeleton className="aspect-[4/3] w-full rounded-card" />
              <Skeleton className="mt-2 h-4 w-1/2" />
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
