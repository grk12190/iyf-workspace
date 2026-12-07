
import { timingSafeEqual } from "node:crypto";
import {
  BlobPreconditionFailedError,
  get,
  list,
  put,
} from "@vercel/blob";

/**
 * Shared storage for teacher edits.
 *
 * Every saved document is one private JSON file in the site's Vercel Blob
 * store, at db/<collection>/<id>.json. Projects hold a teacher's edits to a
 * whole project kit, feedback holds notes sent from the Feedback page.
 */

export const COLLECTIONS = {
  projects: { read: "open", write: "code" },
  feedback: { read: "open", write: "open" },
} as const;

export type Collection = keyof typeof COLLECTIONS;

const ID_PATTERN = /^[a-z0-9][a-z0-9-]{0,79}$/;
export const MAX_BYTES = 3 * 1024 * 1024;

export function isCollection(name: string): name is Collection {
  return Object.prototype.hasOwnProperty.call(COLLECTIONS, name);
}

export function isValidId(id: string): boolean {
  return ID_PATTERN.test(id);
}

const pathFor = (collection: Collection, id: string) =>
  `db/${collection}/${id}.json`;

export type StoredDoc = { id: string; etag: string; data: unknown };

export async function listDocs(collection: Collection): Promise<StoredDoc[]> {
  const prefix = `db/${collection}/`;
  const docs: StoredDoc[] = [];
  let cursor: string | undefined;
  do {
    const page = await list({ prefix, cursor, limit: 1000 });
    const loaded = await Promise.all(
      page.blobs.map(async (b) => {
        const id = b.pathname.slice(prefix.length).replace(/\.json$/, "");
        const res = await get(b.pathname, { access: "private", useCache: false });
        if (!res || res.statusCode !== 200) return null;
        const text = await new Response(res.stream).text();
        try {
          return { id, etag: res.blob.etag, data: JSON.parse(text) };
        } catch {
          return null;
        }
      }),
    );
    for (const d of loaded) if (d) docs.push(d);
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);
  return docs;
}

export class ConflictError extends Error {}

export async function saveDoc(
  collection: Collection,
  id: string,
  data: unknown,
  ifMatch?: string,
): Promise<string> {
  try {
    const result = await put(pathFor(collection, id), JSON.stringify(data), {
      access: "private",
      contentType: "application/json",
      addRandomSuffix: false,
      allowOverwrite: true,
      cacheControlMaxAge: 60,
      ...(ifMatch ? { ifMatch } : {}),
    });
    // Keep every save so a mistake can be rolled back from the Blob browser.
    const stamp = new Date().toISOString().replace(/[:.]/g, "-");
    await put(`history/${collection}/${id}/${stamp}.json`, JSON.stringify(data), {
      access: "private",
      contentType: "application/json",
      addRandomSuffix: true,
    }).catch(() => undefined);
    return result.etag;
  } catch (err) {
    if (err instanceof BlobPreconditionFailedError) throw new ConflictError();
    throw err;
  }
}

/** True when the request carries the teacher code set in EDIT_CODE. */
export function hasEditCode(request: Request): boolean {
  const expected = (process.env.EDIT_CODE ?? "").trim().toUpperCase();
  if (!expected) return false;
  const given = (request.headers.get("x-iyf-code") ?? "").trim().toUpperCase();
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}
