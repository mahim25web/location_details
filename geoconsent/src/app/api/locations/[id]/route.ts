import { z } from "zod";
import { getAdmin } from "@/lib/supabase/server";
export async function DELETE(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { db, user } = await getAdmin();
  if (!user) return new Response(null, { status: 401 });
  const id = z.uuid().safeParse((await params).id);
  if (!id.success) return new Response(null, { status: 400 });
  const { data, error } = await db.from("visitor_locations").delete().eq("id", id.data).select("id");
  return new Response(null, { status: error ? 500 : data.length ? 204 : 404 });
}
