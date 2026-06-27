import { Router } from "express";
import { db, sponsorsTable } from "@workspace/db";
import { CreateSponsorBody } from "@workspace/api-zod";

export const sponsorsRouter = Router();

sponsorsRouter.get("/", async (req, res) => {
  try {
    const sponsors = await db.select().from(sponsorsTable).orderBy(sponsorsTable.createdAt);
    res.json(sponsors);
  } catch (err) {
    res.status(500).json({ error: "Failed to list sponsors" });
  }
});

sponsorsRouter.post("/", async (req, res) => {
  try {
    const parsed = CreateSponsorBody.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Invalid data" });
    }
    const [sponsor] = await db
      .insert(sponsorsTable)
      .values({
        name: parsed.data.name,
        logoUrl: parsed.data.logoUrl ?? null,
        website: parsed.data.website ?? null,
        tier: parsed.data.tier,
      })
      .returning();
    res.status(201).json(sponsor);
  } catch (err) {
    res.status(500).json({ error: "Failed to create sponsor" });
  }
});
