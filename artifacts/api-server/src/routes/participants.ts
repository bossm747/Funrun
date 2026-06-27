import { Router } from "express";
import { db, participantsTable, paymentsTable, raffleEntriesTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { CreateParticipantBody, UpdateParticipantBody, AssignBibBody, RejectParticipantBody, ResubmitPaymentBody, TransferCategoryBody } from "@workspace/api-zod";

export const participantsRouter = Router();

function generateRegistrationNumber(id: number): string {
  return `BHFC-${String(id).padStart(4, "0")}`;
}

function generateQrCode(registrationNumber: string): string {
  return `QR-${registrationNumber}-${Date.now()}`;
}

// GET /participants
participantsRouter.get("/", async (req, res) => {
  try {
    let participants = await db.select().from(participantsTable);
    const q = req.query as Record<string, string>;

    if (q.search) {
      const s = q.search.toLowerCase();
      participants = participants.filter(
        (p) =>
          p.fullName.toLowerCase().includes(s) ||
          p.email.toLowerCase().includes(s) ||
          (p.registrationNumber?.toLowerCase().includes(s) ?? false) ||
          (p.bibNumber?.toLowerCase().includes(s) ?? false) ||
          p.mobile.includes(s)
      );
    }
    if (q.category) participants = participants.filter((p) => p.category === q.category);
    if (q.status) participants = participants.filter((p) => p.status === q.status);
    if (q.paymentStatus) participants = participants.filter((p) => p.paymentStatus === q.paymentStatus);

    res.json(participants);
  } catch {
    res.status(500).json({ error: "Failed to list participants" });
  }
});

// POST /participants
participantsRouter.post("/", async (req, res) => {
  try {
    const parsed = CreateParticipantBody.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Invalid data", details: parsed.error });

    const data = parsed.data;
    const [participant] = await db
      .insert(participantsTable)
      .values({
        fullName: data.fullName,
        email: data.email,
        mobile: data.mobile,
        gender: data.gender,
        birthday: data.birthday,
        address: data.address,
        category: data.category,
        shirtSize: data.shirtSize,
        emergencyName: data.emergencyName,
        emergencyRelationship: data.emergencyRelationship,
        emergencyNumber: data.emergencyNumber,
        paymentMethod: data.paymentMethod,
        waiverSigned: data.waiverSigned,
        receiptUrl: data.receiptUrl ?? null,
        status: "pending",
        paymentStatus: "pending",
      })
      .returning();

    const registrationNumber = generateRegistrationNumber(participant.id);
    const qrCode = generateQrCode(registrationNumber);

    const [updated] = await db
      .update(participantsTable)
      .set({ registrationNumber, qrCode, updatedAt: new Date() })
      .where(eq(participantsTable.id, participant.id))
      .returning();

    const categoryFees: Record<string, number> = { "3KM": 500, "5KM": 700, "10KM": 900, VIP: 1500 };
    await db.insert(paymentsTable).values({
      participantId: participant.id,
      amount: String(categoryFees[data.category] ?? 500),
      method: data.paymentMethod,
      receiptUrl: data.receiptUrl ?? null,
      status: "pending",
    });

    await db.insert(raffleEntriesTable).values({
      participantId: participant.id,
      raffleNumber: `R-${String(participant.id).padStart(5, "0")}`,
    });

    res.status(201).json(updated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to create participant" });
  }
});

// GET /participants/:id
participantsRouter.get("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [participant] = await db.select().from(participantsTable).where(eq(participantsTable.id, id));
    if (!participant) return res.status(404).json({ error: "Participant not found" });
    res.json(participant);
  } catch {
    res.status(500).json({ error: "Failed to get participant" });
  }
});

// PATCH /participants/:id
participantsRouter.patch("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const parsed = UpdateParticipantBody.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Invalid data" });

    const [participant] = await db
      .update(participantsTable)
      .set({ ...parsed.data, updatedAt: new Date() })
      .where(eq(participantsTable.id, id))
      .returning();

    if (!participant) return res.status(404).json({ error: "Participant not found" });
    res.json(participant);
  } catch {
    res.status(500).json({ error: "Failed to update participant" });
  }
});

// DELETE /participants/:id
participantsRouter.delete("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await db.delete(participantsTable).where(eq(participantsTable.id, id));
    res.json({ success: true });
  } catch {
    res.status(500).json({ error: "Failed to delete participant" });
  }
});

// POST /participants/:id/approve
participantsRouter.post("/:id/approve", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await db.update(paymentsTable).set({ status: "approved", verifiedAt: new Date() }).where(eq(paymentsTable.participantId, id));
    const [updated] = await db
      .update(participantsTable)
      .set({ status: "approved", paymentStatus: "approved", rejectionReason: null, updatedAt: new Date() })
      .where(eq(participantsTable.id, id))
      .returning();
    if (!updated) return res.status(404).json({ error: "Participant not found" });
    res.json(updated);
  } catch {
    res.status(500).json({ error: "Failed to approve participant" });
  }
});

// POST /participants/:id/reject
participantsRouter.post("/:id/reject", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const parsed = RejectParticipantBody.safeParse(req.body ?? {});
    const reason = parsed.success ? (parsed.data.reason ?? null) : null;

    const [updated] = await db
      .update(participantsTable)
      .set({ status: "rejected", paymentStatus: "rejected", rejectionReason: reason, updatedAt: new Date() })
      .where(eq(participantsTable.id, id))
      .returning();
    if (!updated) return res.status(404).json({ error: "Participant not found" });

    await db.update(paymentsTable).set({ status: "rejected" }).where(eq(paymentsTable.participantId, id));
    res.json(updated);
  } catch {
    res.status(500).json({ error: "Failed to reject participant" });
  }
});

// POST /participants/:id/resubmit
participantsRouter.post("/:id/resubmit", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const parsed = ResubmitPaymentBody.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Invalid data" });

    const [updated] = await db
      .update(participantsTable)
      .set({ status: "pending", paymentStatus: "pending", rejectionReason: null, receiptUrl: parsed.data.receiptUrl, updatedAt: new Date() })
      .where(eq(participantsTable.id, id))
      .returning();
    if (!updated) return res.status(404).json({ error: "Participant not found" });

    await db.update(paymentsTable).set({ status: "pending", receiptUrl: parsed.data.receiptUrl }).where(eq(paymentsTable.participantId, id));
    res.json(updated);
  } catch {
    res.status(500).json({ error: "Failed to resubmit" });
  }
});

// POST /participants/:id/transfer-category
participantsRouter.post("/:id/transfer-category", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const parsed = TransferCategoryBody.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Invalid data" });

    const categoryFees: Record<string, number> = { "3KM": 500, "5KM": 700, "10KM": 900, VIP: 1500 };
    const newFee = categoryFees[parsed.data.category] ?? 500;

    const [updated] = await db
      .update(participantsTable)
      .set({ category: parsed.data.category, updatedAt: new Date() })
      .where(eq(participantsTable.id, id))
      .returning();
    if (!updated) return res.status(404).json({ error: "Participant not found" });

    await db.update(paymentsTable).set({ amount: String(newFee) }).where(eq(paymentsTable.participantId, id));
    res.json(updated);
  } catch {
    res.status(500).json({ error: "Failed to transfer category" });
  }
});

// POST /participants/:id/assign-bib
participantsRouter.post("/:id/assign-bib", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const parsed = AssignBibBody.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Invalid data" });

    const [updated] = await db
      .update(participantsTable)
      .set({ bibNumber: parsed.data.bibNumber, updatedAt: new Date() })
      .where(eq(participantsTable.id, id))
      .returning();
    if (!updated) return res.status(404).json({ error: "Participant not found" });
    res.json(updated);
  } catch {
    res.status(500).json({ error: "Failed to assign bib" });
  }
});
