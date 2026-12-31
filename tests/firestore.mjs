import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
const site = "http://127.0.0.1:3000";
const emulator =
  "http://127.0.0.1:8185/v1/projects/demo-aaram-living/databases/(default)/documents";
async function post(body) {
  const response = await fetch(site + "/api/admin", {
    method: "POST",
    redirect: "error",
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer " + process.env.STORE_ADMIN_KEY,
    },
    body: JSON.stringify(body),
  });
  assert.equal(response.status, 200, body.action);
  return response.json();
}
assert.equal(
  (await post({ action: "login" })).emulator,
  true,
  "Requires a local emulator server",
);
const id = randomUUID();
const { image } = await post({
  action: "upload",
  image: (await readFile("public/sofa.jpg")).toString("base64"),
});
const row = {
  id,
  name: "Test " + id,
  description: "Sample sofa",
  items: [{ name: "Sofa", price: "", image }],
};
const doc = emulator + "/collections/" + id;
try {
  await post({ action: "save", row });
  assert.equal(
    (await (await fetch(doc)).json()).fields.name.stringValue,
    row.name,
  );
  const page = await (await fetch(site + "/collection/" + id)).text();
  assert.ok(page.includes(row.name) && page.includes("Aaram Living"));
  assert.equal(
    (await fetch(site + image)).headers.get("content-type"),
    "image/webp",
  );
  row.name = "Edited " + id;
  await post({ action: "save", row });
  assert.ok((await (await fetch(site)).text()).includes(row.name));
} finally {
  await post({ action: "delete", row });
  await fetch(emulator + "/catalogPhotos/" + image.split("/").pop(), {
    method: "DELETE",
  });
}
assert.equal((await fetch(doc)).status, 404);
console.log(
  "Firestore write, read, branded page, photo, edit and delete passed",
);
