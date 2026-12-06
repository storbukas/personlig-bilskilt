import { describe, expect, it } from "vitest";
import worker from "../src/index";

const hent = (sti: string, init?: RequestInit) =>
  worker.fetch(new Request(`https://personlig-bilskilt.storbukas.no${sti}`, init));

const tekstelement = (svg: string) => svg.match(/<text[^>]*>.*<\/text>/)?.[0];

describe("skilt", () => {
  it("lager et vanlig skilt av /:kjennemerke", async () => {
    const svar = await hent("/taco");
    const svg = await svar.text();

    expect(svar.status).toBe(200);
    expect(svar.headers.get("content-type")).toBe("image/svg+xml; charset=utf-8");
    expect(svg.startsWith("<svg")).toBe(true);
    expect(tekstelement(svg)).toContain(">TACO</text>");
    expect(tekstelement(svg)).toContain('fill="#000000"');
    expect(svg).not.toMatch(/\{\{\w+\}\}/);
  });

  it("lager andre skilttyper av /:skilttype/:kjennemerke", async () => {
    const svar = await hent(`/svalbard/${encodeURIComponent("isbjørn")}`);
    const svg = await svar.text();

    expect(svar.status).toBe(200);
    expect(tekstelement(svg)).toContain(">ISBJØRN</text>");
    expect(tekstelement(svg)).toContain('fill="#FFD51F"');
  });

  it("lager rallyskilt", async () => {
    const svg = await (await hent("/rally/WRC")).text();

    expect(tekstelement(svg)).toContain('fill="#FFFFFF"');
  });

  it("lar nettlesere og GitHub cache skiltet", async () => {
    const svar = await hent("/TACO");

    expect(svar.headers.get("cache-control")).toBe("public, max-age=86400");
  });

  it("er liten nok til å lastes raskt", async () => {
    const svg = await (await hent("/TACO")).text();

    expect(svg.length).toBeLessThan(50_000);
  });

  it("tåler skråstrek til slutt", async () => {
    expect((await hent("/TACO/")).status).toBe(200);
  });
});

describe("ugyldige forespørsler", () => {
  it("slipper ikke markup inn i SVG-en", async () => {
    const svar = await hent(`/${encodeURIComponent("</text><script>alert(1)</script>")}`);
    const tekst = await svar.text();

    expect(svar.status).toBe(400);
    expect(svar.headers.get("content-type")).toBe("text/plain; charset=utf-8");
    expect(tekst).not.toContain("<");
  });

  it("forbyr skript i SVG-svaret", async () => {
    const svar = await hent("/TACO");

    expect(svar.headers.get("content-security-policy")).toContain("default-src 'none'");
    expect(svar.headers.get("x-content-type-options")).toBe("nosniff");
  });

  it("svarer 400 på ugyldig prosentkoding", async () => {
    expect((await hent("/%E0%A4%A")).status).toBe(400);
  });

  it("svarer 404 på ukjent skilttype", async () => {
    expect((await hent("/traktor/TACO")).status).toBe(404);
  });

  it("svarer 404 på for dype stier", async () => {
    expect((await hent("/vanlig/TACO/ekstra")).status).toBe(404);
  });

  it("svarer 405 på andre metoder enn GET og HEAD", async () => {
    const svar = await hent("/TACO", { method: "POST" });

    expect(svar.status).toBe(405);
    expect(svar.headers.get("allow")).toBe("GET, HEAD");
  });
});

describe("forside", () => {
  it("viser generatoren med alle skilttypene", async () => {
    const svar = await hent("/");
    const html = await svar.text();

    expect(svar.status).toBe(200);
    expect(svar.headers.get("content-type")).toBe("text/html; charset=utf-8");
    expect(html).toContain('"svalbard"');
    expect(html).toContain('"rally"');
    expect(html).not.toMatch(/\{\{\w+\}\}/);
  });
});
