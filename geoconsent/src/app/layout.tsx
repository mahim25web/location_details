import "leaflet/dist/leaflet.css";
import "./globals.css";
export const metadata = { title: "GeoConsent" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
