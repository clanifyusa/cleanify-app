"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type OwnerJobItem = {
  id: number;
  scheduledDate: string; // YYYY-MM-DD
  scheduleBlock: number;
  jobStatus: string;
  client: { id: number; fullName: string };
  property: { id: number; label: string; city: string };
};

type TodayJobsResponse = {
  date: string;
  totalJobs: number;
  jobs: {
    id: number;
    clientName: string;
    propertyLabel: string;
    shortAddress: string;
    city: string;
    state: string;
    scheduledDate: string;
    scheduleBlock: number;
    blockLabel: string;
    jobStatus: string;
    serviceTypeLabel: string;
    hasPets: boolean;
  }[];
};

function startOfMonth(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

function endOfMonth(date: Date) {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0);
}

function formatMonthLabel(date: Date) {
  return date.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });
}

function toISODate(d: Date) {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getMonthMatrix(currentMonth: Date) {
  const firstDay = startOfMonth(currentMonth);
  const lastDay = endOfMonth(currentMonth);

  const startWeekDay = firstDay.getDay(); // 0 = Sun
  const daysInMonth = lastDay.getDate();

  const weeks: (Date | null)[][] = [];
  let currentWeek: (Date | null)[] = [];

  for (let i = 0; i < startWeekDay; i++) {
    currentWeek.push(null);
  }

  for (let day = 1; day <= daysInMonth; day++) {
    currentWeek.push(new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day));
    if (currentWeek.length === 7) {
      weeks.push(currentWeek);
      currentWeek = [];
    }
  }

  if (currentWeek.length) {
    while (currentWeek.length < 7) currentWeek.push(null);
    weeks.push(currentWeek);
  }

  return weeks;
}

function blockLabelFromNumber(block: number) {
  if (block === 1) return "Block 1 • Morning";
  if (block === 2) return "Block 2 • Midday";
  if (block === 3) return "Block 3 • Afternoon";
  if (block === 4) return "Block 4 • Evening";
  return `Block ${block}`;
}

// pega 1ª e 2ª letra do nome para o slot do calendário
function clientMiniCode(fullName: string) {
  const trimmed = fullName.trim();
  if (!trimmed) return "--";
  const letters = trimmed.replace(/\s+/g, "");
  const first = letters[0] || "";
  const second = letters[1] || "";
  return (first + second).toUpperCase();
}

export default function OwnerSchedulePage() {
  const [currentMonth, setCurrentMonth] = useState<Date>(startOfMonth(new Date()));
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());

  const [monthJobs, setMonthJobs] = useState<OwnerJobItem[]>([]);
  const [todayJobs, setTodayJobs] = useState<TodayJobsResponse | null>(null);
  const [upcomingJobs, setUpcomingJobs] = useState<OwnerJobItem[]>([]);
  const [loadingMonth, setLoadingMonth] = useState(false);
  const [loadingToday, setLoadingToday] = useState(false);
  const [loadingUpcoming, setLoadingUpcoming] = useState(false);

  const [routeCityInput, setRouteCityInput] = useState("");
  const [routeSuggestions, setRouteSuggestions] = useState<
    { date: string; jobs: OwnerJobItem[] }[]
  >([]);

  useEffect(() => {
    const loadMonthJobs = async () => {
      setLoadingMonth(true);
      try {
        const from = toISODate(startOfMonth(currentMonth));
        const to = toISODate(endOfMonth(currentMonth));
        const res = await fetch(`/api/jobs?from=${from}&to=${to}`);
        if (!res.ok) throw new Error("Failed month jobs");
        const json = await res.json();
        const items: OwnerJobItem[] = Array.isArray(json) ? json : json.data ?? [];
        setMonthJobs(items);
      } catch (e) {
        console.error(e);
        setMonthJobs([]);
      } finally {
        setLoadingMonth(false);
      }
    };
    loadMonthJobs();
  }, [currentMonth]);

  useEffect(() => {
    const loadTodayJobs = async () => {
      setLoadingToday(true);
      try {
        const res = await fetch("/api/jobs/today");
        if (!res.ok) throw new Error("Failed today jobs");
        const json = (await res.json()) as TodayJobsResponse;
        setTodayJobs(json);
      } catch (e) {
        console.error(e);
        setTodayJobs(null);
      } finally {
        setLoadingToday(false);
      }
    };
    loadTodayJobs();
  }, []);

  useEffect(() => {
    const loadUpcoming = async () => {
      setLoadingUpcoming(true);
      try {
        const today = new Date();
        const from = toISODate(today);
        const twoWeeksOut = new Date(
          today.getFullYear(),
          today.getMonth(),
          today.getDate() + 21
        );
        const to = toISODate(twoWeeksOut);
        const res = await fetch(`/api/jobs?from=${from}&to=${to}`);
        if (!res.ok) throw new Error("Failed upcoming jobs");
        const json = await res.json();
        const items: OwnerJobItem[] = Array.isArray(json) ? json : json.data ?? [];
        setUpcomingJobs(items);
      } catch (e) {
        console.error(e);
        setUpcomingJobs([]);
      } finally {
        setLoadingUpcoming(false);
      }
    };
    loadUpcoming();
  }, []);

  const monthMatrix = useMemo(() => getMonthMatrix(currentMonth), [currentMonth]);

  const selectedISO = toISODate(selectedDate);

  const jobsForSelectedDay = useMemo(
    () =>
      monthJobs
        .filter((job) => job.scheduledDate === selectedISO)
        .sort((a, b) => a.scheduleBlock - b.scheduleBlock),
    [monthJobs, selectedISO]
  );

  const todayRouteGroups = useMemo(() => {
    if (!todayJobs) return [];
    const groups: Record<string, (typeof todayJobs.jobs)[number][]> = {};
    for (const job of todayJobs.jobs) {
      const key = `${job.city}·${job.serviceTypeLabel}`;
      if (!groups[key]) groups[key] = [];
      groups[key].push(job);
    }
    return Object.entries(groups).map(([key, jobs]) => {
      const [city, serviceTypeLabel] = key.split("·");
      return { city, serviceTypeLabel, jobs };
    });
  }, [todayJobs]);

  function goPrevMonth() {
    setCurrentMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
  }

  function goNextMonth() {
    setCurrentMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
  }

  function handleSuggestRouteDays() {
    if (!routeCityInput.trim()) {
      setRouteSuggestions([]);
      return;
    }
    const cityNormalized = routeCityInput.trim().toLowerCase();

    const byDate: Record<string, OwnerJobItem[]> = {};
    for (const job of upcomingJobs) {
      if (job.property.city.toLowerCase().includes(cityNormalized)) {
        if (!byDate[job.scheduledDate]) byDate[job.scheduledDate] = [];
        byDate[job.scheduledDate].push(job);
      }
    }

    const entries = Object.entries(byDate).sort((a, b) => a[0].localeCompare(b[0]));
    const suggestions = entries.slice(0, 4).map(([date, jobs]) => ({ date, jobs }));

    setRouteSuggestions(suggestions);
  }

  function openClientProfile(clientId: number) {
    window.location.href = `/owner/clients/${clientId}`;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0b1020] via-[#161b3a] to-[#2a1955] text-white flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-6xl flex flex-col gap-6 lg:flex-row lg:items-stretch">
        {/* PHONE CARD – SCHEDULE */}
        <div className="flex-1 flex items-center justify-center">
          <div className="relative w-[380px] max-w-full">
            <div className="pointer-events-none absolute inset-x-6 -top-8 h-40 rounded-[32px] bg-white/10 blur-2xl" />

            <div className="relative rounded-[40px] border border-white/20 bg-white/8 backdrop-blur-2xl shadow-[0_24px_70px_rgba(0,0,0,0.65)] overflow-hidden">
              {/* Header */}
              <div className="px-6 pt-5 pb-3 flex items-center justify-between border-b border-white/15 bg-black/15">
                <div className="space-y-1">
                  <div className="text-[11px] font-semibold tracking-[0.28em] uppercase text-white/65">
                    Schedule
                  </div>
                  <div className="text-sm text-white/85">
                    Month view with jobs inside each day.
                  </div>
                </div>
                <div className="flex gap-1.5">
                  <Button
                    type="button"
                    variant="outline"
                    className="h-8 w-8 rounded-full text-xs px-0"
                    onClick={goPrevMonth}
                  >
                    ‹
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    className="h-8 w-8 rounded-full text-xs px-0"
                    onClick={goNextMonth}
                  >
                    ›
                  </Button>
                </div>
              </div>

              {/* Calendar */}
              <div className="px-5 pt-3 pb-2">
                <div className="flex items-center justify-between mb-2">
                  <div className="text-sm font-medium">
                    {formatMonthLabel(currentMonth)}
                  </div>
                </div>

                <div className="grid grid-cols-7 gap-1 text-[11px] text-white/55 mb-1">
                  <div className="text-center">S</div>
                  <div className="text-center">M</div>
                  <div className="text-center">T</div>
                  <div className="text-center">W</div>
                  <div className="text-center">T</div>
                  <div className="text-center">F</div>
                  <div className="text-center">S</div>
                </div>

                {loadingMonth ? (
                  <div className="py-10 text-center text-xs text-white/60">
                    Loading month…
                  </div>
                ) : (
                  <div className="grid grid-rows-6 gap-1">
                    {monthMatrix.map((week, wi) => (
                      <div key={wi} className="grid grid-cols-7 gap-1">
                        {week.map((date, di) => {
                          if (!date) {
                            return (
                              <div
                                key={di}
                                className="h-[70px] rounded-2xl bg-transparent"
                              />
                            );
                          }

                          const iso = toISODate(date);
                          const jobsForDay = monthJobs.filter(
                            (j) => j.scheduledDate === iso
                          );
                          const isSelected = iso === selectedISO;
                          const isToday = iso === toISODate(new Date());

                          const jobsMini = jobsForDay
                            .slice(0, 6) // mínimo 6 slots – se tiver mais, mostra “+N”
                            .map((job) => ({
                              id: job.id,
                              code: clientMiniCode(job.client.fullName),
                              fullName: job.client.fullName,
                            }));

                          const extraCount =
                            jobsForDay.length > 6 ? jobsForDay.length - 6 : 0;

                          return (
                            <button
                              key={di}
                              type="button"
                              onClick={() => setSelectedDate(date)}
                              className={`relative h-[82px] rounded-2xl text-[10px] flex flex-col items-stretch justify-start px-1.5 py-1.5 transition 
                                ${
                                  isSelected
                                    ? "bg-white text-black"
                                    : "bg-white/8 text-white"
                                }
                                ${isToday && !isSelected ? "border border-white/70" : ""}
                              `}
                            >
                              {/* dia do mês */}
                              <div className="flex items-center justify-between mb-1">
                                <span className="text-[11px] font-semibold">
                                  {date.getDate()}
                                </span>
                                {jobsForDay.length > 0 && (
                                  <span
                                    className={`text-[9px] rounded-full px-1.5 py-0.5 ${
                                      isSelected
                                        ? "bg-black/10 text-black/70"
                                        : "bg-white/16 text-white/80"
                                    }`}
                                  >
                                    {jobsForDay.length} jobs
                                  </span>
                                )}
                              </div>

                              {/* mini slots – mínimo 6 linhas cabendo no dia */}
                              <div className="flex-1 grid grid-rows-6 gap-[1px]">
                                {Array.from({ length: 6 }).map((_, idx) => {
                                  const jobMini = jobsMini[idx];
                                  if (!jobMini) {
                                    return (
                                      <div
                                        key={idx}
                                        className={`rounded-xl ${
                                          isSelected
                                            ? "bg-black/5"
                                            : "bg-white/6"
                                        }`}
                                      />
                                    );
                                  }
                                  return (
                                    <div
                                      key={jobMini.id}
                                      title={jobMini.fullName}
                                      className={`flex items-center rounded-xl px-1 ${
                                        isSelected
                                          ? "bg-black/12 text-black"
                                          : "bg-white/16 text-white"
                                      }`}
                                    >
                                      <span className="text-[9px] font-semibold">
                                        {jobMini.code}
                                      </span>
                                    </div>
                                  );
                                })}
                              </div>

                              {extraCount > 0 && (
                                <div className="mt-0.5 text-[9px] text-right opacity-70">
                                  +{extraCount} more
                                </div>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Day jobs list */}
              <div className="px-5 pb-4 pt-2 border-t border-white/15 bg-black/15 max-h-[260px] overflow-y-auto">
                <div className="mb-2 flex items-center justify-between">
                  <div className="text-xs font-medium text-white/80">
                    {selectedDate.toLocaleDateString("en-US", {
                      weekday: "short",
                      month: "short",
                      day: "numeric",
                    })}
                  </div>
                  <div className="text-[11px] text-white/55">
                    {jobsForSelectedDay.length} jobs
                  </div>
                </div>

                {jobsForSelectedDay.length === 0 ? (
                  <div className="py-8 text-center text-[11px] text-white/55">
                    No jobs on this day.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {jobsForSelectedDay.map((job) => (
                      <button
                        key={job.id}
                        type="button"
                        className="w-full rounded-2xl bg-white/10 border border-white/15 px-3 py-2.5 text-left text-xs flex flex-col gap-1.5 hover:bg-white/16 transition"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="font-medium text-[12px]">
                            {job.client.fullName}
                          </div>
                          <span className="text-[10px] rounded-full bg-white/12 px-2 py-0.5">
                            {blockLabelFromNumber(job.scheduleBlock)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-2 text-white/70">
                          <span className="truncate">
                            {job.property.label} • {job.property.city}
                          </span>
                          <span className="text-[10px] opacity-80">
                            {job.jobStatus}
                          </span>
                        </div>
                        <div className="mt-1 flex gap-2 text-[10px]">
                          <span
                            className="rounded-full bg-white/14 px-2 py-0.5 cursor-pointer"
                            onClick={(e) => {
                              e.stopPropagation();
                              openClientProfile(job.client.id);
                            }}
                          >
                            Open client
                          </span>
                          <span className="rounded-full bg-white/8 px-2 py-0.5 opacity-70 cursor-default">
                            Job details (future)
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT SIDE – SMART ROUTE */}
        <div className="w-full lg:w-[360px] flex flex-col gap-4">
          {/* Today */}
          <Card className="bg-white/8 border-white/20 rounded-[28px] backdrop-blur-2xl shadow-[0_18px_50px_rgba(0,0,0,0.55)]">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold">
                Smart Route · Today&apos;s Jobs
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-xs">
              {loadingToday ? (
                <div className="py-4 text-white/70 text-[11px]">
                  Loading today&apos;s route…
                </div>
              ) : !todayJobs || todayJobs.totalJobs === 0 ? (
                <div className="py-4 text-white/70 text-[11px]">
                  No jobs for today.
                </div>
              ) : (
                <>
                  <div className="text-[11px] text-white/65 mb-1">
                    {todayJobs.totalJobs} jobs today. Groups by{" "}
                    <span className="font-medium">city + service type</span>.
                  </div>
                  <div className="space-y-2.5">
                    {todayRouteGroups.map((group) => (
                      <div
                        key={`${group.city}-${group.serviceTypeLabel}`}
                        className="rounded-2xl bg-white/10 border border-white/15 px-3 py-2.5 space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-semibold">
                            {group.city}
                          </span>
                          <span className="text-[10px] rounded-full bg:white/14 bg-white/14 px-2 py-0.5">
                            {group.serviceTypeLabel}
                          </span>
                        </div>
                        <div className="space-y-1 text-[11px] text-white/80">
                          {group.jobs.map((job) => (
                            <div
                              key={job.id}
                              className="flex items-center justify-between gap-2"
                            >
                              <span className="truncate">
                                {job.clientName}
                              </span>
                              <span className="text-[10px] opacity-80">
                                {job.blockLabel}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          {/* Ideal days */}
          <Card className="bg-white/8 border-white/20 rounded-[28px] backdrop-blur-2xl shadow-[0_18px_50px_rgba(0,0,0,0.55)]">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold">
                Smart Route · Ideal days
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-xs">
              <div className="space-y-1">
                <div className="text-[11px] text-white/70">
                  Type the{" "}
                  <span className="font-medium">city or area</span> of a new
                  client. We suggest up to 4 days where you already have jobs
                  near that region.
                </div>
                <Input
                  placeholder="e.g. Marietta, Atlanta, Smyrna"
                  value={routeCityInput}
                  onChange={(e) => setRouteCityInput(e.target.value)}
                />
              </div>
              <Button
                type="button"
                className="w-full h-9 rounded-full text-xs"
                size="sm"
                onClick={handleSuggestRouteDays}
                disabled={loadingUpcoming}
              >
                {loadingUpcoming ? "Loading…" : "Suggest days"}
              </Button>

              {routeSuggestions.length === 0 && routeCityInput && !loadingUpcoming && (
                <div className="text-[11px] text-white/60">
                  No matching days yet. Try another nearby city or wait for more
                  jobs.
                </div>
              )}

              {routeSuggestions.length > 0 && (
                <div className="space-y-2 mt-1">
                  {routeSuggestions.map((s) => (
                    <div
                      key={s.date}
                      className="rounded-2xl bg-white/10 border border-white/18 px-3 py-2.5"
                    >
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-[11px] font-semibold">
                          {new Date(s.date).toLocaleDateString("en-US", {
                            weekday: "short",
                            month: "short",
                            day: "numeric",
                          })}
                        </span>
                        <span className="text-[10px] text-white/70">
                          {s.jobs.length} jobs nearby
                        </span>
                      </div>
                      <div className="space-y-1 text-[11px] text:white/80 text-white/80">
                        {s.jobs.slice(0, 3).map((job) => (
                          <div
                            key={job.id}
                            className="flex items-center justify-between gap-2"
                          >
                            <span className="truncate">
                              {job.client.fullName}
                            </span>
                            <span className="text-[10px] opacity-80">
                              {blockLabelFromNumber(job.scheduleBlock)}
                            </span>
                          </div>
                        ))}
                        {s.jobs.length > 3 && (
                          <div className="text-[10px] text-white/60">
                            +{s.jobs.length - 3} more jobs this day
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
