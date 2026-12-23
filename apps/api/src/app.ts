import express, { NextFunction, Request, Response } from "express";
import { timingSafeEqual } from "crypto";
import type { Customer, Emergency, Partner, ServiceRequest } from "@anvayaa/shared";
import { db } from "./db";

export const app = express();
app.get("/health", (_req, res) => { res.json({ ok: true }); });

// Every data route needs the key; with no API_KEY configured, all are refused.
app.use((req, res, next) => {
  const want = Buffer.from(process.env.API_KEY || ""), got = Buffer.from(req.header("x-api-key") || "");
  if (want.length && want.length === got.length && timingSafeEqual(want, got)) return next();
  res.status(401).json({ error: "Unauthorized" });
});

const wrap = (fn: (req: Request, res: Response) => Promise<unknown>) => (req: Request, res: Response, next: NextFunction) => { fn(req, res).catch(next); };

app.get("/customers/:id", wrap(async (req, res) => {
  const d = await db(), id = req.params.id;
  const customer = await d.collection<Customer>("customers").findOne({ _id: id });
  if (!customer) return res.status(404).json({ error: "Customer not found" });
  const [requests, emergencies] = await Promise.all([
    d.collection<ServiceRequest>("requests").find({ customerId: id }).limit(100).toArray(),
    d.collection<Emergency>("emergencies").find({ customerId: id }).limit(100).toArray(),
  ]);
  res.json({ customer, requests, emergencies });
}));

app.get("/partners/:id", wrap(async (req, res) => {
  // Commission terms are never returned.
  const partner = await (await db()).collection<Partner>("partners").findOne({ _id: req.params.id }, { projection: { commission: 0 } });
  if (!partner) return res.status(404).json({ error: "Partner not found" });
  res.json(partner);
}));

app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err);
  res.status(500).json({ error: "Server error" });
});
