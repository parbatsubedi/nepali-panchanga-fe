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

const ganaGroups = ["देव", "मनुष्य", "राक्षस"];
// One digit per nakshatra, indexing ganaGroups.
const gana = "012101002211020202211022110".split("").map(Number);

const nadiNames = ["आदि", "मध्य", "अन्त्य"];
const nadi = (nakshatra: number) => nadiNames[[0, 1, 2, 2, 1, 0][(nakshatra - 1) % 6]];

const yoni = (
  "अश्व गज मेष सर्प सर्प श्वान मार्जार मेष मार्जार मूषक मूषक गौ महिष व्याघ्र महिष व्याघ्र मृग मृग श्वान वानर " +
  "नकुल वानर सिंह अश्व सिंह गौ गज"
).split(" ");

// By rashi, Mesha first.
const rashiLords = "मंगल शुक्र बुध चन्द्र सूर्य बुध शुक्र मंगल बृहस्पति शनि शनि बृहस्पति".split(" ");
const varnas = ["क्षत्रिय", "वैश्य", "शूद्र", "ब्राह्मण"];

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
export const ritu = (sunRashi: number) =>
  ["वसन्त", "ग्रीष्म", "वर्षा", "शरद्", "हेमन्त", "शिशिर"][Math.floor((sunRashi % 12) / 2)];

export const ayana = (sunRashi: number) => (sunRashi >= 4 && sunRashi <= 9 ? "दक्षिणायन" : "उत्तरायण");

/** Houses counted from the Moon's rashi, for the chandra kundali. */
export const fromMoon = (grahas: { id: number; rashi: { id: number } }[], moonRashi: number) =>
  grahas.map((g) => ({ id: g.id, house: ((g.rashi.id - moonRashi + 12) % 12) + 1 }));

// The eight classes (varga) by the first letter of the name syllable.
const vargas: [string, string][] = [
  ["अआइईउऊएऐओऔ", "गरुड"],
  ["कखगघङ", "मार्जार"],
  ["चछजझञ", "सिंह"],
  ["टठडढण", "श्वान"],
  ["तथदधन", "सर्प"],
  ["पफबभम", "मूषक"],
  ["यरलव", "मृग"],
  ["शषसह", "मेष"],
];

export const varga = (syllable: string) => vargas.find(([letters]) => letters.includes(syllable[0]))?.[1] ?? "";

/** Whole degrees, minutes and seconds, never rounding up. */
export function dms(degrees: number) {
  const seconds = Math.floor(degrees * 3600);
  return [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60] as const;
}

/** The ghata (unlucky) tithis, weekday, nakshatra, lagna and Moon rashi of each birth rashi, Mesha first. */
const ghataTable = [
  "१,६,११ आइत मघा मेष मेष",
  "५,१०,१५ शनि हस्त वृष कन्या",
  "२,७,१२ सोम स्वाती कर्कट कुम्भ",
  "२,७,१२ बुध अनुराधा तुला सिंह",
  "३,८,१३ शनि मूल मकर मकर",
  "५,१०,१५ शनि श्रवण मीन मिथुन",
  "४,९,१४ बिही शतभिषा कन्या धनु",
  "१,६,११ शुक्र रेवती वृश्चिक वृष",
  "३,८,१३ शुक्र भरणी धनु मीन",
  "४,९,१४ मंगल रोहिणी कुम्भ सिंह",
  "३,८,१३ बिही आर्द्रा मिथुन धनु",
  "५,१०,१५ शुक्र आश्लेषा सिंह कुम्भ",
];

export function ghata(rashi: number) {
  const [tithis, weekday, nakshatra, lagna, moon] = ghataTable[rashi - 1].split(" ");
  return { tithis, weekday, nakshatra, lagna, moon };
}

/** The graha that rules a nakshatra, 1 is Ashwini. */
export const nakshatraLord = (nakshatra: number) =>
  ["केतु", "शुक्र", "सूर्य", "चन्द्र", "मंगल", "राहु", "बृहस्पति", "शनि", "बुध"][(nakshatra - 1) % 9];

/** Years, months and days between two instants, a year being the dasha's 365.25 days. */
export function span(from: string, to: string) {
  const total = (Date.parse(to) - Date.parse(from)) / 86_400_000;
  const years = Math.floor(total / 365.25 + 1e-4);
  const rest = Math.max(0, total - years * 365.25);
  const months = Math.floor(rest / 30.4375 + 1e-4);
  return [years, months, Math.floor(Math.max(0, rest - months * 30.4375) + 0.5)] as const;
}

/** Clock time by the Sun at the place: four minutes for each degree from Nepal's meridian, 86°15′. */
export function localMeanTime(clock: string, longitude: number) {
  const [h, m] = clock.split(":").map(Number);
  const total = (((h * 60 + m + Math.round((longitude - 86.25) * 4)) % 1440) + 1440) % 1440;
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}
