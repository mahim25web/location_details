# GeoConsent
## Setup
1. `npx create-next-app@latest geoconsent --ts --tailwind --app --src-dir --eslint --import-alias "@/*"`
2. Copy these files over it, then `npm i @supabase/ssr @supabase/supabase-js zod leaflet react-leaflet && npm i -D @types/leaflet`
3. Run `supabase/schema.sql` in the Supabase SQL editor. For an existing database, run `supabase/migrations/20261228_add_device_details.sql` there to add the device-detail columns.
4. Copy `.env.local.example` to `.env.local` and fill it in. The URL and anon key are public; the service-role key is secret.
5. Admin: turn off public sign-ups, add a user under Authentication > Users, then run
   `insert into public.admins select id from auth.users where email = 'you@example.com';`
6. `npm run dev`

## Deploy
Push to GitHub, import into Vercel, add the three variables, deploy. Vercel serves HTTPS.

## Check before launch
- Share, decline and deny all behave correctly.
- Anonymous GET /api/locations returns 401; a non-admin account cannot sign in.
- Bad coordinates return 400. Delete and log out work.
