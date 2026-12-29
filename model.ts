import { z } from "zod";
const label = z.string().trim().min(1).max(80);
const image = z
  .string()
  .max(1200)
  .regex(/^\/(?:[a-z]+\.jpg|api\/images\/[a-f0-9-]{36})$|^https:\/\/[^\s]+$/);
export const schema = z.object({
  id: z.string().regex(/^[a-z0-9][a-z0-9-]{0,69}$/),
  name: label,
  description: z.string().trim().min(1).max(500),
  items: z
    .array(
      z.object({ name: label, image, price: z.string().regex(/^\d{0,8}$/) }),
    )
    .min(1)
    .max(30),
});
export type Range = z.infer<typeof schema>;
export const sample: Range[] = [
  [
    "sofas",
    "Sofas",
    "Generous seats, clean lines and fabrics selected for everyday living. Choose your seat depth, layout and finish.",
    "Velvet three-seater",
    "sofa",
    "Low-profile sectional",
    "room",
  ],
  [
    "headboards",
    "Headboards",
    "Choose your width, padding and fabric to frame the bed and bring the room together.",
    "Upholstered panel",
    "bedroom",
  ],
  [
    "blinds",
    "Window blinds",
    "Control daylight and privacy with blinds made to your window measurements.",
    "Living room blinds",
    "bed",
  ],
  [
    "chairs",
    "Accent chairs",
    "A single statement piece for a reading corner or a pair for the lounge.",
    "Buttoned chair",
    "chair",
  ],
].map(([id, name, description, a, b, c, d]) => ({
  id,
  name,
  description,
  items: [
    { name: a, image: "/" + b + ".jpg", price: "" },
    ...(c ? [{ name: c, image: "/" + d + ".jpg", price: "" }] : []),
  ],
}));
