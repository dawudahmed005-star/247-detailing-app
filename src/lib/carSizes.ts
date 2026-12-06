// Which of our four sizes a car is, from its make and model.
// Works on what customers type ("bmw x5") and on DVSA's model text ("X5 XDRIVE30D M SPORT").
import type { VehicleTypeId } from "./pricing";

type Size = VehicleTypeId; // "small" | "medium" | "large" | "xl"
type Rule = [RegExp, Size];

const MAKE_ALIASES: Record<string, string> = {
  "MERCEDES-BENZ": "MERCEDES", "MERCEDES BENZ": "MERCEDES", MERC: "MERCEDES", BENZ: "MERCEDES",
  VW: "VOLKSWAGEN", "LANDROVER": "LAND ROVER", "RANGE ROVER": "LAND ROVER", "ROLLS-ROYCE": "ROLLS ROYCE",
  CITROËN: "CITROEN", ŠKODA: "SKODA", "ALFA": "ALFA ROMEO", "ASTON": "ASTON MARTIN", "DS AUTOMOBILES": "DS",
};

// Checked in order; the first match wins. Patterns run on the upper-case model text.
const MODELS: Record<string, Rule[]> = {
  AUDI: [[/^(Q7|Q8|SQ7|SQ8|RSQ8|E-?TRON(?! GT)|Q8 E-?TRON)/, "xl"], [/^(Q5|SQ5|Q6|SQ6|Q4|A6|S6|RS ?6|A7|S7|RS ?7|A8|S8|E-?TRON GT|RS E-?TRON)/, "large"],
    [/^(A1|S1|Q2)/, "medium"], [/^(A3|S3|RS ?3|A4|S4|RS ?4|A5|S5|RS ?5|Q3|SQ3|RS ?Q3|TT|R8)/, "medium"]],
  BMW: [[/^(X5|X6|X7|XM|IX(?![123])|IX ?M60)/, "xl"], [/^(X3|X4|IX3|I5|I7|[5678]\d\d|[5678] ?SERIES|M[58]\b|ALPINA)/, "large"],
    [/^I3\b/, "small"], [/^(X1|X2|IX1|IX2|I4|Z[34]|[1234]\d\d|[1234] ?SERIES|M[1234]\b|M135|M140|M235|M240|M340|M440)/, "medium"]],
  MERCEDES: [[/^(GLE|GLS|G ?\d|G[- ]CLASS|G WAGON|EQE ?SUV|EQS ?SUV|V ?\d|V[- ]CLASS|VITO|SPRINTER|CITAN|X[- ]CLASS|EQV|MARCO)/, "xl"],
    [/^(GLC|GLB|EQB|EQC|E ?\d|E[- ]CLASS|CLS|S ?\d|S[- ]CLASS|EQE|EQS|MAYBACH|AMG GT 4)/, "large"],
    [/^(A ?\d|A[- ]CLASS|B ?\d|B[- ]CLASS|C ?\d|C[- ]CLASS|CLA|CLE|CLK|GLA|EQA|SL|SLK|SLC|AMG GT|AMG ?C|AMG ?A)/, "medium"]],
  VOLKSWAGEN: [[/^(TOUAREG|TRANSPORTER|CARAVELLE|CALIFORNIA|MULTIVAN|ID\.? ?BUZZ|CRAFTER|SHARAN|TOURAN|AMAROK|CADDY)/, "xl"],
    [/^(PASSAT|ARTEON|TIGUAN|ID\.? ?7|ID\.? ?5|TOURAN|ID\.? ?4)/, "large"], [/^(UP|POLO|LUPO|FOX|ID\.? ?2)/, "small"],
    [/^(GOLF|JETTA|BEETLE|SCIROCCO|EOS|CC\b|T-?ROC|T-?CROSS|TAIGO|ID\.? ?3|ID\.? ?5)/, "medium"]],
  FORD: [[/^(TRANSIT|TOURNEO|RANGER|GALAXY|EXPLORER(?! EV)|EDGE|S-?MAX|BRONCO)/, "xl"], [/^(MONDEO|KUGA|MUSTANG MACH|MACH-?E|EXPLORER EV|CAPRI)/, "large"],
    [/^(KA|FIESTA)/, "small"], [/^(FOCUS|PUMA|ECOSPORT|C-?MAX|B-?MAX|MUSTANG|GT\b)/, "medium"]],
  VAUXHALL: [[/^(VIVARO|MOVANO|COMBO LIFE|ZAFIRA LIFE|ZAFIRA|ANTARA)/, "xl"], [/^(INSIGNIA|GRANDLAND)/, "large"],
    [/^(CORSA|ADAM|VIVA|AGILA)/, "small"], [/^(ASTRA|MOKKA|CROSSLAND|FRONTERA|CASCADA|GT ?X|MERIVA|MERIVA)/, "medium"]],
  TOYOTA: [[/^(LAND CRUISER|HILUX|PROACE|ALPHARD|HIGHLANDER|SEQUOIA)/, "xl"], [/^(RAV ?4|CAMRY|BZ4X|PRIUS\+|PRIUS PLUS|AVENSIS|MIRAI|C-?HR\+)/, "large"],
    [/^(AYGO|YARIS(?! CROSS)|IQ)/, "small"], [/^(COROLLA|C-?HR|YARIS CROSS|PRIUS|AURIS|GR86|GT86|SUPRA)/, "medium"]],
  NISSAN: [[/^(X-?TRAIL|NAVARA|PATROL|NV\d|PRIMASTAR|TOWNSTAR|INTERSTAR)/, "xl"], [/^(ARIYA)/, "large"],
    [/^(MICRA|NOTE)/, "small"], [/^(QASHQAI|JUKE|LEAF|370Z|350Z|GT-?R|PULSAR)/, "medium"]],
  KIA: [[/^(SORENTO|EV9|CARNIVAL|SEDONA)/, "xl"], [/^(EV6|STINGER|OPTIMA|PROCEED|EV5)/, "large"],
    [/^(PICANTO|RIO|STONIC|SOUL)/, "small"], [/^(CEE'?D|XCEED|NIRO|EV3|EV4|SPORTAGE)/, "medium"]],
  HYUNDAI: [[/^(SANTA FE|IONIQ ?9|PALISADE)/, "xl"], [/^(TUCSON|IONIQ ?5|IONIQ ?6|NEXO)/, "large"],
    [/^(I10|I20|INSTER|BAYON|GETZ)/, "small"], [/^(I30|IONIQ(?! ?[569])|KONA|VELOSTER|IX20|I40)/, "medium"]],
  PEUGEOT: [[/^(5008|EXPERT|BOXER|TRAVELLER|RIFTER|PARTNER)/, "xl"], [/^(508|3008|E-?3008|408)/, "large"],
    [/^(107|108|206|207|208|E-?208|1007)/, "small"], [/^(308|E-?308|2008|E-?2008|RCZ)/, "medium"]],
  RENAULT: [[/^(ESPACE|GRAND SCENIC|TRAFIC|MASTER|KANGOO|RAFALE)/, "xl"], [/^(AUSTRAL|KOLEOS|TALISMAN|SCENIC)/, "large"],
    [/^(TWINGO|CLIO|ZOE|5\b|R5|4\b|R4)/, "small"], [/^(MEGANE|CAPTUR|ARKANA|KADJAR|SYMBIOSE)/, "medium"]],
  CITROEN: [[/^(BERLINGO|SPACETOURER|DISPATCH|RELAY|C4 GRAND|GRAND C4|C8)/, "xl"], [/^(C5)/, "large"],
    [/^(C1|C2|C3(?! AIRCROSS)|E-?C3|AMI|DS3)/, "small"], [/^(C3 AIRCROSS|C4|E-?C4|DS4)/, "medium"]],
  SKODA: [[/^(KODIAQ|ENYAQ COUPE)/, "xl"], [/^(SUPERB|ENYAQ|ELROQ)/, "large"], [/^(CITIGO|FABIA)/, "small"],
    [/^(OCTAVIA|SCALA|KAMIQ|KAROQ|RAPID|YETI)/, "medium"]],
  SEAT: [[/^(TARRACO|ALHAMBRA)/, "xl"], [/^(MII|IBIZA)/, "small"], [/^(LEON|ARONA|ATECA|TOLEDO)/, "medium"]],
  CUPRA: [[/^(TERRAMAR|TAVASCAN)/, "large"], [/^(BORN|LEON|FORMENTOR|ATECA|RAVAL)/, "medium"]],
  HONDA: [[/^(CR-?V|ZR-?V)/, "large"], [/^(JAZZ|E\b|HONDA E)/, "small"], [/^(CIVIC|HR-?V|INSIGHT|E:NY1|ENY1|S2000|NSX)/, "medium"]],
  MAZDA: [[/^(CX-?60|CX-?80|CX-?90)/, "xl"], [/^(CX-?5|6\b|MAZDA ?6)/, "large"], [/^(2\b|MAZDA ?2)/, "small"],
    [/^(3\b|MAZDA ?3|CX-?3|CX-?30|MX-?5|MX-?30|RX-?8)/, "medium"]],
  VOLVO: [[/^(XC90|EX90|EX ?90)/, "xl"], [/^(XC60|V60|V90|S90|S60|XC70|V70|EX60)/, "large"], [/^(XC40|EX40|C40|EC40|EX30|V40|S40|C30)/, "medium"]],
  "LAND ROVER": [[/(RANGE ROVER SPORT|RANGE ROVER(?! (EVOQUE|VELAR))|DEFENDER|DISCOVERY(?! SPORT)|^SPORT\b|^VOGUE)/, "xl"],
    [/(VELAR|DISCOVERY SPORT|FREELANDER)/, "large"], [/(EVOQUE)/, "large"]],
  JAGUAR: [[/^(F-?PACE|I-?PACE)/, "large"], [/^(XJ|XF)/, "large"], [/^(E-?PACE|XE|F-?TYPE|XK|X-?TYPE)/, "medium"]],
  PORSCHE: [[/^(CAYENNE)/, "xl"], [/^(MACAN|PANAMERA|TAYCAN)/, "large"], [/^(911|CAYMAN|BOXSTER|718|9\d\d)/, "medium"]],
  TESLA: [[/^(MODEL ?X|CYBERTRUCK)/, "xl"], [/^(MODEL ?S|MODEL ?Y)/, "large"], [/^(MODEL ?3|ROADSTER)/, "medium"]],
  MINI: [[/^(COUNTRYMAN|CLUBMAN|ACEMAN)/, "medium"], [/./, "small"]],
  FIAT: [[/^(DOBLO|DUCATO|TALENTO|SCUDO|ULYSSE|QUBO|FIORINO)/, "xl"], [/^(500X|500L|TIPO|600|BRAVO)/, "medium"], [/^(500|PANDA|PUNTO|SEICENTO|GRANDE PUNTO)/, "small"]],
  DACIA: [[/^(JOGGER|BIGSTER)/, "large"], [/^(SANDERO|SPRING|LOGAN)/, "small"], [/^(DUSTER)/, "medium"]],
  SUZUKI: [[/^(ACROSS)/, "large"], [/^(VITARA|S-?CROSS|SX4)/, "medium"], [/^(SWIFT|IGNIS|CELERIO|ALTO|BALENO|JIMNY|SPLASH)/, "small"]],
  MG: [[/^(HS|EHS|MG ?HS)/, "large"], [/^(MG ?3|3\b)/, "small"], [/^(MG ?4|4\b|MG ?5|5\b|ZS|MG ?ZS|CYBERSTER|MG ?S5|S5)/, "medium"]],
  LEXUS: [[/^(RX|LX|GX|LM|TX)/, "xl"], [/^(ES|GS|LS|NX|RZ|LC)/, "large"], [/^(CT|IS|UX|LBX|RC)/, "medium"]],
  "ALFA ROMEO": [[/^(STELVIO)/, "large"], [/^(MITO)/, "small"], [/^(GIULIA|GIULIETTA|TONALE|JUNIOR|4C|BRERA|159)/, "medium"]],
  JEEP: [[/^(GRAND CHEROKEE|WRANGLER|GLADIATOR|COMMANDER)/, "xl"], [/^(CHEROKEE|COMPASS)/, "large"], [/^(AVENGER|RENEGADE)/, "medium"]],
  POLESTAR: [[/^(3|POLESTAR ?3)/, "xl"], [/^(4|POLESTAR ?4)/, "large"], [/^(2|POLESTAR ?2)/, "medium"]],
  BYD: [[/^(TANG)/, "xl"], [/^(SEAL U|SEALION|HAN)/, "large"], [/^(DOLPHIN SURF)/, "small"], [/^(DOLPHIN|ATTO|SEAL)/, "medium"]],
  DS: [[/^(DS ?9|9\b|DS ?7|7\b)/, "large"], [/^(DS ?3|3\b)/, "small"], [/^(DS ?4|4\b)/, "medium"]],
  SMART: [[/^(#5|5\b)/, "large"], [/^(#1|#3|1\b|3\b|FORFOUR)/, "medium"], [/./, "small"]],
  SUBARU: [[/^(OUTBACK|FORESTER|SOLTERRA|LEVORG)/, "large"], [/^(XV|CROSSTREK|IMPREZA|BRZ|WRX)/, "medium"]],
  MITSUBISHI: [[/^(OUTLANDER|SHOGUN|L200)/, "xl"], [/^(ECLIPSE CROSS)/, "large"], [/^(ASX)/, "medium"], [/^(MIRAGE|SPACE STAR|COLT)/, "small"]],
  GENESIS: [[/^(GV80)/, "xl"], [/^(G80|GV70|GV60|G70)/, "large"]],
  BENTLEY: [[/^(BENTAYGA)/, "xl"], [/./, "large"]],
  "ROLLS ROYCE": [[/^(CULLINAN)/, "xl"], [/./, "large"]],
  "ASTON MARTIN": [[/^(DBX)/, "xl"], [/./, "medium"]],
  LAMBORGHINI: [[/^(URUS)/, "xl"], [/./, "medium"]],
  FERRARI: [[/^(PUROSANGUE)/, "xl"], [/^(GTC4|FF\b)/, "large"], [/./, "medium"]],
  MASERATI: [[/^(LEVANTE)/, "xl"], [/^(QUATTROPORTE|GHIBLI|GRECALE)/, "large"], [/./, "medium"]],
  MCLAREN: [[/./, "medium"]], LOTUS: [[/^(ELETRE)/, "xl"], [/^(EMEYA)/, "large"], [/./, "medium"]],
  ABARTH: [[/./, "small"]], CHEVROLET: [[/^(CAPTIVA|TAHOE|SUBURBAN)/, "xl"], [/^(SPARK|AVEO|MATIZ)/, "small"], [/./, "medium"]],
};

const ESTATE = /\b(ESTATE|TOURING|AVANT|SPORTS ?TOURER|SW|SPORTBRAKE|SHOOTING ?BRAKE|ALLTRACK|VARIANT|KOMBI|COMBI|SPORTSWAGON|TOURER|ESTATE CAR|CROSS COUNTRY|CROSS TURISMO|SPORT TURISMO)\b/;
const VAN = /\b(VAN|PANEL VAN|LWB|SWB|CREW CAB|DOUBLE CAB|PICK-?UP|MINIBUS)\b/;
const ORDER: Size[] = ["small", "medium", "large", "xl"];
const up = (s: string) => s.toUpperCase().replace(/\s+/g, " ").trim();

export function normaliseMake(make: string) {
  const m = up(make).replace(/\./g, "");
  return MAKE_ALIASES[m] ?? m;
}

export type SizeMatch = { size: Size; sure: boolean; why: string };

/** The size band for a make and model, or null if we don't know the car. */
export function sizeForCar(make: string, model: string): SizeMatch | null {
  const mk = normaliseMake(make);
  let md = up(model).replace(/[“”"]/g, "");
  if (!mk || !md) return null;
  // People often type the make into the model box too ("BMW X5") or "Range Rover" as a make.
  if (md.startsWith(mk + " ")) md = md.slice(mk.length + 1);
  if (up(make).startsWith("RANGE ROVER")) md = up(make) + " " + md;
  const rules = MODELS[mk];
  if (!rules) return null;
  const hit = rules.find(([re]) => re.test(md));
  if (!hit) return null;
  let size = hit[1];
  let why = "";
  if (VAN.test(md)) { size = "xl"; why = "van"; }
  else if (ESTATE.test(md) && ORDER.indexOf(size) < 2) { size = "large"; why = "estate"; }
  return { size, sure: true, why };
}

export const KNOWN_MAKES = Object.keys(MODELS).sort();

/** Adjusts (or, for cars we don't list, decides) the size from the body type a plate lookup gives. */
export function sizeFromBody(bySize: Size | null, body: string): Size | null {
  const b = up(body);
  if (!b) return bySize;
  if (/(MPV|MINIBUS|PANEL VAN|\bVAN\b|PICK-?UP|CAMPER|MOTOR CARAVAN|LIGHT 4X4 UTILITY|BOX)/.test(b)) return "xl";
  if (/(ESTATE|TOURER|SHOOTING BRAKE)/.test(b)) return bySize && ORDER.indexOf(bySize) > 1 ? bySize : "large";
  if (bySize) return bySize;
  if (/(SUV|4X4|OFF.?ROAD|CROSSOVER)/.test(b)) return "large";
  if (/(HATCH|SALOON|COUPE|CONVERTIBLE|CABRIOLET|ROADSTER|LIMOUSINE|SPORTS)/.test(b)) return "medium";
  return null;
}
