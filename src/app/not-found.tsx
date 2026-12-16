import Link from "next/link";
import { listTours } from "@/services/tour-service";

export default async function NotFound() {
  const tours = await listTours();
  return (
    <main className="grid min-h-dvh place-items-center bg-paper px-6 py-16 text-center">
      <div className="max-w-lg">
        <p className="eyebrow text-brand-deep">Off the map</p>
        <h1 className="font-display mt-3 text-[44px] leading-[1.05]">This journey could not be found</h1>
        <p className="mt-3 text-[15px] leading-relaxed text-muted">The link may be mistyped. These sample trips are ready to explore.</p>
        <ul className="mt-7 space-y-2">
          {tours.map((t) => (
            <li key={t.slug}>
              <Link href={`/tour/${t.slug}`} className="flex items-center justify-between rounded-2xl border border-line bg-card px-5 py-4 text-left transition hover:border-line-strong hover:shadow-card">
                <span>
                  <span className="block text-[15.5px] font-semibold">{t.title}</span>
                  <span className="block text-[13px] text-muted">
                    {t.durationDays} days · {t.destination}
                  </span>
                </span>
                <span aria-hidden>→</span>
              </Link>
            </li>
          ))}
        </ul>
        <Link href="/" className="mt-6 inline-block text-[14px] font-medium text-brand-deep underline-offset-4 hover:underline">
          About this concept
        </Link>
      </div>
    </main>
  );
}
