import express, { Request, Response } from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import { query } from "./db";
import { calculateQuote } from "./services/pricing";
import { optimizeDailyRoute } from "./services/routing";
import { getPricingConfig, updatePricingConfig } from "./services/settings";

// Explicitly load .env from backend root folder
dotenv.config({ path: path.resolve(__dirname, "..", ".env") });

// eslint-disable-next-line no-console
console.log(
  "[env] DATABASE_URL loaded?",
  typeof process.env.DATABASE_URL === "string" &&
    process.env.DATABASE_URL.length > 0
);

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

const DEFAULT_OWNER_USER_ID = Number(process.env.DEFAULT_OWNER_USER_ID || 1);

// Simple health check route
app.get("/health", (req: Request, res: Response) => {
  res.json({ status: "ok", service: "cleanify-backend" });
});

// Quoting endpoint using core pricing service
app.post("/api/quote", (req: Request, res: Response) => {
  try {
    const { sqft, bedrooms, bathrooms, type, frequency } = req.body ?? {};

    const safeSqft = Number(sqft) || 0;
    const safeBedrooms = Number(bedrooms) || 0;
    const safeBathrooms = Number(bathrooms) || 0;
    const safeType =
      typeof type === "string" && type.trim().length > 0 ? type : "Standard";
    const safeFrequency =
      typeof frequency === "string" && frequency.trim().length > 0
        ? frequency
        : "One Time";

    const quote = calculateQuote(
      safeSqft,
      safeBedrooms,
      safeBathrooms,
      safeType,
      safeFrequency
    );

    res.json({
      input: {
        sqft: safeSqft,
        bedrooms: safeBedrooms,
        bathrooms: safeBathrooms,
        type: safeType,
        frequency: safeFrequency,
      },
      ...quote,
    });
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error("[/api/quote] Failed to calculate quote", error);
    res.status(500).json({ error: "Failed to calculate quote" });
  }
});

/**
 * Pricing settings (Owner Control Panel)
 * GET  /api/settings/pricing  -> current pricing config
 * POST /api/settings/pricing  -> update pricing config (in-memory)
 */
app.get("/api/settings/pricing", (req: Request, res: Response) => {
  try {
    const config = getPricingConfig();
    res.json(config);
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error(
      "[GET /api/settings/pricing] Failed to load pricing config",
      error
    );
    res.status(500).json({ error: "Failed to load pricing settings" });
  }
});

app.post("/api/settings/pricing", (req: Request, res: Response) => {
  try {
    const nextConfig = updatePricingConfig(req.body ?? {});
    res.json(nextConfig);
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error(
      "[POST /api/settings/pricing] Failed to update pricing config",
      error
    );
    res.status(500).json({ error: "Failed to update pricing settings" });
  }
});

/**
 * Mock data types
 */

type LeadStatus =
  | "New"
  | "Contacted"
  | "Quoted"
  | "Converted"
  | "NotQualified"
  | "Lost";

interface LeadSummary {
  id: number;
  fullName: string;
  primaryPhone: string;
  email: string | null;
  leadSource: string;
  leadStatus: LeadStatus;
  city: string | null;
  state: string | null;
  createdAt: string;
}

interface ClientSummary {
  id: number;
  fullName: string;
  primaryPhone: string;
  email: string | null;
  city: string | null;
  state: string | null;
  activePropertiesCount: number;
  totalJobsCount: number;
  createdAt: string;
}

type JobStatus =
  | "Scheduled"
  | "InProgress"
  | "Completed"
  | "PendingConfirmation"
  | "Cancelled";

interface ScheduleJobItem {
  id: number;
  scheduledDate: string;
  scheduleBlock: number;
  jobStatus: JobStatus;
  teamId: number | null;
  client: {
    id: number;
    fullName: string;
  };
  property: {
    id: number;
    label: string;
    city: string | null;
    state: string | null;
  };
}

interface TodayJob {
  id: number;
  clientName: string;
  propertyLabel: string;
  shortAddress: string | null;
  city: string | null;
  state: string | null;
  scheduledDate: string;
  scheduleBlock: number;
  blockLabel: string;
  jobStatus: JobStatus;
  serviceTypeLabel: string;
  hasPets: boolean;
}

interface TodayResponse {
  date: string;
  totalJobs: number;
  jobs: TodayJob[];
}

type HistoryJobStatus = "Completed" | "Cancelled" | "NoShow";

interface HistoryJob {
  id: number;
  dateISO: string;
  status: HistoryJobStatus;
  propertyLabel: string;
  city: string | null;
  amountCents: number;
  serviceTypeLabel: string;
}

interface HistorySummary {
  weekLabel: string;
  totalJobs: number;
  completedJobs: number;
  cancelledJobs: number;
  noShowJobs: number;
  totalAmountCents: number;
}

interface HistoryResponse {
  summary: HistorySummary;
  jobs: HistoryJob[];
}

type InvoiceStatus = "Draft" | "Sent" | "Paid" | "Overdue" | "Void";

interface InvoiceSummary {
  id: number;
  clientName: string;
  propertyLabel: string;
  status: InvoiceStatus;
  amountCents: number;
  dueDateISO: string;
  createdAtISO: string;
}

/**
 * Shared mock data
 */

const MOCK_LEADS: LeadSummary[] = [
  {
    id: 1001,
    fullName: "John Doe",
    primaryPhone: "+1 555 000 0001",
    email: "john@example.com",
    leadSource: "GoogleLocalAds",
    leadStatus: "New",
    city: "Orlando",
    state: "FL",
    createdAt: "2025-11-21T10:00:00Z",
  },
  {
    id: 1002,
    fullName: "Sarah Johnson",
    primaryPhone: "+1 555 000 0002",
    email: "sarah@example.com",
    leadSource: "Referral",
    leadStatus: "Contacted",
    city: "Miami",
    state: "FL",
    createdAt: "2025-11-20T15:30:00Z",
  },
  {
    id: 1003,
    fullName: "Alex Brown",
    primaryPhone: "+1 555 000 0003",
    email: "alex@example.com",
    leadSource: "Website",
    leadStatus: "Quoted",
    city: "Tampa",
    state: "FL",
    createdAt: "2025-11-19T09:45:00Z",
  },
];

const MOCK_CLIENTS: ClientSummary[] = [
  {
    id: 2001,
    fullName: "John Doe",
    primaryPhone: "+1 555 000 0001",
    email: "john@example.com",
    city: "Orlando",
    state: "FL",
    activePropertiesCount: 2,
    totalJobsCount: 12,
    createdAt: "2025-10-15T12:00:00Z",
  },
  {
    id: 2002,
    fullName: "Sarah Johnson",
    primaryPhone: "+1 555 000 0002",
    email: "sarah@example.com",
    city: "Miami",
    state: "FL",
    activePropertiesCount: 1,
    totalJobsCount: 8,
    createdAt: "2025-09-10T09:30:00Z",
  },
  {
    id: 2003,
    fullName: "Alex Brown",
    primaryPhone: "+1 555 000 0003",
    email: "alex@example.com",
    city: "Tampa",
    state: "FL",
    activePropertiesCount: 1,
    totalJobsCount: 5,
    createdAt: "2025-08-20T09:15:00Z",
  },
];

const MOCK_JOBS_SCHEDULE: ScheduleJobItem[] = [
  {
    id: 101,
    scheduledDate: "2025-11-22",
    scheduleBlock: 1,
    jobStatus: "Scheduled",
    teamId: 1,
    client: { id: 2001, fullName: "John Doe" },
    property: { id: 3001, label: "Airbnb #1", city: "Miami", state: "FL" },
  },
  {
    id: 102,
    scheduledDate: "2025-11-22",
    scheduleBlock: 2,
    jobStatus: "InProgress",
    teamId: 1,
    client: { id: 2002, fullName: "Sarah Johnson" },
    property: { id: 3002, label: "Lake House", city: "Orlando", state: "FL" },
  },
  {
    id: 103,
    scheduledDate: "2025-11-23",
    scheduleBlock: 4,
    jobStatus: "Completed",
    teamId: 1,
    client: { id: 2003, fullName: "Alex Brown" },
    property: { id: 3003, label: "Condo #502", city: "Tampa", state: "FL" },
  },
];

const MOCK_TODAY_RESPONSE: TodayResponse = {
  date: "2025-11-22",
  totalJobs: 3,
  jobs: [
    {
      id: 101,
      clientName: "John Doe",
      propertyLabel: "Airbnb #1",
      shortAddress: "Miami, FL",
      city: "Miami",
      state: "FL",
      scheduledDate: "2025-11-22",
      scheduleBlock: 1,
      blockLabel: "Block 1 – Morning",
      jobStatus: "Scheduled",
      serviceTypeLabel: "Standard clean",
      hasPets: false,
    },
    {
      id: 102,
      clientName: "Sarah Johnson",
      propertyLabel: "Lake House",
      shortAddress: "Orlando, FL",
      city: "Orlando",
      state: "FL",
      scheduledDate: "2025-11-22",
      scheduleBlock: 2,
      blockLabel: "Block 2 – Midday",
      jobStatus: "InProgress",
      serviceTypeLabel: "Deep clean",
      hasPets: true,
    },
    {
      id: 103,
      clientName: "Alex Brown",
      propertyLabel: "Condo #502",
      shortAddress: "Tampa, FL",
      city: "Tampa",
      state: "FL",
      scheduledDate: "2025-11-22",
      scheduleBlock: 3,
      blockLabel: "Block 3 – Afternoon",
      jobStatus: "Scheduled",
      serviceTypeLabel: "Move-out clean",
      hasPets: false,
    },
  ],
};

const MOCK_HISTORY: HistoryResponse = {
  summary: {
    weekLabel: "Week of 2025-11-15",
    totalJobs: 10,
    completedJobs: 8,
    cancelledJobs: 1,
    noShowJobs: 1,
    totalAmountCents: 125000,
  },
  jobs: [
    {
      id: 9001,
      dateISO: "2025-11-16",
      status: "Completed",
      propertyLabel: "Airbnb #1",
      city: "Miami",
      amountCents: 15000,
      serviceTypeLabel: "Standard clean",
    },
    {
      id: 9002,
      dateISO: "2025-11-17",
      status: "Completed",
      propertyLabel: "Lake House",
      city: "Orlando",
      amountCents: 25000,
      serviceTypeLabel: "Deep clean",
    },
    {
      id: 9003,
      dateISO: "2025-11-18",
      status: "Cancelled",
      propertyLabel: "Condo #502",
      city: "Tampa",
      amountCents: 12000,
      serviceTypeLabel: "Standard clean",
    },
  ],
};

const MOCK_INVOICES: InvoiceSummary[] = [
  {
    id: 5001,
    clientName: "John Doe",
    propertyLabel: "Airbnb #1",
    status: "Sent",
    amountCents: 15000,
    dueDateISO: "2025-11-25",
    createdAtISO: "2025-11-20T10:00:00Z",
  },
  {
    id: 5002,
    clientName: "Sarah Johnson",
    propertyLabel: "Lake House",
    status: "Paid",
    amountCents: 25000,
    dueDateISO: "2025-11-22",
    createdAtISO: "2025-11-18T09:30:00Z",
  },
  {
    id: 5003,
    clientName: "Alex Brown",
    propertyLabel: "Condo #502",
    status: "Overdue",
    amountCents: 12000,
    dueDateISO: "2025-11-15",
    createdAtISO: "2025-11-10T14:15:00Z",
  },
];

/**
 * Utility: simple pagination helper
 */

function paginate<T>(
  items: T[],
  pageParam: unknown,
  pageSizeParam: unknown
): { data: T[]; pagination: { page: number; pageSize: number; total: number } } {
  const page =
    typeof pageParam === "string" && Number(pageParam) > 0
      ? Number(pageParam)
      : 1;
  const pageSize =
    typeof pageSizeParam === "string" && Number(pageSizeParam) > 0
      ? Number(pageSizeParam)
      : 20;

  const startIndex = (page - 1) * pageSize;
  const data = items.slice(startIndex, startIndex + pageSize);
  return {
    data,
    pagination: {
      page,
      pageSize,
      total: items.length,
    },
  };
}

/**
 * Leads endpoints (OWNER) – still using mocks for now
 */

app.get("/api/leads", (req: Request, res: Response) => {
  const { status, search, page, pageSize } = req.query;

  let filtered = [...MOCK_LEADS];

  if (typeof status === "string" && status.length > 0) {
    filtered = filtered.filter((lead) => lead.leadStatus === status);
  }

  if (typeof search === "string" && search.trim().length > 0) {
    const q = search.trim().toLowerCase();
    filtered = filtered.filter((lead) => {
      const nameMatch = lead.fullName.toLowerCase().includes(q);
      const phoneMatch = lead.primaryPhone.toLowerCase().includes(q);
      const emailMatch = (lead.email ?? "").toLowerCase().includes(q);
      return nameMatch || phoneMatch || emailMatch;
    });
  }

  const result = paginate(filtered, page, pageSize);
  res.json({ ...result, items: result.data });
});

app.get("/api/leads/:leadId", (req: Request, res: Response) => {
  const id = Number(req.params.leadId);
  const lead = MOCK_LEADS.find((l) => l.id === id);
  if (!lead) {
    res.status(404).json({ error: "Lead not found" });
    return;
  }

  res.json({
    ...lead,
    notes: null,
  });
});

/**
 * Clients endpoints (OWNER) – still using mocks for now
 */

app.get("/api/clients", (req: Request, res: Response) => {
  const { search, page, pageSize } = req.query;

  let filtered = [...MOCK_CLIENTS];

  if (typeof search === "string" && search.trim().length > 0) {
    const q = search.trim().toLowerCase();
    filtered = filtered.filter((client) => {
      const nameMatch = client.fullName.toLowerCase().includes(q);
      const phoneMatch = client.primaryPhone.toLowerCase().includes(q);
      const emailMatch = (client.email ?? "").toLowerCase().includes(q);
      const cityMatch = (client.city ?? "").toLowerCase().includes(q);
      return nameMatch || phoneMatch || emailMatch || cityMatch;
    });
  }

  const result = paginate(filtered, page, pageSize);
  res.json({ ...result, items: result.data });
});

app.get("/api/clients/:clientId", (req: Request, res: Response) => {
  const id = Number(req.params.clientId);
  const client = MOCK_CLIENTS.find((c) => c.id === id);
  if (!client) {
    res.status(404).json({ error: "Client not found" });
    return;
  }

  res.json({
    ...client,
    billingNotes: null,
  });
});

/**
 * Jobs endpoints (OWNER + CLEANER)
 */

// Owner generic list (calendar / schedule view)
app.get("/api/jobs", (req: Request, res: Response) => {
  const { from, to, teamId, status } = req.query;

  let filtered = [...MOCK_JOBS_SCHEDULE];

  if (typeof from === "string" && from.length > 0) {
    filtered = filtered.filter((job) => job.scheduledDate >= from);
  }

  if (typeof to === "string" && to.length > 0) {
    filtered = filtered.filter((job) => job.scheduledDate <= to);
  }

  if (typeof teamId === "string" && teamId.length > 0) {
    const teamIdNum = Number(teamId);
    filtered = filtered.filter((job) => job.teamId === teamIdNum);
  }

  if (typeof status === "string" && status.length > 0) {
    filtered = filtered.filter((job) => job.jobStatus === status);
  }

  res.json({
    jobs: filtered,
  });
});

// Optimized daily route for the cleaner/owner view
app.get("/api/schedule/optimized", (req: Request, res: Response) => {
  try {
    const { date } = req.query;
    const targetDate =
      typeof date === "string" && date.trim().length > 0
        ? date.trim()
        : MOCK_TODAY_RESPONSE.date;

    // For now we consider MOCK_TODAY_RESPONSE as "today".
    // Later this can be replaced by a real DB query filtered by targetDate.
    const base = MOCK_TODAY_RESPONSE;

    if (!base.jobs || base.jobs.length === 0) {
      res.json({
        date: targetDate,
        totalJobs: 0,
        jobs: [],
      });
      return;
    }

    const blockToTime = (block: number): string => {
      if (block === 1) return "08:00";
      if (block === 2) return "11:00";
      if (block === 3) return "14:00";
      return "15:00";
    };

    const jobsForRouting = base.jobs.map((job) => ({
      // Required for routing service
      id: job.id,
      city: job.city ?? "Unknown",
      startTime: blockToTime(job.scheduleBlock),
      // Preserve all the fields the frontend expects
      clientName: job.clientName,
      propertyLabel: job.propertyLabel,
      shortAddress: job.shortAddress,
      state: job.state,
      scheduledDate: job.scheduledDate,
      scheduleBlock: job.scheduleBlock,
      blockLabel: job.blockLabel,
      jobStatus: job.jobStatus,
      serviceTypeLabel: job.serviceTypeLabel,
      hasPets: job.hasPets,
    }));

    const optimized = optimizeDailyRoute(jobsForRouting);

    res.json({
      date: targetDate,
      totalJobs: optimized.length,
      jobs: optimized,
    });
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error(
      "[/api/schedule/optimized] Failed to optimize schedule",
      error
    );
    res.status(500).json({ error: "Failed to optimize schedule" });
  }
});

// Cleaner today view (TEAM_MEMBER)
app.get("/api/jobs/today", (req: Request, res: Response) => {
  res.json(MOCK_TODAY_RESPONSE);
});

// Job detail (shared between owner and cleaner views)
app.get("/api/jobs/:jobId", (req: Request, res: Response) => {
  const id = Number(req.params.jobId);

  const baseJob = MOCK_JOBS_SCHEDULE.find((job) => job.id === id);
  if (!baseJob) {
    // Fallback – could be improved later
    res.json({
      ...MOCK_TODAY_RESPONSE.jobs[0],
      notes: [],
      photos: [],
    });
    return;
  }

  const detail = {
    ...MOCK_TODAY_RESPONSE.jobs[0],
    id: baseJob.id,
    clientName: baseJob.client.fullName,
    propertyLabel: baseJob.property.label,
    city: baseJob.property.city,
    state: baseJob.property.state,
    scheduledDate: baseJob.scheduledDate,
  };

  res.json(detail);
});

/**
 * Cleaner history endpoint
 */

app.get("/api/cleaners/me/history", (req: Request, res: Response) => {
  res.json(MOCK_HISTORY);
});

/**
 * Invoices endpoints (OWNER)
 */

app.get("/api/invoices", (req: Request, res: Response) => {
  const { status, search, page, pageSize } = req.query;

  let filtered = [...MOCK_INVOICES];

  if (typeof status === "string" && status.length > 0) {
    filtered = filtered.filter((inv) => inv.status === status);
  }

  if (typeof search === "string" && search.trim().length > 0) {
    const q = search.trim().toLowerCase();
    filtered = filtered.filter((inv) => {
      const clientMatch = inv.clientName.toLowerCase().includes(q);
      const propertyMatch = inv.propertyLabel.toLowerCase().includes(q);
      return clientMatch || propertyMatch;
    });
  }

  const result = paginate(filtered, page, pageSize);

  res.json({
    ...result,
    items: result.data,
  });
});

app.get("/api/invoices/:invoiceId", (req: Request, res: Response) => {
  const id = Number(req.params.invoiceId);
  const invoice = MOCK_INVOICES.find((inv) => inv.id === id);
  if (!invoice) {
    res.status(404).json({ error: "Invoice not found" });
    return;
  }

  res.json({
    ...invoice,
    lineItems: [
      {
        id: 1,
        description: "Standard clean – Airbnb #1",
        quantity: 1,
        unitAmountCents: invoice.amountCents,
      },
    ],
    notes: null,
  });
});

/**
 * Basic DB connectivity check to keep us honest.
 * This does not power the mocks above yet.
 */
app.get("/api/db/health", async (req: Request, res: Response) => {
  try {
    const result = await query<{ now: string }>("SELECT NOW() as now");
    res.json({
      dbConnected: true,
      now: result.rows[0].now,
    });
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error("[/api/db/health] DB check failed:", error);
    res.status(500).json({
      dbConnected: false,
      error: "DB query failed. App will continue to use mock data.",
    });
  }
});

// TODO: real database integration using pg will replace these mocks later.

const PORT = process.env.PORT || 4000;

app.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`Cleanify backend running on http://localhost:${PORT}`);
});
