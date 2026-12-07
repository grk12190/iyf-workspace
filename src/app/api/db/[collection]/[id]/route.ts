import {
  COLLECTIONS,
  ConflictError,
  MAX_BYTES,
  hasEditCode,
  isCollection,
  isValidId,
  saveDoc,
} from "@/lib/store";

/**
 * Saves one document for every teacher.
 *
 * Send the etag you loaded in an If-Match header. If another teacher saved
 * the same document since then, the answer is 409 and nothing is written,
 * so nobody's work disappears without a warning. Omit If-Match to replace
 * whatever is there.
 */
export async function PUT(
  request: Request,
  ctx: RouteContext<"/api/db/[collection]/[id]">,
) {
  const { collection, id } = await ctx.params;
  if (!isCollection(collection) || !isValidId(id)) {
    return Response.json({ error: "Unknown document" }, { status: 404 });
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
  const ifMatch = request.headers.get("if-match") ?? undefined;
  try {
    const etag = await saveDoc(collection, id, data, ifMatch);
    return Response.json({ id, etag }, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    if (err instanceof ConflictError) {
      return Response.json({ error: "Changed by someone else" }, { status: 409 });
    }
    throw err;
  }
}
