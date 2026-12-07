/**
 * Connects the workspace bundle to the site's shared storage.
 *
 * The bundle asks `window.claude.use("db")` for a database. When it gets one,
 * every "Save changes for everyone" goes there, so all teachers see the same
 * edits. Without it, edits stay in one browser. This file provides that
 * database on top of the /api/db routes.
 */

const CODE_KEY = "iyf:edit-code";

type Doc = { id: string; data: () => unknown };

const etags = new Map<string, string>();

function readCode(): string | null {
  try {
    return localStorage.getItem(CODE_KEY);
  } catch {
    return null;
  }
}

function writeCode(code: string | null) {
  try {
    if (code) localStorage.setItem(CODE_KEY, code);
    else localStorage.removeItem(CODE_KEY);
  } catch {
    /* private browsing: the code is asked again next time */
  }
}

function askForCode(): string | null {
  const code = window.prompt(
    "Enter the IYF teacher code to save this for every teacher.\n\nYou only need to do this once on this computer.",
  );
  const clean = code?.trim() ?? "";
  if (!clean) return null;
  writeCode(clean);
  return clean;
}

async function send(
  method: "PUT" | "POST",
  url: string,
  body: unknown,
  ifMatch?: string,
): Promise<Response> {
  let code = readCode() ?? askForCode();
  if (!code) throw new Error("Saving needs the teacher code.");
  for (let attempt = 0; attempt < 2; attempt++) {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      "x-iyf-code": code,
    };
    if (ifMatch) headers["If-Match"] = ifMatch;
    const res = await fetch(url, { method, headers, body: JSON.stringify(body) });
    if (res.status !== 401) return res;
    writeCode(null);
    if (attempt === 0) {
      window.alert("That teacher code did not match. Please try again.");
      code = askForCode();
      if (!code) break;
    }
  }
  throw new Error("Saving needs the teacher code.");
}

const db = {
  collection(name: string) {
    return {
      async get(): Promise<{ docs: Doc[] }> {
        const res = await fetch(`/api/db/${encodeURIComponent(name)}`, {
          cache: "no-store",
        });
        if (!res.ok) throw new Error(`Could not load ${name}`);
        const json = (await res.json()) as {
          docs: { id: string; etag: string; data: unknown }[];
        };
        return {
          docs: json.docs.map((d) => {
            etags.set(`${name}/${d.id}`, d.etag);
            return { id: d.id, data: () => d.data };
          }),
        };
      },
      async add(data: unknown) {
        const res = await fetch(`/api/db/${encodeURIComponent(name)}`, {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-iyf-code": readCode() ?? "" },
          body: JSON.stringify(data),
        });
        if (!res.ok) throw new Error("Could not send");
      },
    };
  },
  doc(path: string) {
    const [name, id] = path.split("/");
    const url = `/api/db/${encodeURIComponent(name)}/${encodeURIComponent(id)}`;
    return {
      async set(data: unknown) {
        const key = `${name}/${id}`;
        let res = await send("PUT", url, data, etags.get(key));
        if (res.status === 409) {
          const replace = window.confirm(
            "Another teacher saved changes to this project after you opened it.\n\n" +
              "OK: replace their version with yours.\n" +
              "Cancel: keep their version. Your edits stay on screen, and reloading the page shows theirs.",
          );
          if (!replace) throw new Error("Kept the other teacher's version.");
          res = await send("PUT", url, data);
        }
        if (!res.ok) throw new Error("Save failed");
        const json = (await res.json()) as { etag: string };
        etags.set(key, json.etag);
      },
    };
  },
};

export function installSharedDb() {
  const w = window as unknown as { claude?: unknown };
  if (w.claude) return;
  w.claude = {
    use: async (name: string) => (name === "db" ? db : null),
  };
}
