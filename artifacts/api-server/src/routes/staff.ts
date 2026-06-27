import { Router } from "express";
import { db, participantsTable, incidentsTable } from "@workspace/db";

export const staffRouter = Router();

staffRouter.get("/overview", async (req, res) => {
  try {
    const participants = await db.select().from(participantsTable);

    const checkedIn = participants.filter((p) => p.checkedIn);
    const pendingCheckins = participants.filter((p) => p.status === "approved" && !p.checkedIn);
    const pendingPayments = participants.filter((p) => p.paymentStatus === "pending");

    const categories = ["3KM", "5KM", "10KM", "VIP"];
    const categoryBreakdown = categories.map((cat) => {
      const inCategory = participants.filter((p) => p.category === cat);
      return {
        category: cat,
        total: inCategory.length,
        checkedIn: inCategory.filter((p) => p.checkedIn).length,
      };
    });

    res.json({
      totalToday: participants.length,
      pendingCheckins: pendingCheckins.length,
      checkedIn: checkedIn.length,
      walkInCount: 0,
      pendingPayments: pendingPayments.length,
      categoryBreakdown,
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to get staff overview" });
  }
});
