/**
 * The traditional tables a china is read from (avakahada). They are fixed lookups
 * by nakshatra, pada and Moon rashi, not calculations. Entered from common
 * knowledge; to be checked against a printed source.
 */

// Name syllables for the four padas of each nakshatra, Ashwini first.
const syllables = (
  "चू चे चो ला,ली लू ले लो,अ ई उ ए,ओ वा वी वू,वे वो का की,कु घ ङ छ,के को हा ही,हु हे हो डा,डी डू डे डो," +
  "मा मी मू मे,मो टा टी टू,टे टो पा पी,पू ष ण ठ,पे पो रा री,रू रे रो ता,ती तू ते तो,ना नी नू ने,नो या यी यू," +
  "ये यो भा भी,भू धा फा ढा,भे भो जा जी,खी खू खे खो,गा गी गू गे,गो सा सी सू,से सो दा दी,दू थ झ ञ,दे दो चा ची"
)
  .split(",")
  .map((row) => row.split(" "));

// The values below are keys of the `gana`, `nadi`, `animals`, `lords`, `varna`, `ritu` and `ayana` messages.
const ganaGroups = ["deva", "manushya", "rakshasa"] as const;
// One digit per nakshatra, indexing ganaGroups.
const gana = "012101002211020202211022110".split("").map(Number);

const nadiNames = ["adi", "madhya", "antya"] as const;
const nadi = (nakshatra: number) => nadiNames[[0, 1, 2, 2, 1, 0][(nakshatra - 1) % 6]];

const yoni = [
  "horse", "elephant", "sheep", "snake", "snake", "dog", "cat", "sheep", "cat", "rat", "rat", "cow", "buffalo", "tiger",
  "buffalo", "tiger", "deer", "deer", "dog", "monkey", "mongoose", "monkey", "lion", "horse", "lion", "cow", "elephant",
] as const;

// By rashi, Mesha first.
const rashiLords = [
  "mars", "venus", "mercury", "moon", "sun", "mercury", "venus", "mars", "jupiter", "saturn", "saturn", "jupiter",
] as const;
const varnas = ["kshatriya", "vaishya", "shudra", "brahmin"] as const;

export function avakahada(nakshatra: number, pada: number, rashi: number) {
  return {
    syllable: syllables[nakshatra - 1][pada - 1],
    gana: ganaGroups[gana[nakshatra - 1]],
    yoni: yoni[nakshatra - 1],
    nadi: nadi(nakshatra),
    varna: varnas[(rashi - 1) % 4],
    lord: rashiLords[rashi - 1],
  };
}

/** Season and half-year by the sidereal Sun's rashi, 1 is Mesha. */
const seasons = ["vasanta", "grishma", "varsha", "sharad", "hemanta", "shishira"] as const;
export const ritu = (sunRashi: number) => seasons[Math.floor((sunRashi % 12) / 2)];

export const ayana = (sunRashi: number) => (sunRashi >= 4 && sunRashi <= 9 ? "south" : "north");

/** Houses counted from the Moon's rashi, for the chandra kundali. */
export const fromMoon = (grahas: { id: number; rashi: { id: number } }[], moonRashi: number) =>
  grahas.map((g) => ({ id: g.id, house: ((g.rashi.id - moonRashi + 12) % 12) + 1 }));

// The eight classes (varga) by the first letter of the name syllable.
const vargas = [
  ["अआइईउऊएऐओऔ", "garuda"],
  ["कखगघङ", "cat"],
  ["चछजझञ", "lion"],
  ["टठडढण", "dog"],
  ["तथदधन", "snake"],
  ["पफबभम", "rat"],
  ["यरलव", "deer"],
  ["शषसह", "sheep"],
] as const;

export const varga = (syllable: string) => vargas.find(([letters]) => letters.includes(syllable[0]))![1];

/** Whole degrees, minutes and seconds, never rounding up. */
export function dms(degrees: number) {
  const seconds = Math.floor(degrees * 3600);
  return [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60] as const;
}
