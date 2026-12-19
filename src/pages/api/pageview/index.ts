import type { NextApiRequest, NextApiResponse } from "next";
import prisma from "../../../../lib/prisma";
import { databasePageViewsEnabled, normalizePublicPagePath } from "../../../lib/pageView";
import { setPrivateNoStore } from "../../../lib/publicCache";

/** Tracks accepted public routes. A server-only flag can stop DB writes in an incident. */
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  setPrivateNoStore(res);
  if (req.method !== "POST") {
    res.setHeader("Allow", ["POST"]);
    return res.status(405).json({ error: "Method not allowed" });
  }

  // Default is enabled to preserve the dashboard and its existing history.
  if (!databasePageViewsEnabled(process.env.PAGEVIEW_DB_ENABLED)) {
    return res.status(200).json({ ok: true, tracked: false });
  }

  const path = normalizePublicPagePath(req.body?.path);
  if (!path) return res.status(400).json({ error: "Invalid public path" });

  try {
    await prisma.pageView.create({ data: { path } });
    return res.status(201).json({ ok: true });
  } catch (e) {
    console.error("[pageview] Erro ao registrar:", e);
    return res.status(500).json({ error: "Erro ao registrar acesso" });
  }
}
