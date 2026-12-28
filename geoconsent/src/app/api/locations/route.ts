import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { getAdmin } from "@/lib/supabase/server";
const body = z.strictObject({
  consent: z.literal(true),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  accuracy: z.number().positive(),
  userAgent: z.string().max(1024).default(""),
  deviceModel: z.string().trim().max(100).default("Not provided"),
});
const hits = new Map<string, number[]>(); // memory only, per server instance
const fail = (error: string, status: number) => Response.json({ error }, { status });

function getDeviceDetails(userAgent: string) {
  const device_type = /ipad|tablet|playbook|silk/i.test(userAgent)
    ? "Tablet"
    : /mobi|iphone|ipod|android/i.test(userAgent)
      ? "Mobile"
      : "Desktop";
  const operating_system = /windows nt/i.test(userAgent)
    ? "Windows"
    : /ipad|iphone|ipod/i.test(userAgent)
      ? "iOS"
      : /android/i.test(userAgent)
        ? "Android"
        : /macintosh|mac os x/i.test(userAgent)
          ? "macOS"
          : /cros/i.test(userAgent)
            ? "ChromeOS"
            : /linux/i.test(userAgent)
              ? "Linux"
              : "Unknown";
  const browser = /edg\//i.test(userAgent)
    ? "Edge"
    : /opr\//i.test(userAgent)
      ? "Opera"
      : /samsungbrowser/i.test(userAgent)
        ? "Samsung Internet"
        : /firefox|fxios/i.test(userAgent)
          ? "Firefox"
          : /chrome|crios/i.test(userAgent)
            ? "Chrome"
            : /safari/i.test(userAgent)
              ? "Safari"
              : /msie|trident/i.test(userAgent)
                ? "Internet Explorer"
                : "Unknown";
  return { device_type, operating_system, browser };
}

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for") ?? "local";
  const recent = (hits.get(ip) ?? []).filter((t) => t > Date.now() - 60_000);
  if (recent.length >= 5) return fail("Too many requests", 429);
  hits.set(ip, [...recent, Date.now()]);
  const parsed = body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return fail("Invalid location data", 400);
  const { latitude, longitude, accuracy, userAgent, deviceModel } = parsed.data;
  const device = getDeviceDetails(userAgent);
  const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);
  const { error } = await db.from("visitor_locations").insert({ latitude, longitude, accuracy, device_model: deviceModel, ...device });
  return error ? fail("Could not save your location", 500) : Response.json({ ok: true }, { status: 201 });
}

export async function GET(req: Request) {
  const { db, user } = await getAdmin();
  if (!user) return fail("Unauthorized", 401);
  const q = new URL(req.url).searchParams;
  const page = Math.max(1, Math.floor(Number(q.get("page")) || 1));
  const { data, count, error } = await db.from("visitor_locations").select("*", { count: "exact" })
    .gt("expires_at", new Date().toISOString())
    .order("consented_at", { ascending: q.get("sort") === "asc" })
    .range((page - 1) * 20, page * 20 - 1);
  return error ? fail("Could not load records", 500) : Response.json({ data, total: count, page });
}
