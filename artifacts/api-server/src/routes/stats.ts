import { Router } from "express";
import { db, participantsTable, paymentsTable } from "@workspace/db";
import { sql } from "drizzle-orm";

export const statsRouter = Router();

const TOTAL_SLOTS = 500;

// GET /stats/overview
statsRouter.get("/overview", async (req, res) => {
  try {
    const participants = await db.select().from(participantsTable);
    const payments = await db.select().from(paymentsTable);

    const approved = participants.filter((p) => p.status === "approved");
    const checkedIn = participants.filter((p) => p.checkedIn);
    const pendingPayments = participants.filter((p) => p.paymentStatus === "pending");

    const totalRevenue = payments
      .filter((p) => p.status === "approved")
      .reduce((sum, p) => sum + Number(p.amount), 0);

    res.json({
      totalParticipants: participants.length,
      totalRevenue,
      availableSlots: Math.max(0, TOTAL_SLOTS - participants.length),
      totalSlots: TOTAL_SLOTS,
      pendingPayments: pendingPayments.length,
      approvedParticipants: approved.length,
      checkedIn: checkedIn.length,
      category3km: participants.filter((p) => p.category === "3KM").length,
      category5km: participants.filter((p) => p.category === "5KM").length,
      category10km: participants.filter((p) => p.category === "10KM").length,
      categoryVip: participants.filter((p) => p.category === "VIP").length,
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to get stats" });
  }
});

// GET /stats/registrations-by-day
statsRouter.get("/registrations-by-day", async (req, res) => {
  try {
    const participants = await db.select().from(participantsTable);

    const countByDay: Record<string, number> = {};
    participants.forEach((p) => {
      const date = p.createdAt.toISOString().split("T")[0];
      countByDay[date] = (countByDay[date] ?? 0) + 1;
    });

    const result = Object.entries(countByDay)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, count]) => ({ date, count }));

    res.json(result);
  } catch (err) {
    res.status(500).json({ error: "Failed to get registrations by day" });
  }
});

// GET /stats/category-distribution
statsRouter.get("/category-distribution", async (req, res) => {
  try {
    const participants = await db.select().from(participantsTable);
    const fees: Record<string, number> = { "3KM": 500, "5KM": 700, "10KM": 900, VIP: 1500 };

    const categories = ["3KM", "5KM", "10KM", "VIP"];
    const result = categories.map((category) => ({
      category,
      count: participants.filter((p) => p.category === category).length,
      fee: fees[category] ?? 0,
    }));

    res.json(result);
  } catch (err) {
    res.status(500).json({ error: "Failed to get category distribution" });
  }
});

// GET /stats/payment-summary
statsRouter.get("/payment-summary", async (req, res) => {
  try {
    const payments = await db.select().from(paymentsTable);

    const totalRevenue = payments
      .filter((p) => p.status === "approved")
      .reduce((sum, p) => sum + Number(p.amount), 0);

    const methodMap: Record<string, { count: number; amount: number }> = {};
    payments.forEach((p) => {
      if (!methodMap[p.method]) methodMap[p.method] = { count: 0, amount: 0 };
      methodMap[p.method].count++;
      if (p.status === "approved") methodMap[p.method].amount += Number(p.amount);
    });

    res.json({
      totalRevenue,
      pendingCount: payments.filter((p) => p.status === "pending").length,
      approvedCount: payments.filter((p) => p.status === "approved").length,
      rejectedCount: payments.filter((p) => p.status === "rejected").length,
      byMethod: Object.entries(methodMap).map(([method, data]) => ({
        method,
        count: data.count,
        amount: data.amount,
      })),
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to get payment summary" });
  }
});

// GET /stats/shirt-sizes
statsRouter.get("/shirt-sizes", async (req, res) => {
  try {
    const participants = await db.select().from(participantsTable);

    const sizes = ["XS", "S", "M", "L", "XL", "XXL"];
    const result = sizes.map((size) => ({
      size,
      count: participants.filter((p) => p.shirtSize === size).length,
    }));

    res.json(result);
  } catch (err) {
    res.status(500).json({ error: "Failed to get shirt size breakdown" });
  }
});
