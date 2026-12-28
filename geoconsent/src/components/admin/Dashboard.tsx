"use client";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { browserDb } from "@/lib/supabase/client";
import type { Location } from "@/types/location";
const LocationMap = dynamic(() => import("./LocationMap"), { ssr: false, loading: () => <p>Loading map…</p> });
export default function Dashboard({ rows, email, now, single }: { rows: Location[]; email: string; now: number; single?: boolean }) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("active");
  const [asc, setAsc] = useState(false);
  const [page, setPage] = useState(0);
  const active = (r: Location) => Date.parse(r.expires_at) > now;
  const live = rows.filter(active);
  const shown = rows.filter((r) => r.id.includes(search.trim()) && (single || filter === "all" || active(r) === (filter === "active")))
    .sort((a, b) => (asc ? 1 : -1) * a.consented_at.localeCompare(b.consented_at));
  const time = (s?: string) => (s ? new Date(s).toLocaleString() : "None yet");
  async function remove(id: string) {
    if (!confirm("Delete this record permanently?")) return;
    const res = await fetch(`/api/locations/${id}`, { method: "DELETE" });
    if (!res.ok) return alert("Could not delete the record. Refresh and try again.");
    if (single) router.push("/admin/dashboard");
    router.refresh();
  }
  return (
    <main className="wide">
      <header className="row">
        <h1>{single ? "Record details" : "Visitor locations"}</h1>
        <span style={{ marginLeft: "auto" }}>{email}</span>
        {single && <Link href="/admin/dashboard">Back to dashboard</Link>}
        <button className="ghost" onClick={async () => { await browserDb().auth.signOut(); router.replace("/admin/login"); }}>Log out</button>
      </header>
      {!single && <div className="row">
        {[["Stored records", rows.length], ["Available", live.length], ["Expired", rows.length - live.length],
          ["Latest consent", time(rows[0]?.consented_at)]].map(([k, v]) => <div className="card" key={k}>{k}<h2 suppressHydrationWarning>{v}</h2></div>)}
      </div>}
      {live.length ? <LocationMap rows={live} /> : <div className="card">No active locations. They appear here after a visitor shares one.</div>}
      {!single && <div className="row">
        <input placeholder="Search record ID" aria-label="Search record ID" value={search} onChange={(e) => { setSearch(e.target.value); setPage(0); }} />
        <select aria-label="Filter records" value={filter} onChange={(e) => { setFilter(e.target.value); setPage(0); }}>
          <option value="active">Active</option><option value="expired">Expired</option><option value="all">All</option>
        </select>
        <button className="ghost" onClick={() => setAsc(!asc)}>{asc ? "Oldest first" : "Newest first"}</button>
      </div>}
      <div className="card scroll">
        <table>
          <thead><tr>{["Record ID", "Latitude", "Longitude", "Accuracy", "Device", "Consent time", "Expires", "Actions"].map((h) => <th key={h}>{h}</th>)}</tr></thead>
          <tbody>
            {shown.slice(page * 10, page * 10 + 10).map((r) => (
              <tr key={r.id}>
                <td>{single ? r.id : r.id.slice(0, 8)}</td><td>{r.latitude}</td><td>{r.longitude}</td><td>{Math.round(r.accuracy)} m</td>
                <td>{[r.device_type, r.device_model, r.operating_system, r.browser].join(" · ")}</td>
                <td suppressHydrationWarning>{time(r.consented_at)}</td><td suppressHydrationWarning>{time(r.expires_at)}</td>
                <td className="row">{!single && <Link href={`/admin/dashboard/visitors/${r.id}`}>View</Link>}<button onClick={() => remove(r.id)}>Delete</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!single && <div className="row">
        <button className="ghost" disabled={!page} onClick={() => setPage(page - 1)}>Previous</button>
        <button className="ghost" disabled={(page + 1) * 10 >= shown.length} onClick={() => setPage(page + 1)}>Next</button>
      </div>}
    </main>
  );
}
