import { Router } from "express";
import { db, checkinsTable, participantsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { CreateCheckinBody } from "@workspace/api-zod";

export const checkinsRouter = Router();

// GET /checkins
checkinsRouter.get("/", async (req, res) => {
  try {
    const checkins = await db.select().from(checkinsTable).orderBy(checkinsTable.checkedInAt);
    const participants = await db.select().from(participantsTable);
    const participantMap = new Map(participants.map((p) => [p.id, p]));

    const enriched = checkins.map((c) => {
      const participant = participantMap.get(c.participantId);
      return {
        ...c,
        participantName: participant?.fullName ?? "Unknown",
        bibNumber: participant?.bibNumber ?? null,
        category: participant?.category ?? "Unknown",
      };
    });

    res.json(enriched);
  } catch (err) {
    res.status(500).json({ error: "Failed to list check-ins" });
  }
});

// POST /checkins
checkinsRouter.post("/", async (req, res) => {
  try {
    const parsed = CreateCheckinBody.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Invalid data" });
    }

    const data = parsed.data;
    let participant = null;

    if (data.participantId) {
      const [found] = await db
        .select()
        .from(participantsTable)
        .where(eq(participantsTable.id, data.participantId));
      participant = found;
    } else if (data.bibNumber) {
      const all = await db.select().from(participantsTable);
      participant = all.find((p) => p.bibNumber === data.bibNumber) ?? null;
    } else if (data.qrCode) {
      const all = await db.select().from(participantsTable);
      participant = all.find((p) => p.qrCode === data.qrCode) ?? null;
    }

    if (!participant) {
      return res.json({
        success: false,
        message: "Participant not found",
        participant: null,
        alreadyCheckedIn: false,
      });
    }

    if (participant.checkedIn) {
      return res.json({
        success: false,
        message: "Participant already checked in",
        participant,
        alreadyCheckedIn: true,
      });
    }

    // Mark as checked in
    const [updated] = await db
      .update(participantsTable)
      .set({ checkedIn: true, checkedInAt: new Date(), updatedAt: new Date() })
      .where(eq(participantsTable.id, participant.id))
      .returning();

    await db.insert(checkinsTable).values({
      participantId: participant.id,
      method: data.qrCode ? "qr" : "manual",
    });

    res.json({
      success: true,
      message: "Check-in successful",
      participant: updated,
      alreadyCheckedIn: false,
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to check in" });
  }
});
