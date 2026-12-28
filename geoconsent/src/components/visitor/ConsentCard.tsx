"use client";
import { useRef, useState } from "react";
type NavigatorWithUserAgentData = Navigator & {
  userAgentData?: {
    getHighEntropyValues: (hints: string[]) => Promise<{ model?: string }>;
  };
};
export default function ConsentCard() {
  const [msg, setMsg] = useState("");
  const [done, setDone] = useState(false);
  const busy = useRef(false);
  const coords = useRef<GeolocationCoordinates | null>(null);
  const end = (text: string, final = true) => { setMsg(text); setDone(final); busy.current = false; };
  async function getDeviceModel() {
    const userAgentData = (navigator as NavigatorWithUserAgentData).userAgentData;
    if (!userAgentData) return "Not provided";
    try {
      const { model } = await userAgentData.getHighEntropyValues(["model"]);
      return model?.trim() || "Not provided";
    } catch {
      return "Unavailable";
    }
  }
  async function send() {
    const { latitude, longitude, accuracy } = coords.current!;
    try {
      const deviceModel = await getDeviceModel();
      const res = await fetch("/api/locations", { method: "POST", body: JSON.stringify({ consent: true, latitude, longitude, accuracy, userAgent: navigator.userAgent, deviceModel }) });
      if (!res.ok) throw new Error();
      end("Your location and device details were shared. They expire in 24 hours.");
    } catch { end("Your location was not saved. Select Share my location to try again.", false); }
  }
  function share() {
    if (busy.current) return;
    busy.current = true;
    if (coords.current) return void send();
    if (!window.isSecureContext) return end("Location sharing needs a secure (HTTPS) connection.");
    if (!navigator.geolocation) return end("This browser does not support location sharing.");
    setMsg("Waiting for your location…");
    navigator.geolocation.getCurrentPosition(
      (p) => { coords.current = p.coords; send(); },
      (e) => e.code === 1 ? end("Permission denied. Nothing was shared, and you can keep browsing.")
        : end(e.code === 3 ? "The request timed out. You can try again." : "Your location is unavailable right now. You can try again.", false),
      { timeout: 15000, maximumAge: 0 });
  }
  return (
    <main className="card center">
      <div className="rings" aria-hidden />
      <p>GeoConsent</p>
      <h1>Share your location</h1>
      <p>Would you like to voluntarily share your current location with the website administrator?</p>
      <ul>
        <li>Nothing is collected unless you choose to share and allow it in your browser.</li>
        <li>One reading only: latitude, longitude, accuracy, time, device type, model (if provided by your browser), operating system and browser.</li>
        <li>Only authorized administrators can see it.</li>
        <li>It is kept for 24 hours, then deleted. Your full browser user-agent string is not stored.</li>
        <li>You can use the website without sharing.</li>
      </ul>
      {!done && <div className="row">
        <button onClick={share}>Share my location &amp; device details</button>
        <button className="ghost" onClick={() => end("Nothing was shared. You can keep browsing.")}>Continue without sharing</button>
      </div>}
      <p role="status">{msg}</p>
    </main>
  );
}
