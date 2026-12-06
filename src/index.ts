import skiltmal from "../media/personlig-bilskilt.svg";
import forsidemal from "./forside.html";
import { finnSkilttype, lagSkilt, MAKS_TEGN, rensKjennemerke, skilttyper } from "./skilt";

const forside = forsidemal
  .replace("{{SKILTTYPER}}", JSON.stringify(skilttyper))
  .replace("{{MAKS_TEGN}}", String(MAKS_TEGN));

const tekstsvar = (status: number, tekst: string, headers: Record<string, string> = {}) =>
  new Response(`${tekst}\n`, {
    status,
    headers: { "content-type": "text/plain; charset=utf-8", ...headers },
  });

const skiltsvar = (svg: string) =>
  new Response(svg, {
    headers: {
      "content-type": "image/svg+xml; charset=utf-8",
      "cache-control": "public, max-age=86400",
      "content-security-policy": "default-src 'none'; style-src 'unsafe-inline'; font-src data:",
      "x-content-type-options": "nosniff",
    },
  });

const forsidesvar = () =>
  new Response(forside, {
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "public, max-age=3600",
      "x-content-type-options": "nosniff",
    },
  });

const handter = (request: Request): Response => {
  if (request.method !== "GET" && request.method !== "HEAD") {
    return tekstsvar(405, "Bare GET og HEAD er støttet.", { allow: "GET, HEAD" });
  }

  let deler: string[];
  try {
    deler = new URL(request.url).pathname.split("/").filter(Boolean).map(decodeURIComponent);
  } catch {
    return tekstsvar(400, "Ugyldig URL.");
  }

  if (deler.length === 0) {
    return forsidesvar();
  }
  if (deler.length > 2) {
    return tekstsvar(404, "Bruk /KJENNEMERKE eller /skilttype/KJENNEMERKE.");
  }

  const skilttype = deler.length === 2 ? finnSkilttype(deler[0]) : "vanlig";
  if (!skilttype) {
    return tekstsvar(404, `Ukjent skilttype. Gyldige typer: ${Object.keys(skilttyper).join(", ")}.`);
  }

  const kjennemerke = rensKjennemerke(deler[deler.length - 1]);
  if (!kjennemerke) {
    return tekstsvar(
      400,
      "Ugyldig kjennemerke. Tillatte tegn er A–Z, Æ, Ø, Å, 0–9, mellomrom og bindestrek."
    );
  }

  return skiltsvar(lagSkilt(skiltmal, skilttype, kjennemerke));
};

export default {
  fetch: handter,
};
