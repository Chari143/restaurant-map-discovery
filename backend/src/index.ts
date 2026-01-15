import "dotenv/config";
import cors from "cors";
import express, { type Request, type Response } from "express";
import helmet from "helmet";
import prisma from "./db.js";

import { demoRestaurants } from "./demoData.js";


const app = express();
app.use(helmet());
app.use(cors());
app.use(express.json({ limit: "1mb" }));

app.get("/health", (_req: Request, res: Response) => res.json({ ok: true }));

app.get("/restaurants", async (req: Request, res: Response) => {
  const q = req.query.q as string | undefined;
  const minRating = req.query.minRating as number | undefined;
  const price = req.query.price as number | undefined;
  const openNow = req.query.openNow as boolean | undefined;

    try {
      const where: Record<string, unknown> = {};
      if (q) where.name = { contains: q, mode: "insensitive" };
      if (minRating !== undefined) where.rating = { gte: minRating };
      if (price !== undefined) where.price = price;
      if (openNow !== undefined) where.openNow = openNow;

      const restaurants = await prisma.restaurant.findMany({
        where,
        take: 100,
        orderBy: [{ rating: "desc" }, { name: "asc" }]
      });

      return res.json({ source: "db", restaurants });
    } catch (error) {
      return res.status(500).json({ source: "db", error: error });
    }

  const qLower = q?.toLowerCase();
  const filtered = demoRestaurants.filter((r) => {
    if (qLower && !r.name.toLowerCase().includes(qLower)) return false;
    if (minRating !== undefined && (r.rating ?? 0) < minRating) return false;
    if (price !== undefined && (r.price ?? -1) !== price) return false;
    if (openNow !== undefined && (r.openNow ?? false) !== openNow) return false;
    return true;
  });

  return res.json({ source: "demo", restaurants: filtered });
});

app.post("/scrape", async (req: Request, res: Response) => {

  const lat = req.body?.lat as number | undefined;
  const lng = req.body?.lng as number | undefined;
  const radiusMeters = req.body?.radiusMeters as number | undefined;

  if (typeof lat !== "number" || typeof lng !== "number" || typeof radiusMeters !== "number") {
    return res.status(400).json({ error: "Invalid lat/lng/radiusMeters" });
  }

  if (radiusMeters < 50 || radiusMeters > 5000) {
    return res.status(400).json({ error: "radiusMeters must be between 50 and 5000" });
  }
  try {
    const existingArea = await prisma.scrapedArea.findFirst({
      where: { lat, lng, radiusMeters }
    });

    const area =
      existingArea ??
      (await prisma.scrapedArea.create({
        data: { lat, lng, radiusMeters }
      }));

    const job = await prisma.scrapeJob.create({
      data: {
        areaId: area.id
      }
    });

    return res.status(201).json({ area, job });
  } catch (error) {
    return res.status(500).json({ error: error });
  }
});

app.get("/scrape/jobs", async (_req: Request, res: Response) => {

  try {
    const jobs = await prisma.scrapeJob.findMany({
      take: 50,
      orderBy: [{ createdAt: "desc" }],
      include: { area: true }
    });

    return res.json({ jobs });
  } catch (error) {
    return res.status(500).json({ error: error });
  }
});

const port = Number(process.env.PORT ?? 4000);
app.listen(port, () => {
  console.log(`API listening on http://localhost:${port}`);
});
