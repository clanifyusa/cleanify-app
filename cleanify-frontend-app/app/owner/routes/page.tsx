"use client";

import { useRouter } from "next/navigation";

const todaysRoute = [
  {
    id: 1,
    name: "Airbnb – Decatur",
    city: "Decatur, GA",
    time: "08:30",
    mapsQuery: "Decatur, GA",
  },
  {
    id: 2,
    name: "Fawn Ln Owner",
    city: "Smyrna, GA",
    time: "11:00",
    mapsQuery: "Smyrna, GA",
  },
  {
    id: 3,
    name: "Douglasville Client",
    city: "Douglasville, GA",
    time: "14:00",
    mapsQuery: "Douglasville, GA",
  },
];

export default function RoutesPage() {
  const router = useRouter();

  const handleOpenMaps = (query: string) => {
    if (typeof window === "undefined") return;
    const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      query,
    )}`;
    window.open(url, "_blank");
  };

  return (
    <div className="flex flex-col gap-5 pb-6">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-[15px] font-semibold text-slate-50">
            GPS Route · Today
          </h1>
          <p className="text-[11px] text-slate-400">
            Cleanify will keep all stops in an efficient loop.
          </p>
        </div>
        <button
          type="button"
          onClick={() => router.push("/owner")}
          className="rounded-full border border-slate-600/70 bg-slate-900/70 px-3 py-1.5 text-[11px] text-slate-300"
        >
          Back to home
        </button>
      </header>

      <div className="rounded-2xl bg-slate-900/80 p-3 ring-1 ring-slate-700/70">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-[11px] text-slate-400">Route status</p>
            <p className="text-sm font-medium text-slate-100">
              Manual route · 3 stops
            </p>
          </div>
          <button
            type="button"
            className="rounded-full bg-slate-800/80 px-3 py-1.5 text-[11px] text-slate-300"
            disabled
          >
            Optimize (soon)
          </button>
        </div>
        <p className="mt-2 text-[10px] text-slate-500">
          Later this will talk to the Route Optimizer service to auto-build the
          best sequence for the day.
        </p>
      </div>

      <div className="space-y-3">
        {todaysRoute.map((stop) => (
          <button
            key={stop.id}
            type="button"
            onClick={() => handleOpenMaps(stop.mapsQuery)}
            className="flex w-full items-center justify-between gap-3 rounded-2xl bg-slate-900/80 px-3.5 py-3 ring-1 ring-slate-700/70 hover:ring-sky-400 hover:bg-slate-900 transition-all text-left"
          >
            <div>
              <p className="text-[12px] font-medium text-slate-50">
                {stop.name}
              </p>
              <p className="text-[11px] text-slate-400">{stop.city}</p>
            </div>
            <div className="flex flex-col items-end gap-1">
              <span className="text-[12px] font-semibold text-slate-100">
                {stop.time}
              </span>
              <span className="text-[10px] font-medium text-sky-300">
                GPS →
              </span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
