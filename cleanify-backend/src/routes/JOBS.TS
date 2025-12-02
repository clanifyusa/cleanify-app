import { Router, Request, Response } from "express";

const router = Router();

// GET /today
router.get("/today", (req: Request, res: Response) => {
  res.json({
    date: "2025-11-21",
    totalJobs: 1,
    jobs: [
      {
        id: 1,
        clientName: "Maria Silva",
        propertyLabel: "Home",
        shortAddress: "123 Main St",
        city: "Orlando",
        state: "FL",
        scheduledDate: "2025-11-21",
        scheduleBlock: 2,
        blockLabel: "Block 2 – Midday",
        jobStatus: "Scheduled",
        serviceTypeLabel: "Standard",
        hasPets: false
      }
    ]
  });
});

// POST /:id/start
router.post("/:id/start", (req: Request, res: Response) => {
  const { id } = req.params;

  res.json({
    id: Number(id),
    jobStatus: "InProgress",
    startAt: new Date().toISOString(),
    completedAt: null
  });
});

// POST /:id/finish
router.post("/:id/finish", (req: Request, res: Response) => {
  const { id } = req.params;

  res.json({
    id: Number(id),
    jobStatus: "Completed",
    startAt: "2025-11-21T14:00:00.000Z", // mock
    completedAt: new Date().toISOString(),
    cleanerNotes: req.body?.cleanerNotes || "No notes"
  });
});

export default router;
