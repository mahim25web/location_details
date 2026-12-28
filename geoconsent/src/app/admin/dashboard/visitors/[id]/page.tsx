import { notFound, redirect } from "next/navigation";
import { getAdmin } from "@/lib/supabase/server";
import Dashboard from "@/components/admin/Dashboard";
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { db, user } = await getAdmin();
  if (!user) redirect("/admin/login");
  const { data } = await db.from("visitor_locations").select("*").eq("id", (await params).id).gt("expires_at", new Date().toISOString()).maybeSingle();
  if (!data) notFound();
  return <Dashboard rows={[data]} email={user.email!} now={Date.now()} single />;
}
