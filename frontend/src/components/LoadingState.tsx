

export function LoadingState() {
  return (
    <div className="space-y-4">
      {Array.from({ length: 6 }).map((_, i) => (
        <div
          key={i}
          className="rounded-2xl border border-white/5 bg-pitch-800/60 p-5 animate-pulse-slow"
          style={{ animationDelay: `${i * 150}ms` }}
        >
          {/* Header skeleton */}
          <div className="flex justify-between mb-4">
            <div className="h-3 w-24 rounded bg-white/5" />
            <div className="h-3 w-16 rounded bg-white/5" />
          </div>

          {/* Teams skeleton */}
          <div className="flex items-center justify-between gap-4 mb-5">
            <div className="flex-1 space-y-1.5 text-right">
              <div className="h-5 w-32 rounded bg-white/8 ml-auto" />
              <div className="h-3 w-10 rounded bg-white/4 ml-auto" />
            </div>
            <div className="w-10 h-10 rounded-full bg-white/5" />
            <div className="flex-1 space-y-1.5">
              <div className="h-5 w-32 rounded bg-white/8" />
              <div className="h-3 w-10 rounded bg-white/4" />
            </div>
          </div>

          {/* Odds bar skeleton */}
          <div className="h-2 w-full rounded-full bg-white/5 mb-2" />
          <div className="flex justify-between">
            <div className="h-3 w-12 rounded bg-white/4" />
            <div className="h-3 w-12 rounded bg-white/4" />
            <div className="h-3 w-12 rounded bg-white/4" />
          </div>

          {/* Button skeleton */}
          <div className="mt-4 h-10 w-full rounded-xl bg-white/4" />
        </div>
      ))}
    </div>
  );
}
