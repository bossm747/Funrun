import { Router } from "express";
import { db, certificatesTable, participantsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

export const certificatesRouter = Router();

certificatesRouter.get("/", async (req, res) => {
  try {
    const certs = await db.select().from(certificatesTable).orderBy(certificatesTable.generatedAt);
    const participants = await db.select().from(participantsTable);
    const participantMap = new Map(participants.map((p) => [p.id, p]));

    const enriched = certs.map((c) => {
      const p = participantMap.get(c.participantId);
      return {
        ...c,
        participantName: p?.fullName ?? "Unknown",
        category: p?.category ?? "Unknown",
      };
    });

    res.json(enriched);
  } catch (err) {
    res.status(500).json({ error: "Failed to list certificates" });
  }
});

certificatesRouter.post("/generate/:participantId", async (req, res) => {
  try {
    const participantId = parseInt(req.params.participantId);
    const [participant] = await db
      .select()
      .from(participantsTable)
      .where(eq(participantsTable.id, participantId));

    if (!participant) {
      return res.status(404).json({ error: "Participant not found" });
    }

    // Check if already generated
    const existing = await db
      .select()
      .from(certificatesTable)
      .where(eq(certificatesTable.participantId, participantId));

    if (existing.length > 0) {
      return res.json({
        ...existing[0],
        participantName: participant.fullName,
        category: participant.category,
      });
    }

    const downloadUrl = `/api/certificates/download/${participantId}`;

    const [cert] = await db
      .insert(certificatesTable)
      .values({
        participantId,
        finishTime: null,
        downloadUrl,
      })
      .returning();

    res.json({
      ...cert,
      participantName: participant.fullName,
      category: participant.category,
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to generate certificate" });
  }
});
