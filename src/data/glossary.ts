/**
 * Hand-written ingredient dictionary. Entries describe what an ingredient is and what it is commonly used for.
 * They are neutral general information, not health advice. Matching is whole-word keyword matching only,
 * so anything not listed here is reported as unavailable rather than guessed.
 * Additive numbers follow the Codex International Numbering System (INS).
 */
export interface GlossaryEntry {
  id: string;
  name: string;
  /** INS number, for additives */
  code?: string;
  keywords: string[];
  /** match the whole ingredient text instead of a word inside it */
  exact?: boolean;
  bn: string;
  explainBn: string;
  explainEn: string;
  purpose: string;
  usedIn: string;
}

type Row = [
  id: string,
  name: string,
  code: string,
  keywords: string,
  bn: string,
  explainBn: string,
  explainEn: string,
  purpose: string,
  usedIn: string,
  exact?: boolean,
];

const ROWS: Row[] = [
  ["msg", "Monosodium glutamate (MSG)", "621", "monosodium glutamate|msg", "মনোসোডিয়াম গ্লুটামেট (এমএসজি)", "স্বাদ বাড়ানোর উপাদান। এতে সোডিয়াম থাকে।", "The sodium salt of glutamic acid, an amino acid.", "Flavour enhancer", "Instant noodle seasoning, savoury snacks, soups"],
  ["citric", "Citric acid", "330", "citric acid", "সাইট্রিক অ্যাসিড", "লেবুজাতীয় ফলে থাকা একটি অ্যাসিড। খাবারে টক স্বাদ দেয়।", "An acid found naturally in citrus fruit.", "Acidity regulator; adds sourness", "Fruit drinks, candies, snack mixes"],
  ["lecithin", "Lecithin", "322", "lecithin|lecithins", "লেসিথিন", "তেল ও পানি মিশিয়ে রাখতে সাহায্য করে। সয়া, সূর্যমুখী বা ডিম থেকে আসতে পারে; লেবেলে উৎস দেখুন।", "A mixture of fatty substances, often from soy, sunflower or egg. Check the label for the source.", "Emulsifier", "Chocolate, biscuits, spreads"],
  ["benzoate", "Sodium benzoate", "211", "sodium benzoate", "সোডিয়াম বেনজোয়েট", "ছত্রাক ও জীবাণুর বৃদ্ধি ধীর করার সংরক্ষণকারী।", "The sodium salt of benzoic acid.", "Preservative that slows microbial growth", "Soft drinks, fruit drinks, sauces, pickles"],
  ["mdg", "Mono- and diglycerides of fatty acids", "471", "mono- and diglycerides|mono and diglycerides|monoglycerides|diglycerides", "মনো- ও ডাই-গ্লিসারাইড", "তেল-পানি মিশিয়ে রাখে। উদ্ভিজ্জ বা প্রাণিজ চর্বি থেকে তৈরি হতে পারে; শুধু নাম দেখে উৎস বোঝা যায় না।", "Made from fats, which may be of plant or animal origin. The name alone does not show the source.", "Emulsifier", "Bread, cakes, ice cream, margarine"],
  ["hvp", "Hydrolysed vegetable protein", "", "hydrolysed vegetable protein|hydrolyzed vegetable protein|hvp", "হাইড্রোলাইজড ভেজিটেবল প্রোটিন", "উদ্ভিজ্জ প্রোটিন ভেঙে তৈরি স্বাদের উপাদান। সয়া বা গম থেকে হতে পারে।", "Plant protein broken down into smaller parts, often from soy or wheat.", "Savoury flavouring", "Seasonings, soups, noodles"],
  ["yeast", "Yeast extract", "", "yeast extract", "ইস্ট এক্সট্র্যাক্ট", "খামির থেকে তৈরি স্বাদের উপাদান।", "A flavouring made from yeast.", "Adds a savoury taste", "Crackers, seasonings, soups"],
  ["malto", "Maltodextrin", "", "maltodextrin", "মল্টোডেক্সট্রিন", "স্টার্চ থেকে তৈরি শর্করা।", "A carbohydrate made from starch.", "Adds body; carries flavours", "Seasoning powders, drink mixes"],
  ["tbhq", "TBHQ (tertiary butylhydroquinone)", "319", "tbhq", "টিবিএইচকিউ", "তেল-চর্বিতে টক গন্ধ আসা ধীর করে।", "A synthetic antioxidant.", "Slows oils and fats going rancid", "Frying oils, crackers, instant noodles"],
  ["sodbicarb", "Sodium bicarbonate", "500(ii)", "sodium bicarbonate|baking soda", "সোডিয়াম বাইকার্বোনেট (বেকিং সোডা)", "বেক করার সময় খাবার ফোলাতে সাহায্য করে।", "Commonly called baking soda.", "Raising agent", "Biscuits, cakes"],
  ["ambicarb", "Ammonium bicarbonate", "503(ii)", "ammonium bicarbonate", "অ্যামোনিয়াম বাইকার্বোনেট", "বেক করা খাবার ফোলানোর উপাদান।", "A leavening salt that breaks down into gases during baking.", "Raising agent", "Crisp biscuits and crackers"],
  ["sucralose", "Sucralose", "955", "sucralose", "সুক্রালোজ", "চিনির বদলে ব্যবহৃত মিষ্টিকারক।", "A sweetener made from sucrose by changing its structure.", "Sweetener", "Sugar-free drinks, table-top sweeteners"],
  ["acek", "Acesulfame potassium", "950", "acesulfame potassium|acesulfame k|acesulfame", "অ্যাসেসালফেম পটাশিয়াম", "চিনির বদলে ব্যবহৃত মিষ্টিকারক।", "A synthetic sweetener, often used with other sweeteners.", "Sweetener", "Soft drinks, desserts, chewing gum"],
  ["aspartame", "Aspartame", "951", "aspartame", "অ্যাসপার্টেম", "চিনির বদলে ব্যবহৃত মিষ্টিকারক। এটি ফিনাইল-অ্যালানিনের উৎস।", "A sweetener that is a source of phenylalanine.", "Sweetener", "Diet drinks, chewing gum"],
  ["caramel", "Caramel colour", "150", "caramel colour|caramel color", "ক্যারামেল রং", "শর্করা গরম করে তৈরি বাদামি রং।", "A brown colouring made by heating carbohydrates.", "Colouring", "Colas, sauces, seasonings"],
  ["pectin", "Pectin", "440", "pectin", "পেকটিন", "ফল থেকে পাওয়া ঘনকারক উপাদান।", "A fibre obtained from fruit.", "Thickener and gelling agent", "Jams, jellies, fruit drinks"],
  ["stabiliser", "Stabiliser (type not specified)", "", "stabiliser|stabilizer", "স্ট্যাবিলাইজার", "খাবারের গঠন একরকম রাখে। নির্দিষ্ট কোন উপাদান তা এখানে বলা নেই।", "A class of ingredient. The specific substance is not named.", "Keeps texture even", "Yoghurt, ice cream, drinks"],
  ["culture", "Starter culture", "", "starter culture|lactic culture|lactic cultures|live culture", "দই তৈরির কালচার", "দুধ জমিয়ে দই বানাতে ব্যবহৃত ব্যাকটেরিয়া।", "Bacteria that turn milk into yoghurt.", "Fermentation", "Yoghurt, cheese"],
  ["milkpowder", "Milk powder / milk solids", "", "skimmed milk powder|milk powder|milk solids", "গুঁড়া দুধ / দুধের কঠিন অংশ", "পানি সরিয়ে শুকানো দুধের উপাদান।", "Dried components of milk.", "Adds dairy taste and body", "Biscuits, chocolate, desserts"],
  ["milk", "Milk", "", "full cream milk|milk", "দুধ", "দুধ।", "Milk from dairy animals.", "Main dairy ingredient", "Milk drinks, yoghurt, sweets"],
  ["cocoa", "Cocoa powder", "", "cocoa", "কোকো", "কোকো বীজ থেকে তৈরি গুঁড়া।", "Powder made from cocoa beans.", "Chocolate flavour and colour", "Chocolate biscuits, drinks"],
  ["malt", "Malt extract", "", "malt extract", "মল্ট নির্যাস", "অঙ্কুরিত শস্য (সাধারণত যব) থেকে তৈরি নির্যাস।", "An extract of sprouted grain, usually barley.", "Adds sweetness and flavour", "Biscuits, malted drinks"],
  ["bran", "Wheat bran", "", "wheat bran", "গমের কুঁড়া", "গমের দানার বাইরের স্তর।", "The outer layer of the wheat grain.", "Adds texture and fibre", "Biscuits, cereals"],
  ["wholewheat", "Wholewheat flour", "", "wholewheat flour|wholewheat|whole wheat", "পুরো দানার আটা", "পুরো গমের দানা পিষে তৈরি আটা।", "Flour milled from the whole wheat grain.", "Base of dough", "Bread, biscuits"],
  ["flour", "Wheat flour", "", "wheat flour|maida|refined flour", "ময়দা / গমের আটা", "গম পিষে তৈরি আটা।", "Flour milled from wheat.", "Base of dough", "Biscuits, noodles, bread"],
  ["besan", "Chickpea flour (besan)", "", "chickpea flour|chickpea|besan|gram flour", "বেসন", "ছোলা পিষে তৈরি আটা।", "Flour ground from chickpeas.", "Base of batters and dough", "Chanachur, fried snacks"],
  ["lentil", "Lentils", "", "lentil|lentils", "ডাল", "ডালের দানা।", "Pulses, often fried for snacks.", "Adds crunch", "Snack mixes"],
  ["chira", "Rice flakes (chira)", "", "rice flakes|chira", "চিড়া", "ধান থেকে তৈরি চ্যাপ্টা চাল।", "Flattened rice.", "Adds crunch", "Snack mixes"],
  ["starch", "Starch", "", "maize starch|corn starch|potato starch", "স্টার্চ (মাড়)", "ভুট্টা বা আলু থেকে পাওয়া স্টার্চ।", "Starch from maize or potato.", "Thickener; adds crispness", "Crackers, sauces"],
  ["potato", "Potato", "", "potato", "আলু", "আলু।", "A root vegetable.", "Main ingredient", "Chips, crackers", true],
  ["palm", "Palm oil", "", "palm oil", "পাম তেল", "পাম ফল থেকে পাওয়া ভোজ্য তেল।", "An edible oil from the fruit of the oil palm.", "Frying and baking fat", "Biscuits, noodles, snacks"],
  ["vegoil", "Vegetable oil", "", "vegetable oil|soybean oil", "উদ্ভিজ্জ তেল", "গাছ বা বীজ থেকে পাওয়া তেল।", "Oil from plants or seeds.", "Frying and cooking fat", "Chanachur, snacks"],
  ["syrup", "Invert sugar / glucose syrup", "", "invert sugar syrup|invert sugar|glucose syrup|corn syrup", "ইনভার্ট চিনি / গ্লুকোজ সিরাপ", "মিষ্টি সিরাপ।", "Sweet syrups made from sugar or starch.", "Sweetness and softness", "Biscuits, candies"],
  ["sugar", "Sugar", "", "sugar", "চিনি", "সাধারণ চিনি।", "Sucrose, usually from cane or beet.", "Sweetener", "Biscuits, drinks, sweets", true],
  ["salt", "Salt", "", "salt", "লবণ", "সাধারণ লবণ (সোডিয়াম ক্লোরাইড)।", "Sodium chloride.", "Seasoning and preservation", "Most savoury foods", true],
  ["spices", "Spices", "", "spices|spice|chilli|cumin|turmeric", "মসলা", "মরিচ, জিরা, হলুদের মতো মসলা।", "Plant-based seasonings such as chilli, cumin and turmeric.", "Aroma, colour and heat", "Snacks, noodle seasoning"],
  ["chicken", "Chicken flavour", "", "chicken flavour|chicken flavor", "চিকেন ফ্লেভার", "মুরগির স্বাদ আনার মিশ্রণ। আসল মাংস আছে কি না লেবেলে দেখুন।", "A seasoning giving a chicken taste. The name does not show whether it contains chicken.", "Flavouring", "Instant noodles"],
  ["mango", "Mango pulp", "", "mango pulp", "আমের পাল্প", "আম থেকে তৈরি ঘন মিশ্রণ।", "Mashed mango flesh.", "Fruit content and flavour", "Mango drinks"],
  ["carbwater", "Carbonated water", "", "carbonated water", "গ্যাসযুক্ত পানি", "কার্বন ডাই-অক্সাইড মেশানো পানি।", "Water with dissolved carbon dioxide.", "Base of fizzy drinks", "Soft drinks"],
  ["water", "Water", "", "water", "পানি", "পানি।", "Water.", "Base or solvent", "Drinks", true],
  ["flavour", "Flavouring (type not specified)", "", "artificial flavour|natural flavour|artificial flavor|natural flavor", "ফ্লেভার (স্বাদ-গন্ধের উপাদান)", "ঘ্রাণ বা স্বাদের জন্য দেওয়া হয়। নির্দিষ্ট উপাদান বলা নেই।", "A class of ingredient. The specific substances are not named.", "Adds smell or taste", "Drinks, biscuits"],
];

export const GLOSSARY: GlossaryEntry[] = ROWS.map(
  ([id, name, code, keywords, bn, explainBn, explainEn, purpose, usedIn, exact]) => ({
    id,
    name,
    code: code || undefined,
    keywords: keywords.split("|"),
    bn,
    explainBn,
    explainEn,
    purpose,
    usedIn,
    exact,
  }),
);

const BN_DIGITS = "০১২৩৪৫৬৭৮৯";
export function normaliseText(s: string): string {
  return s
    .toLowerCase()
    .replace(/[০-৯]/g, (d) => String(BN_DIGITS.indexOf(d)))
    .trim();
}

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
export const hasWord = (text: string, word: string) => new RegExp(`(^|[^a-z0-9])${esc(word)}($|[^a-z0-9])`).test(text);

/** Matches "INS 621", "E621", "E-330", or a bare number in brackets such as "(621)". Percentages never match. */
function hasCode(text: string, code: string): boolean {
  const c = esc(code);
  return new RegExp(`(\\b(ins|e)[\\s.-]?${c}(?![0-9])|[(\\[]\\s*${c}\\s*[)\\]]|^${c}$)`).test(text);
}

/** Every dictionary entry named in one ingredient line, so "(sodium bicarbonate, ammonium bicarbonate)" gives two. */
export function findIngredients(ingredient: string): GlossaryEntry[] {
  let text = normaliseText(ingredient);
  const out: GlossaryEntry[] = [];
  for (const e of GLOSSARY) {
    const word = e.keywords.find((k) => (e.exact ? text === k : hasWord(text, k)));
    if (word || (e.code && hasCode(text, e.code.replace(/\(.*/, "")))) {
      out.push(e);
      // remove the matched words so "milk powder" is not also reported as "milk"
      if (word) for (const k of e.keywords) text = text.split(k).join(" ");
    }
  }
  return out;
}

export function searchGlossary(query: string): GlossaryEntry[] {
  const q = normaliseText(query);
  if (!q) return GLOSSARY;
  const code = q.match(/^(?:ins|e)?[\s.-]?(\d{3,4})$/)?.[1];
  return GLOSSARY.filter((e) =>
    code
      ? e.code?.startsWith(code)
      : [e.name, e.bn, e.purpose, ...e.keywords].join(" ").toLowerCase().includes(q),
  );
}
