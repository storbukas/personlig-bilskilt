export interface Fargekode {
  ramme: string;
  bakgrunn: string;
  flaggband: string;
  tekst: string;
}

export const skilttyper = {
  vanlig: { ramme: "000000", bakgrunn: "FFFFFF", flaggband: "003399", tekst: "000000" },
  svart: { ramme: "000000", bakgrunn: "FFFFFF", flaggband: "000000", tekst: "000000" },
  varebil: { ramme: "000000", bakgrunn: "019460", flaggband: "003399", tekst: "000000" },
  svalbard: { ramme: "FFD51F", bakgrunn: "000000", flaggband: "003399", tekst: "FFD51F" },
  ambassade: { ramme: "FE7400", bakgrunn: "1A85FF", flaggband: "003399", tekst: "FE7400" },
  militaer: { ramme: "000000", bakgrunn: "FFD51F", flaggband: "003399", tekst: "000000" },
  rally: { ramme: "FFFFFF", bakgrunn: "000000", flaggband: "003399", tekst: "FFFFFF" },
} satisfies Record<string, Fargekode>;

export type Skilttype = keyof typeof skilttyper;

export const MAKS_TEGN = 7;

const TILLATTE_TEGN = /^[A-ZÆØÅ0-9 -]+$/;

export const finnSkilttype = (navn: string): Skilttype | null => {
  const normalisert = navn.toLowerCase().replace("æ", "ae");
  return Object.hasOwn(skilttyper, normalisert) ? (normalisert as Skilttype) : null;
};

// Returns null for text that cannot be on a plate, so it never reaches the SVG markup.
export const rensKjennemerke = (tekst: string): string | null => {
  const renset = tekst.trim().toUpperCase();
  if (!TILLATTE_TEGN.test(renset)) {
    return null;
  }
  return renset.slice(0, MAKS_TEGN).trimEnd();
};

export const lagSkilt = (mal: string, skilttype: Skilttype, kjennemerke: string): string => {
  const farger = skilttyper[skilttype];
  const verdier: Record<string, string> = {
    RAMME: farger.ramme,
    BAKGRUNN: farger.bakgrunn,
    FLAGGBAND: farger.flaggband,
    TEKST_FARGE: farger.tekst,
    KJENNEMERKE: kjennemerke,
  };
  return mal.replace(/\{\{(\w+)\}\}/g, (_, navn: string) => verdier[navn]);
};
