import { Router } from "express";
import { db, paymentsTable, participantsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { CreatePaymentBody } from "@workspace/api-zod";

export const paymentsRouter = Router();

// GET /payments
paymentsRouter.get("/", async (req, res) => {
  try {
    const payments = await db.select().from(paymentsTable).orderBy(paymentsTable.createdAt);
    const participants = await db.select().from(participantsTable);
    const participantMap = new Map(participants.map((p) => [p.id, p.fullName]));

    const enriched = payments
      .filter((p) => {
        if (req.query.status) return p.status === req.query.status;
        return true;
      })
      .map((p) => ({
        ...p,
        amount: Number(p.amount),
        participantName: participantMap.get(p.participantId) ?? null,
      }));

    res.json(enriched);
  } catch (err) {
    res.status(500).json({ error: "Failed to list payments" });
  }
});

// POST /payments
paymentsRouter.post("/", async (req, res) => {
  try {
    const parsed = CreatePaymentBody.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Invalid data" });
    }

    const [payment] = await db
      .insert(paymentsTable)
      .values({
        participantId: parsed.data.participantId,
        amount: String(parsed.data.amount),
        method: parsed.data.method,
        receiptUrl: parsed.data.receiptUrl ?? null,
        notes: parsed.data.notes ?? null,
        status: "pending",
      })
      .returning();

    res.status(201).json({ ...payment, amount: Number(payment.amount) });
  } catch (err) {
    res.status(500).json({ error: "Failed to create payment" });
  }
});

// POST /payments/:id/verify
paymentsRouter.post("/:id/verify", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [payment] = await db
      .update(paymentsTable)
      .set({ status: "approved", verifiedAt: new Date() })
      .where(eq(paymentsTable.id, id))
      .returning();

    if (!payment) {
      return res.status(404).json({ error: "Payment not found" });
    }

    // Update participant payment status
    await db
      .update(participantsTable)
      .set({ paymentStatus: "approved", updatedAt: new Date() })
      .where(eq(participantsTable.id, payment.participantId));

    res.json({ ...payment, amount: Number(payment.amount) });
  } catch (err) {
    res.status(500).json({ error: "Failed to verify payment" });
  }
});

// POST /payments/:id/reject
paymentsRouter.post("/:id/reject", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [payment] = await db
      .update(paymentsTable)
      .set({ status: "rejected" })
      .where(eq(paymentsTable.id, id))
      .returning();

    if (!payment) {
      return res.status(404).json({ error: "Payment not found" });
    }

    await db
      .update(participantsTable)
      .set({ paymentStatus: "rejected", updatedAt: new Date() })
      .where(eq(participantsTable.id, payment.participantId));

    res.json({ ...payment, amount: Number(payment.amount) });
  } catch (err) {
    res.status(500).json({ error: "Failed to reject payment" });
  }
});
