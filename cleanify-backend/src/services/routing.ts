// src/services/routing.ts
// Simple daily route optimizer: group by city and time block to minimize driving time.

export type TimeBlock = "Morning Block" | "Midday Block" | "Afternoon Block";

export interface Job {
  id: string | number;
  city: string;
  /**
   * Start time for the job.
   * Can be:
   * - a Date
   * - an ISO datetime string ("2025-11-23T09:00:00-05:00")
   * - a simple time string ("09:00")
   */
  startTime?: string | Date;
  // Allow extra fields without breaking the type
  [key: string]: any;
}

export interface RoutedJob extends Job {
  block: TimeBlock;
  /**
   * 1-based order for the day. 1 = first job to do.
   */
  routeOrder: number;
}

type InternalRoutedJob = RoutedJob & {
  _cityKey: string;
  _startMinutes: number;
};

// Convert a start time into "minutes since midnight" for sorting and block assignment.
function toMinutesSinceMidnight(startTime?: string | Date): number {
  const DEFAULT_MIDDAY = 11 * 60; // 11:00

  if (!startTime) {
    return DEFAULT_MIDDAY;
  }

  if (startTime instanceof Date) {
    return startTime.getHours() * 60 + startTime.getMinutes();
  }

  // If it's a simple "HH:mm" string
  const timeMatch = /^(\d{1,2}):(\d{2})/.exec(startTime);
  if (timeMatch) {
    const [, hStr, mStr] = timeMatch;
    const h = parseInt(hStr, 10);
    const m = parseInt(mStr, 10);
    return h * 60 + m;
  }

  // Try parsing as full datetime string
  const date = new Date(startTime);
  if (!Number.isNaN(date.getTime())) {
    return date.getHours() * 60 + date.getMinutes();
  }

  // Fallback
  return DEFAULT_MIDDAY;
}

// Map minutes to a time block.
function getBlockFromMinutes(minutes: number): TimeBlock {
  if (minutes < 11 * 60) {
    // 08:00 - 10:59
    return "Morning Block";
  }
  if (minutes < 14 * 60) {
    // 11:00 - 13:59
    return "Midday Block";
  }
  // 14:00+
  return "Afternoon Block";
}

function normalizeCity(city?: string): string {
  return city?.trim().toLowerCase() || "other";
}

/**
 * Optimize jobs for a single day:
 * - Group by city (Marietta together, Atlanta together, etc.)
 * - Within each city, group by time block (Morning, Midday, Afternoon)
 * - Sort jobs within each block by start time
 * - Order city groups by their earliest job time
 *
 * Returns a new array with `block` and `routeOrder` set.
 */
export function optimizeDailyRoute(jobs: Job[]): RoutedJob[] {
  if (!Array.isArray(jobs) || jobs.length === 0) {
    return [];
  }

  const internalJobs: InternalRoutedJob[] = jobs.map((job) => {
    const minutes = toMinutesSinceMidnight(job.startTime);
    const block = getBlockFromMinutes(minutes);
    const cityKey = normalizeCity(job.city);

    return {
      ...job,
      block,
      routeOrder: 0,
      _cityKey: cityKey,
      _startMinutes: minutes,
    };
  });

  // Group by city
  const byCity = new Map<string, InternalRoutedJob[]>();
  for (const job of internalJobs) {
    const group = byCity.get(job._cityKey) ?? [];
    group.push(job);
    byCity.set(job._cityKey, group);
  }

  // Sort cities by their earliest job time
  const cityEntries = Array.from(byCity.entries());
  cityEntries.sort(([, jobsA], [, jobsB]) => {
    const earliestA = Math.min(...jobsA.map((j) => j._startMinutes));
    const earliestB = Math.min(...jobsB.map((j) => j._startMinutes));
    return earliestA - earliestB;
  });

  const blockOrder: TimeBlock[] = ["Morning Block", "Midday Block", "Afternoon Block"];

  // Sort jobs within each city by block and time
  const ordered: InternalRoutedJob[] = [];
  for (const [, cityJobs] of cityEntries) {
    cityJobs.sort((a, b) => {
      const blockDiff =
        blockOrder.indexOf(a.block) - blockOrder.indexOf(b.block);
      if (blockDiff !== 0) return blockDiff;
      return a._startMinutes - b._startMinutes;
    });
    ordered.push(...cityJobs);
  }

  // Assign global routeOrder and strip internal fields
  return ordered.map((job, index) => {
    const { _cityKey, _startMinutes, ...rest } = job;
    return {
      ...rest,
      routeOrder: index + 1,
    };
  });
}
