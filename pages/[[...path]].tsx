import Head from "next/head";
import { useState, useEffect } from "react";
import type { GetServerSidePropsContext } from "next";
import { list, demo } from "../db";
import type { Range } from "../model";
export async function getServerSideProps({
  params,
}: GetServerSidePropsContext) {
  const path = ((params?.path as string[]) || []).join("/");
  const rows = await list();
  const current = rows.find((r) => "collection/" + r.id === path) || null;
  if (!current && !["", "custom", "basket"].includes(path))
    return { notFound: true };
  const phone = process.env.WHATSAPP_NUMBER || "";
  const base =
    process.env.STORE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? "https://" + process.env.VERCEL_PROJECT_PRODUCTION_URL
      : "");
  return {
    props: {
      rows,
      current,
      path,
      demo,
      phone: /^[1-9]\d{7,14}$/.test(phone) ? phone : "",
      base: base.replace(/\/$/, ""),
    },
  };
}
type Props = Awaited<ReturnType<typeof getServerSideProps>>["props"];
type Bag = Record<string, number>;
const fields = [
  "Your name",
  "Bangalore locality",
  "Furniture or furnishing",
  "Size and units",
  "Style, material and colour",
  "Budget (₹)",
  "Needed by",
  "Other details",
];
const brand = process.env.NEXT_PUBLIC_STORE_NAME?.trim() || "A N Enterprises";
export default function Store({
  rows,
  current: r,
  path,
  phone,
  base,
  demo,
}: NonNullable<Props>) {
  const [bag, set] = useState<Bag>({}),
    [origin, U] = useState(base),
    [preview, P] = useState(""),
    [query, Q] = useState("");
  useEffect(() => {
    U(base || location.origin);
    try {
      set(JSON.parse(localStorage.getItem("bag") || "{}") || {});
    } catch {}
  }, [base]);
  const title =
    r?.name ||
    (path === "custom"
      ? "Custom designs"
      : path
        ? "Quote basket"
        : "Custom furniture & furnishings in Bangalore");
  const desc =
    r?.description ||
    "Explore made-to-measure sofas, headboards and window blinds in Bangalore. Request a custom quote on WhatsApp.";
  const url = origin + "/" + path;
  const photo = r?.items[0].image || "/hero.jpg";
  const link = (x: Range) => "/collection/" + x.id;
  const lines = rows
    .flatMap((c) =>
      c.items.map((x, i) => ({
        ...x,
        c,
        key: JSON.stringify([c.id, x.name, i]),
      })),
    )
    .filter((x) => bag[x.key] > 0);
  function adjust(key: string, n: number) {
    const next = { ...bag, [key]: Math.max(0, Math.min(n, 99)) };
    set(next);
    P("");
    try {
      localStorage.setItem("bag", JSON.stringify(next));
    } catch {}
  }
  function contact(s: string) {
    const message = "Hello " + brand + ",\n" + s;
    if (!phone) {
      P(message);
      setTimeout(() => document.querySelector("dialog")?.showModal(), 0);
      return;
    }
    location.href =
      "https://wa.me/" + phone + "?text=" + encodeURIComponent(message);
  }
  const share = (
    <div className="share">
      Share &nbsp;{" "}
      <a
        target="_blank"
        rel="noopener noreferrer"
        href={
          "https://www.facebook.com/sharer/sharer.php?u=" +
          encodeURIComponent(url)
        }
      >
        Facebook ↗
      </a>{" "}
      <a
        target="_blank"
        rel="noopener noreferrer"
        href={
          "https://wa.me/?text=" +
          encodeURIComponent(title + " · " + brand + " " + url)
        }
      >
        WhatsApp ↗
      </a>
    </div>
  );
  return (
    <>
      <Head>
        <title>
          {title} | {brand}
        </title>
        <meta name="description" content={desc} />
        <meta property="og:title" content={title + " | " + brand} />
        <meta property="og:type" content="website" />
        <meta property="og:description" content={desc} />
        <meta property="og:url" content={url} />
        <meta
          property="og:image"
          content={photo.startsWith("/") ? origin + photo : photo}
        />
        {(demo || path === "basket") && (
          <meta name="robots" content="noindex" />
        )}
      </Head>
      <nav className="wrap flex justify-between items-center flex-wrap">
        <a className="logo" href="/">
          {brand}
        </a>
        <div className="flex gap-6">
          <a href="/#collections">Collections</a>
          <a href="/custom">Custom designs</a>
        </div>
        <a className="basket" href="/basket">
          Quote basket ({lines.reduce((s, x) => s + bag[x.key], 0)})
        </a>
      </nav>
      <main>
        {!path && (
          <>
            <section className="hero">
              <img src="/hero.jpg" alt="Sunlit lounge in warm neutral tones" />
              <div className="wrap">
                <small>Bangalore · Made to measure</small>
                <h1>
                  Furniture shaped
                  <br />
                  around you.
                </h1>
                <p>
                  Choose the proportions, fabric and finish.
                  <br />
                  We’ll make it for your space.
                </p>
                <a className="btn" href="#collections">
                  Shop collections ↓
                </a>{" "}
                <a className="under" href="/custom">
                  Start a custom design ↗
                </a>
              </div>
            </section>
            <section id="collections" className="wrap space">
              <div className="flex justify-between items-center flex-wrap">
                <h2>Explore collections</h2>
                <input
                  type="search"
                  aria-label="Search collections"
                  placeholder="Search by piece…"
                  value={query}
                  onChange={(e) => Q(e.target.value)}
                />
              </div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-7">
                {rows
                  .filter((c) =>
                    [c.name, ...c.items.map((x) => x.name)]
                      .join(" ")
                      .toLowerCase()
                      .includes(query.toLowerCase().trim()),
                  )
                  .map((c) => (
                    <a key={c.id} href={link(c)} className="card">
                      <img src={c.items[0].image} alt={c.name} />
                      <h3>
                        {c.name} <span className="float-right">↗</span>
                      </h3>
                    </a>
                  ))}
                <div className="only:block hidden">
                  No designs found. <a href="/custom">Request your own ↗</a>
                </div>
              </div>
              {demo && <p>Preview catalogue · reference imagery only</p>}
            </section>
            <section className="split wrap">
              <img src="/window.jpg" alt="Contemporary seating" />
              <div>
                <small>Custom design</small>
                <h2>Have a reference in mind?</h2>
                <p>
                  Tell us what you like. Send a photo in WhatsApp and we’ll
                  discuss sizing, finishes and pricing.
                </p>
                <a href="/custom" className="btn">
                  Create your brief ↗
                </a>
              </div>
            </section>
          </>
        )}
        {r && (
          <section className="wrap space">
            <a href="/#collections">← All collections</a>
            <h1>{r.name}</h1>
            <p>{r.description}</p>
            <button
              onClick={() =>
                contact(
                  "Please quote for the " +
                    r.name +
                    " collection.\n" +
                    url +
                    "\nLocality: \nSize: ",
                )
              }
            >
              Enquire on WhatsApp ↗
            </button>
            {share}
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-7">
              {r.items.map((x, i) => {
                const key = JSON.stringify([r.id, x.name, i]);
                return (
                  <article key={i}>
                    <img src={x.image} alt={x.name} />
                    <h3>{x.name}</h3>
                    <p>
                      {x.price
                        ? "From ₹" + Number(x.price).toLocaleString("en-IN")
                        : "Price on request"}
                    </p>
                    <button
                      onClick={() =>
                        contact(
                          "Please quote for " +
                            r.name +
                            " — " +
                            x.name +
                            "\n" +
                            url +
                            "\nSize: \nLocality: ",
                        )
                      }
                    >
                      WhatsApp ↗
                    </button>
                    {bag[key] ? (
                      <a className="btn line" href="/basket">
                        In basket ✓
                      </a>
                    ) : (
                      <button className="line" onClick={() => adjust(key, 1)}>
                        Add to basket
                      </button>
                    )}
                  </article>
                );
              })}
            </div>
          </section>
        )}
        {path === "custom" && (
          <section className="wrap space grid md:grid-cols-2 gap-10">
            <div>
              <small>Custom design</small>
              <h1>From your idea to your room.</h1>
              <p>
                Fill in what you know. You can edit the message and attach a
                reference photo in WhatsApp before sending.
              </p>
              <img
                className="feature"
                src="/room.jpg"
                alt="Contemporary lounge"
              />
              {share}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const data = new FormData(e.currentTarget);
                contact(
                  "I’d like a custom design.\n" +
                    fields
                      .map(
                        (k) =>
                          k +
                          ": " +
                          (String(data.get(k)).trim() || "To discuss"),
                      )
                      .join("\n") +
                    "\n" +
                    url,
                );
              }}
            >
              {fields.map((s, i) => (
                <label key={s}>
                  {s}
                  {i < 3 ? " *" : ""}
                  <input
                    name={s}
                    required={i < 3}
                    pattern={i < 3 ? ".*\\S.*" : undefined}
                    maxLength={i === 7 ? 250 : 70}
                    placeholder={
                      [
                        "Name",
                        "e.g. Whitefield",
                        "e.g. L-shaped sofa",
                        "e.g. 8 × 6 ft",
                        "e.g. Olive linen",
                        "",
                        "",
                        "Add preferences",
                      ][i]
                    }
                  />
                </label>
              ))}
              <button>Continue to WhatsApp ↗</button>
              <p>* Required. Details are shared when you send the message.</p>
            </form>
          </section>
        )}
        {path === "basket" && (
          <section className="wrap space">
            <h1>Quote basket</h1>
            {!lines.length ? (
              <p>Your basket is empty.</p>
            ) : (
              <>
                {lines.map((x) => (
                  <div
                    key={x.key}
                    className="flex items-center gap-4 flex-wrap border-b py-5"
                  >
                    <img className="w-24" src={x.image} alt="" />
                    <a href={link(x.c)}>
                      {x.c.name} · {x.name}
                    </a>
                    <div>
                      <button
                        className="line"
                        aria-label="Decrease quantity"
                        onClick={() => adjust(x.key, bag[x.key] - 1)}
                      >
                        −
                      </button>{" "}
                      {bag[x.key]}{" "}
                      <button
                        className="line"
                        aria-label="Increase quantity"
                        onClick={() => adjust(x.key, bag[x.key] + 1)}
                      >
                        +
                      </button>
                      <button onClick={() => adjust(x.key, 0)}>Remove</button>
                    </div>
                  </div>
                ))}
                <p>
                  We’ll confirm dimensions, delivery and final pricing on
                  WhatsApp before you order.
                </p>
                <button
                  onClick={() =>
                    contact(
                      "Please quote for:\n" +
                        lines
                          .map(
                            (x) =>
                              bag[x.key] +
                              " × " +
                              x.c.name +
                              " / " +
                              x.name +
                              " " +
                              origin +
                              link(x.c),
                          )
                          .join("\n") +
                        "\nDelivery locality: \nMeasurements: ",
                    )
                  }
                >
                  Request quote on WhatsApp ↗
                </button>
              </>
            )}
            <a href="/#collections" className="btn line">
              Continue shopping
            </a>
          </section>
        )}
      </main>
      <footer className="wrap">
        <a className="logo" href="/">
          {brand}
        </a>
        <p>Made-to-order furnishings · Bangalore</p>
        {!path && share}
      </footer>
      <dialog>
        <h3>WhatsApp preview</h3>
        <p>Demo only. The business number hasn’t been connected.</p>
        <textarea readOnly rows={9} value={preview} />
        <button onClick={() => document.querySelector("dialog")?.close()}>
          Close
        </button>
      </dialog>
    </>
  );
}
