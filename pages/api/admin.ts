import type { NextApiRequest, NextApiResponse } from "next";
import { randomUUID, timingSafeEqual, createHash } from "node:crypto";
import { schema } from "../../model";
import { save, photo, demo } from "../../db";
import sharp from "sharp";
export const config = { api: { bodyParser: { sizeLimit: "4mb" } } };
const hash = (s: string) => createHash("sha256").update(s).digest();
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  const key = process.env.STORE_ADMIN_KEY;
  if (
    req.method !== "POST" ||
    !key ||
    key.length < 32 ||
    !timingSafeEqual(
      hash("Bearer " + key),
      hash(req.headers.authorization || ""),
    )
  )
    return res.status(403).end();
  if (demo && process.env.VERCEL) return res.status(503).end();
  const { action, row, image } = req.body || {};
  try {
    if (action === "login")
      return res.json({
        ok: true,
        emulator: Boolean(process.env.FIRESTORE_EMULATOR_HOST),
      });
    if (action === "upload") {
      const id = randomUUID();
      const raw = Buffer.from(image, "base64");
      const input = sharp(raw, { limitInputPixels: 50000000 });
      if (
        !["jpeg", "png", "webp"].includes((await input.metadata()).format || "")
      )
        return res.status(422).end();
      const bytes = await input
        .rotate()
        .resize({
          width: 1500,
          height: 1500,
          fit: "inside",
          withoutEnlargement: true,
        })
        .webp({ quality: 80 })
        .toBuffer();
      if (bytes.length > 900000) return res.status(413).end();
      await photo(id, bytes);
      return res.json({ image: "/api/images/" + id });
    }
    const result = schema.safeParse(row);
    if (!result.success || !["save", "delete"].includes(action))
      return res.status(400).end();
    await save(result.data, action === "delete");
    return res.json({ ok: true });
  } catch {
    return res.status(500).end();
  }
}
