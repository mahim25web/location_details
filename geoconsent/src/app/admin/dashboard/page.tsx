import { redirect } from "next/navigation";
import { getAdmin } from "@/lib/supabase/server";
import Dashboard from "@/components/admin/Dashboard";
export default async function Page() {
  const { db, user } = await getAdmin();
  if (!user) redirect("/admin/login");
  const { data, error } = await db.from("visitor_locations").select("*").order("consented_at", { ascending: false }).limit(1000);
  if (error) throw new Error("Could not load records");
  return <Dashboard rows={data} email={user.email!} now={Date.now()} />;
}
