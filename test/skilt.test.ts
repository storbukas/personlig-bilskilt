import { describe, expect, it } from "vitest";
import { finnSkilttype, lagSkilt, rensKjennemerke, skilttyper } from "../src/skilt";

describe("rensKjennemerke", () => {
  it("gjør teksten om til store bokstaver", () => {
    expect(rensKjennemerke("taco")).toBe("TACO");
    expect(rensKjennemerke("råner")).toBe("RÅNER");
  });

  it("kutter teksten til sju tegn", () => {
    expect(rensKjennemerke("PR123456789")).toBe("PR12345");
  });

  it("godtar æ, ø, å, tall, mellomrom og bindestrek", () => {
    expect(rensKjennemerke("ÆØÅ 1-2")).toBe("ÆØÅ 1-2");
  });

  it("fjerner mellomrom i starten og slutten", () => {
    expect(rensKjennemerke("  HV ")).toBe("HV");
  });

  it.each(["<script>", "A&B", 'A"B', "A.B", "TACO!", "É", "🚗"])(
    "avviser %s",
    (tekst) => {
      expect(rensKjennemerke(tekst)).toBeNull();
    }
  );

  it("avviser tom tekst", () => {
    expect(rensKjennemerke("")).toBeNull();
    expect(rensKjennemerke("   ")).toBeNull();
  });
});

describe("finnSkilttype", () => {
  it.each(Object.keys(skilttyper))("kjenner igjen %s", (navn) => {
    expect(finnSkilttype(navn)).toBe(navn);
  });

  it("er ikke avhengig av store og små bokstaver", () => {
    expect(finnSkilttype("Svalbard")).toBe("svalbard");
  });

  it("godtar militær skrevet med æ", () => {
    expect(finnSkilttype("militær")).toBe("militaer");
  });

  it("kjenner ikke igjen ukjente typer eller arvede egenskaper", () => {
    expect(finnSkilttype("traktor")).toBeNull();
    expect(finnSkilttype("constructor")).toBeNull();
    expect(finnSkilttype("toString")).toBeNull();
  });
});

describe("lagSkilt", () => {
  const mal =
    '<g fill="#{{RAMME}}"/><g fill="#{{FLAGGBAND}}"/><g fill="#{{BAKGRUNN}}"/>' +
    '<text fill="#{{TEKST_FARGE}}" stroke="#{{TEKST_FARGE}}">{{KJENNEMERKE}}</text>';

  it("setter inn tekst og farger for skilttypen", () => {
    expect(lagSkilt(mal, "svalbard", "ISBJØRN")).toBe(
      '<g fill="#FFD51F"/><g fill="#003399"/><g fill="#000000"/>' +
        '<text fill="#FFD51F" stroke="#FFD51F">ISBJØRN</text>'
    );
  });

  it("gir svart flaggbånd på svart-typen", () => {
    expect(lagSkilt(mal, "svart", "RÅNER")).toContain('<g fill="#000000"/><g fill="#000000"/>');
  });
});
