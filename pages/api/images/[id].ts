import type { NextApiRequest, NextApiResponse } from "next";
import { photo } from "../../../db";
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  const id = String(req.query.id);
  if (!/^[a-f0-9-]{36}$/.test(id)) return res.status(404).end();
  const bytes = await photo(id);
  if (!bytes) return res.status(404).end();
  res.setHeader("Cache-Control", "public,max-age=31536000,immutable");
  res.setHeader("Content-Type", "image/webp");
  res.send(bytes);
}
