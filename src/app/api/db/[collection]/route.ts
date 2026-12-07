import { randomUUID } from "node:crypto";
import { connection } from "next/server";
import {
  COLLECTIONS,
  MAX_BYTES,
  hasEditCode,
  isCollection,
  listDocs,
  saveDoc,
} from "@/lib/store";

const noStore = { "Cache-Control": "no-store" };

/** Lists every saved document in a collection. */
export async function GET(
  _request: Request,
  ctx: RouteContext<"/api/db/[collection]">,
) {
  await connection();
  const { collection } = await ctx.params;
  // Unknown collections (including the old "settings" table) read as empty.
  if (!isCollection(collection)) return Response.json({ docs: [] }, { headers: noStore });
  const docs = await listDocs(collection);
  return Response.json({ docs }, { headers: noStore });
}

/** Adds a new document with a generated id (used for feedback). */
export async function POST(
  request: Request,
  ctx: RouteContext<"/api/db/[collection]">,
) {
  const { collection } = await ctx.params;
  if (!isCollection(collection)) {
    return Response.json({ error: "Unknown collection" }, { status: 404 });
  }
  if (COLLECTIONS[collection].write === "code" && !hasEditCode(request)) {
    return Response.json({ error: "Teacher code required" }, { status: 401 });
  }
  const text = await request.text();
  if (text.length > MAX_BYTES) {
    return Response.json({ error: "Too large" }, { status: 413 });
  }
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return Response.json({ error: "Not JSON" }, { status: 400 });
  }
  const id = randomUUID();
  const etag = await saveDoc(collection, id, data);
  return Response.json({ id, etag }, { status: 201, headers: noStore });
}
