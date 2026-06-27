import { Router } from "express";
import { db, incidentsTable, participantsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { CreateIncidentBody } from "@workspace/api-zod";

export const incidentsRouter = Router();

incidentsRouter.get("/", async (req, res) => {
  try {
    const incidents = await db.select().from(incidentsTable).orderBy(incidentsTable.createdAt);
    const participants = await db.select().from(participantsTable);
    const participantMap = new Map(participants.map((p) => [p.id, p.fullName]));

    const enriched = incidents.map((i) => ({
      ...i,
      participantName: i.participantId ? (participantMap.get(i.participantId) ?? null) : null,
    }));

    res.json(enriched);
  } catch (err) {
    res.status(500).json({ error: "Failed to list incidents" });
  }
});

incidentsRouter.post("/", async (req, res) => {
  try {
    const parsed = CreateIncidentBody.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Invalid data" });
    }

    const [incident] = await db
      .insert(incidentsTable)
      .values({
        participantId: parsed.data.participantId ?? null,
        type: parsed.data.type,
        description: parsed.data.description,
      })
      .returning();

    const participants = await db.select().from(participantsTable);
    const participantMap = new Map(participants.map((p) => [p.id, p.fullName]));

    res.status(201).json({
      ...incident,
      participantName: incident.participantId ? (participantMap.get(incident.participantId) ?? null) : null,
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to create incident" });
  }
});
