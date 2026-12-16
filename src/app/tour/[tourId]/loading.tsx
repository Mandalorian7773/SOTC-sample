export default function TourLoading() {
  return (
    <div className="min-h-dvh bg-night" role="status" aria-label="Loading your journey">
      <div className="mx-auto flex h-[100svh] max-h-[1000px] max-w-[1400px] flex-col justify-end gap-5 px-5 pb-12 md:px-10">
        <div className="h-4 w-40 animate-pulse rounded-full bg-white/10" />
        <div className="h-24 w-[70%] max-w-xl animate-pulse rounded-2xl bg-white/10" />
        <div className="h-10 w-[50%] max-w-md animate-pulse rounded-2xl bg-white/10" />
        <div className="h-24 w-full animate-pulse rounded-[26px] bg-white/10" />
      </div>
    </div>
  );
}
