"use client";

import { useEffect, useState } from "react";
import { apiGet } from "../utils/api";

export type JobStatus =
  | "PendingConfirmation"
  | "Scheduled"
  | "InProgress"
  | "Completed"
  | "Cancelled";

export interface JobSummary {
  id: number;
  clientName: string;
  propertyLabel: string;
  shortAddress: string;
  city: string;
  state: string;
  scheduledDate: string;
  scheduleBlock: number;
  blockLabel: string;
  jobStatus: JobStatus | string;
  serviceTypeLabel: string;
  hasPets: boolean;
}

export interface TodayJobsResponse {
  date: string;
  totalJobs: number;
  jobs: JobSummary[];
}

interface UseTodayJobsResult {
  data: TodayJobsResponse | null;
  jobs: JobSummary[];
  totalJobs: number;
  date: string | null;
  isLoading: boolean;
  error: string | null;
  reload: () => void;
}

export function useTodayJobs(): UseTodayJobsResult {
  const [data, setData] = useState<TodayJobsResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    let isMounted = true;

    async function load() {
      setIsLoading(true);
      setError(null);

      try {
        const res = await apiGet<TodayJobsResponse>("/api/jobs/today");
        if (!isMounted) return;
        setData(res);
      } catch (err: any) {
        if (!isMounted) return;
        setError(err?.message || "Failed to load jobs");
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    load();

    return () => {
      isMounted = false;
    };
  }, [reloadToken]);

  const reload = () => {
    setReloadToken((prev) => prev + 1);
  };

  return {
    data,
    jobs: data?.jobs ?? [],
    totalJobs: data?.totalJobs ?? 0,
    date: data?.date ?? null,
    isLoading,
    error,
    reload,
  };
}
