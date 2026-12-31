import { getApps, initializeApp, cert } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import fs from "node:fs";
import { sample, Range } from "./model";
const key = process.env.FIREBASE_SERVICE_ACCOUNT;
const emulator = !!process.env.FIRESTORE_EMULATOR_HOST;
if (emulator && (key || process.env.VERCEL)) {
  throw Error(
    "Use the Firestore emulator only locally without production credentials",
  );
}
export const demo = !key && !emulator;
function db() {
  if (demo) throw Error("Firestore not configured");
  const app =
    getApps()[0] ||
    initializeApp(
      emulator
        ? { projectId: "demo-aaram-living" }
        : { credential: cert(JSON.parse(key!)) },
    );
  return getFirestore(app);
}
const file = ".local.json";
export async function list(): Promise<Range[]> {
  if (demo)
    return fs.existsSync(file)
      ? JSON.parse(fs.readFileSync(file, "utf8"))
      : sample;
  return (await db().collection("collections").orderBy("name").get()).docs.map(
    (d) => d.data() as Range,
  );
}
export async function save(r: Range, remove: boolean) {
  if (demo) {
    if (process.env.VERCEL) throw Error("Configure Firestore");
    const rows = (await list()).filter((x) => x.id !== r.id);
    if (!remove) rows.unshift(r);
    fs.writeFileSync(file, JSON.stringify(rows));
    return;
  }
  const doc = db().collection("collections").doc(r.id);
  if (remove) await doc.delete();
  else await doc.set(r);
}
export async function photo(id: string, data?: Buffer) {
  if (demo) {
    if (process.env.VERCEL) return null;
    const path = ".local-" + id;
    if (data) fs.writeFileSync(path, data);
    return fs.existsSync(path) ? fs.readFileSync(path) : null;
  }
  const ref = db().collection("catalogPhotos").doc(id);
  if (data) {
    await ref.create({ data });
    return data;
  }
  return (await ref.get()).data()?.data;
}
