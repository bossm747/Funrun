import { Router } from "express";
import { db, participantsTable, paymentsTable } from "@workspace/db";
import { eq, ilike, or, and } from "drizzle-orm";
import { CreateParticipantBody, UpdateParticipantBody, AssignBibBody, ListParticipantsQueryParams } from "@workspace/api-zod";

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
    const query = req.query as Record<string, string>;
    let participants = await db.select().from(participantsTable);

    if (query.search) {
      const search = query.search.toLowerCase();
      participants = participants.filter(
        (p) =>
          p.fullName.toLowerCase().includes(search) ||
          p.email.toLowerCase().includes(search) ||
          (p.registrationNumber?.toLowerCase().includes(search) ?? false) ||
          (p.bibNumber?.toLowerCase().includes(search) ?? false)
      );
    }

    if (query.category) {
      participants = participants.filter((p) => p.category === query.category);
    }

    if (query.status) {
      participants = participants.filter((p) => p.status === query.status);
    }

    if (query.paymentStatus) {
      participants = participants.filter((p) => p.paymentStatus === query.paymentStatus);
    }

    res.json(participants);
  } catch (err) {
    res.status(500).json({ error: "Failed to list participants" });
  }
});

// POST /participants
participantsRouter.post("/", async (req, res) => {
  try {
    const parsed = CreateParticipantBody.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Invalid data", details: parsed.error });
    }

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

    // Generate registration number and QR code
    const registrationNumber = generateRegistrationNumber(participant.id);
    const qrCode = generateQrCode(registrationNumber);

    const [updated] = await db
      .update(participantsTable)
      .set({ registrationNumber, qrCode, updatedAt: new Date() })
      .where(eq(participantsTable.id, participant.id))
      .returning();

    // Create a payment record
    const categoryFees: Record<string, number> = {
      "3KM": 500,
      "5KM": 700,
      "10KM": 900,
      VIP: 1500,
    };
    await db.insert(paymentsTable).values({
      participantId: participant.id,
      amount: String(categoryFees[data.category] ?? 500),
      method: data.paymentMethod,
      receiptUrl: data.receiptUrl ?? null,
      status: "pending",
    });

    // Also create a raffle entry
    const { raffleEntriesTable } = await import("@workspace/db");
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
    const [participant] = await db
      .select()
      .from(participantsTable)
      .where(eq(participantsTable.id, id));

    if (!participant) {
      return res.status(404).json({ error: "Participant not found" });
    }

    res.json(participant);
  } catch (err) {
    res.status(500).json({ error: "Failed to get participant" });
  }
});

// PATCH /participants/:id
participantsRouter.patch("/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const parsed = UpdateParticipantBody.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Invalid data" });
    }

    const [participant] = await db
      .update(participantsTable)
      .set({ ...parsed.data, updatedAt: new Date() })
      .where(eq(participantsTable.id, id))
      .returning();

    if (!participant) {
      return res.status(404).json({ error: "Participant not found" });
    }

    res.json(participant);
  } catch (err) {
    res.status(500).json({ error: "Failed to update participant" });
  }
});

// POST /participants/:id/approve
participantsRouter.post("/:id/approve", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [participant] = await db
      .update(participantsTable)
      .set({ status: "approved", updatedAt: new Date() })
      .where(eq(participantsTable.id, id))
      .returning();

    if (!participant) {
      return res.status(404).json({ error: "Participant not found" });
    }

    // Also approve their payment
    await db
      .update(paymentsTable)
      .set({ status: "approved", verifiedAt: new Date() })
      .where(eq(paymentsTable.participantId, id));

    const [updated] = await db
      .update(participantsTable)
      .set({ paymentStatus: "approved", updatedAt: new Date() })
      .where(eq(participantsTable.id, id))
      .returning();

    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: "Failed to approve participant" });
  }
});

// POST /participants/:id/reject
participantsRouter.post("/:id/reject", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [participant] = await db
      .update(participantsTable)
      .set({ status: "rejected", paymentStatus: "rejected", updatedAt: new Date() })
      .where(eq(participantsTable.id, id))
      .returning();

    if (!participant) {
      return res.status(404).json({ error: "Participant not found" });
    }

    res.json(participant);
  } catch (err) {
    res.status(500).json({ error: "Failed to reject participant" });
  }
});

// POST /participants/:id/assign-bib
participantsRouter.post("/:id/assign-bib", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const parsed = AssignBibBody.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Invalid data" });
    }

    const [participant] = await db
      .update(participantsTable)
      .set({ bibNumber: parsed.data.bibNumber, updatedAt: new Date() })
      .where(eq(participantsTable.id, id))
      .returning();

    if (!participant) {
      return res.status(404).json({ error: "Participant not found" });
    }

    res.json(participant);
  } catch (err) {
    res.status(500).json({ error: "Failed to assign bib" });
  }
});
