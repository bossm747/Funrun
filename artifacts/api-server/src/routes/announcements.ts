import { Router } from "express";
import { db, announcementsTable } from "@workspace/db";
import { CreateAnnouncementBody } from "@workspace/api-zod";

export const announcementsRouter = Router();

announcementsRouter.get("/", async (req, res) => {
  try {
    const announcements = await db
      .select()
      .from(announcementsTable)
      .orderBy(announcementsTable.createdAt);
    res.json(announcements);
  } catch (err) {
    res.status(500).json({ error: "Failed to list announcements" });
  }
});

announcementsRouter.post("/", async (req, res) => {
  try {
    const parsed = CreateAnnouncementBody.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Invalid data" });
    }
    const [announcement] = await db
      .insert(announcementsTable)
      .values({
        title: parsed.data.title,
        body: parsed.data.body,
        priority: parsed.data.priority ?? "normal",
      })
      .returning();
    res.status(201).json(announcement);
  } catch (err) {
    res.status(500).json({ error: "Failed to create announcement" });
  }
});
