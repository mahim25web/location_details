"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { browserDb } from "@/lib/supabase/client";
export default function Login() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    document.cookie.split(";").forEach((part) => {
      const name = part.trim().split("=")[0];
      if (name.startsWith("sb-")) document.cookie = `${name}=; Path=/; Max-Age=0`;
    });
  }, []);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setLoading(true); setError("");
    const f = new FormData(e.currentTarget);
    const db = browserDb();
    const { error } = await db.auth.signInWithPassword({ email: String(f.get("email")), password: String(f.get("password")) });
    const { data: admin } = error ? { data: false } : await db.rpc("is_admin");
    if (admin) return router.replace("/admin/dashboard");
    await db.auth.signOut();
    setError("Sign-in failed. Check your email, password and admin access."); setLoading(false);
  }
  return (
    <form onSubmit={submit} className="card center">
      <h1>Admin sign in</h1>
      <input name="email" type="email" required placeholder="Email" aria-label="Email" />
      <input name="password" type="password" required placeholder="Password" aria-label="Password" />
      <button disabled={loading}>{loading ? "Signing in…" : "Sign in"}</button>
      <p role="alert">{error}</p>
    </form>
  );
}
