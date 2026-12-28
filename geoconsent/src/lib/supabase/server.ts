import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
export async function getAdmin() {
  const store = await cookies();
  const db = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookies: { getAll: () => store.getAll(), setAll: (list) => { try { list.forEach((c) => store.set(c.name, c.value, c.options)); } catch {} } },
  });
  const { data: { user } } = await db.auth.getUser();
  const { data: ok } = user ? await db.rpc("is_admin") : { data: false };
  return { db, user: ok ? user : null };
}
