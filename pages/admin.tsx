import { useState } from "react";
import Head from "next/head";
import { list, demo } from "../db";
import { Range, schema } from "../model";
export async function getServerSideProps() {
  return { props: { rows: await list(), demo } };
}
const empty = { name: "", price: "", image: "" };
export default function Admin({
  rows,
  demo,
}: {
  rows: Range[];
  demo: boolean;
}) {
  const [key, K] = useState(""),
    [open, O] = useState(false),
    [busy, B] = useState(false),
    [msg, M] = useState(""),
    [edit, E] = useState<Range | null>(null);
  async function run(action: string, row?: Range, file?: File, index?: number) {
    B(true);
    M("");
    try {
      let image;
      if (file) {
        const bitmap = await createImageBitmap(file);
        const canvas = document.createElement("canvas"),
          scale = Math.min(1, 1500 / Math.max(bitmap.width, bitmap.height));
        canvas.width = bitmap.width * scale;
        canvas.height = bitmap.height * scale;
        canvas
          .getContext("2d")!
          .drawImage(bitmap, 0, 0, canvas.width, canvas.height);
        bitmap.close();
        image = canvas.toDataURL("image/jpeg", 0.85).split(",")[1];
      }
      const res = await fetch("/api/admin", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + key,
        },
        body: JSON.stringify({ action, row, image }),
      });
      if (!res.ok) {
        M(
          res.status === 403
            ? "Check the admin key."
            : res.status === 503
              ? "Configure Firestore on Vercel."
              : "Check the fields or try a smaller photo.",
        );
        return;
      }
      if (action === "login") O(true);
      else if (action === "upload")
        change(index!, { image: (await res.json()).image });
      else location.reload();
    } catch {
      M(
        "Could not complete the operation. Check the connection or image format.",
      );
    } finally {
      B(false);
    }
  }
  function change(i: number, patch: Partial<typeof empty>) {
    E(
      (old) =>
        old && {
          ...old,
          items: old.items.map((x, j) => (i === j ? { ...x, ...patch } : x)),
        },
    );
  }
  return (
    <main className="wrap py-12">
      <Head>
        <title>Collections | Aaram Living Admin</title>
        <meta name="robots" content="noindex" />
      </Head>
      <a href="/">← Aaram Living</a>
      <h1>Collections</h1>
      {demo && <p>Demo catalogue · local changes only</p>}
      {!open ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            run("login");
          }}
        >
          <label>
            Admin key
            <input
              required
              type="password"
              value={key}
              onChange={(e) => K(e.target.value)}
            />
          </label>
          <button disabled={busy}>Sign in</button>
        </form>
      ) : (
        <>
          <button className="line" onClick={() => location.reload()}>
            Sign out
          </button>
          {!edit ? (
            <>
              <button
                onClick={() =>
                  E({
                    id: crypto.randomUUID(),
                    name: "",
                    description: "",
                    items: [empty],
                  })
                }
              >
                New collection +
              </button>
              {rows.map((r) => (
                <p key={r.id}>
                  <button className="line" onClick={() => E(r)}>
                    Edit {r.name}
                  </button>{" "}
                  <a href={"/collection/" + r.id}>View ↗</a>
                </p>
              ))}
            </>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!schema.safeParse(edit).success)
                  return M(
                    "Enter a name, description and valid photo for each design.",
                  );
                run("save", edit);
              }}
            >
              <fieldset disabled={busy}>
                <label>
                  Collection name
                  <input
                    required
                    maxLength={80}
                    value={edit.name}
                    onChange={(e) => E({ ...edit, name: e.target.value })}
                  />
                </label>
                <label>
                  Description
                  <textarea
                    required
                    maxLength={500}
                    value={edit.description}
                    onChange={(e) =>
                      E({ ...edit, description: e.target.value })
                    }
                  />
                </label>
                {edit.items.map((x, i) => (
                  <section key={i} className="border-t py-4">
                    <h3>Design {i + 1}</h3>
                    <label>
                      Design name
                      <input
                        required
                        maxLength={80}
                        value={x.name}
                        onChange={(e) => change(i, { name: e.target.value })}
                      />
                    </label>
                    <label>
                      Starting price in ₹ · leave blank for quotes
                      <input
                        inputMode="numeric"
                        pattern="[0-9]{0,8}"
                        value={x.price}
                        onChange={(e) => change(i, { price: e.target.value })}
                      />
                    </label>
                    <label>
                      Upload a photo · first design is the cover
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) run("upload", undefined, f, i);
                          e.target.value = "";
                        }}
                      />
                    </label>
                    <label>
                      Or paste an HTTPS photo URL
                      <input
                        value={x.image}
                        onChange={(e) => change(i, { image: e.target.value })}
                      />
                    </label>
                    {x.image && (
                      <img className="w-32" alt="Photo preview" src={x.image} />
                    )}
                    {edit.items.length > 1 && (
                      <button
                        type="button"
                        className="line"
                        onClick={() =>
                          E({
                            ...edit,
                            items: edit.items.filter((_, j) => i !== j),
                          })
                        }
                      >
                        Remove design
                      </button>
                    )}
                  </section>
                ))}
                <button
                  type="button"
                  className="line"
                  disabled={edit.items.length >= 30}
                  onClick={() => E({ ...edit, items: [...edit.items, empty] })}
                >
                  Add design +
                </button>
                <button>Publish collection</button>
                <button className="line" type="button" onClick={() => E(null)}>
                  Cancel
                </button>
                {rows.some((r) => r.id === edit.id) && (
                  <button
                    type="button"
                    className="line"
                    onClick={() =>
                      confirm("Remove this collection from the store?") &&
                      run("delete", edit)
                    }
                  >
                    Delete collection
                  </button>
                )}
              </fieldset>
            </form>
          )}
        </>
      )}
      <p role="status">{busy ? "Working…" : msg}</p>
    </main>
  );
}
