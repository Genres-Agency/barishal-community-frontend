/**
 * Places worth visiting in and around Barishal.
 * Photos are self-hosted copies (960px) from Wikimedia Commons; each carries its author and licence,
 * which must stay visible wherever the photo is shown (CC BY / CC BY-SA).
 * Distances are approximate road distances from the city centre (Sadar Road).
 */

export type Place = {
  id: string;
  nameBn: string;
  nameEn: string;
  kindBn: string;
  kindEn: string;
  areaBn: string;
  areaEn: string;
  distanceKm: number; // 0 = inside the city
  aboutBn: string;
  aboutEn: string;
  bestBn: string;
  bestEn: string;
  /** Google Maps search query */
  mapQuery: string;
  /** Internal link (e.g. transit planner) when the site has more on it */
  href?: string;
  image: {
    src: string;
    width: number;
    height: number;
    author: string;
    license: string;
    sourceUrl: string;
  };
};

export const PLACES: Place[] = [
  {
    id: "durga-sagar",
    nameBn: "দুর্গাসাগর দিঘি",
    nameEn: "Durga Sagar",
    kindBn: "ঐতিহাসিক দিঘি",
    kindEn: "Historic lake",
    areaBn: "মাধবপাশা, বাবুগঞ্জ",
    areaEn: "Madhabpasha, Babuganj",
    distanceKm: 12,
    aboutBn:
      "১৭৮০ সালে চন্দ্রদ্বীপের রাজা শিবনারায়ণ রানী দুর্গাবতীর নামে এই দিঘি খনন করান। মাঝখানে গাছে ঢাকা দ্বীপ, পাড় ঘিরে হাঁটার পথ; শীতে অতিথি পাখি আসে।",
    aboutEn:
      "Dug in 1780 by Raja Shiva Narayan of Chandradwip and named after Rani Durgavati. A wooded island sits in the middle, with a walking path round the banks; migratory birds arrive in winter.",
    bestBn: "শীতকাল, বিকেল",
    bestEn: "Winter afternoons",
    mapQuery: "Durga Sagar Dighi, Madhabpasha, Barishal",
    image: {
      src: "/places/durga-sagar.jpg",
      width: 960,
      height: 541,
      author: "Mamunurrashidkazi",
      license: "CC BY-SA 4.0",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Durga_Sagor_Dighi_at_Madhabpasha,_Barisal.jpg",
    },
  },
  {
    id: "guthia",
    nameBn: "গুঠিয়া মসজিদ",
    nameEn: "Guthia Mosque",
    kindBn: "মসজিদ কমপ্লেক্স",
    kindEn: "Mosque complex",
    areaBn: "গুঠিয়া, উজিরপুর",
    areaEn: "Guthia, Wazirpur",
    distanceKm: 22,
    aboutBn:
      "বাইতুল আমান জামে মসজিদ কমপ্লেক্স, ২০০৩ থেকে ২০০৬ সালে নির্মিত। সামনে বড় দিঘি, ফুলের বাগান আর উঁচু মিনার; সন্ধ্যার আলোয় সবচেয়ে সুন্দর দেখায়।",
    aboutEn:
      "The Baitul Aman Jame Masjid complex, built between 2003 and 2006. A large pond, flower gardens and a tall minaret; it is at its best when lit up in the evening.",
    bestBn: "বিকেল থেকে সন্ধ্যা",
    bestEn: "Late afternoon to dusk",
    mapQuery: "Guthia Mosque, Wazirpur, Barishal",
    image: {
      src: "/places/guthia.jpg",
      width: 960,
      height: 683,
      author: "Abdulmominbd",
      license: "CC BY-SA 4.0",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Guthia_Mosque_Barisal.jpg",
    },
  },
  {
    id: "kirtankhola",
    nameBn: "কীর্তনখোলা নদী ও লঞ্চঘাট",
    nameEn: "Kirtankhola river & launch ghat",
    kindBn: "নদীর পাড়",
    kindEn: "Riverside",
    areaBn: "নদী বন্দর, বরিশাল শহর",
    areaEn: "River port, city",
    distanceKm: 0,
    aboutBn:
      "বরিশালের প্রাণ এই নদী। সন্ধ্যায় ঘাট থেকে ঢাকাগামী বড় বড় লঞ্চ একে একে ছাড়ে; নদীর পাড়ে বসে চা খাওয়া শহরের পুরোনো অভ্যাস।",
    aboutEn:
      "The river is the heart of Barishal. In the evening the big Dhaka-bound launches pull out one by one; tea on the bank is an old city habit.",
    bestBn: "সন্ধ্যা ৬টা থেকে ৯টা",
    bestEn: "6 pm to 9 pm",
    mapQuery: "Barishal River Port",
    href: "/transit?tab=launches",
    image: {
      src: "/places/kirtankhola.jpg",
      width: 960,
      height: 540,
      author: "Lonely Explorer",
      license: "CC BY-SA 4.0",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Barisal_River_Port_and_Kirtankhola_river,_Bangladesh.jpg",
    },
  },
  {
    id: "oxford-mission",
    nameBn: "অক্সফোর্ড মিশন চার্চ",
    nameEn: "Oxford Mission Church",
    kindBn: "ঐতিহাসিক গির্জা",
    kindEn: "Historic church",
    areaBn: "বগুড়া রোড, বরিশাল শহর",
    areaEn: "Bagura Road, city",
    distanceKm: 0,
    aboutBn:
      "বিংশ শতকের শুরুতে অক্সফোর্ড মিশনের তৈরি লাল ইটের এপিফানি গির্জা। উঁচু খিলান, শান্ত প্রাঙ্গণ আর পুকুর; ভেতরে ঢুকতে মিশনের অনুমতি নিতে হয়।",
    aboutEn:
      "The red-brick Church of the Epiphany, built by the Oxford Mission in the early 1900s. Tall arches, a quiet compound and a pond; ask the mission before going inside.",
    bestBn: "সকাল",
    bestEn: "Morning",
    mapQuery: "Oxford Mission Church, Barishal",
    image: {
      src: "/places/oxford-mission.jpg",
      width: 960,
      height: 641,
      author: "Lonely Explorer",
      license: "CC BY 4.0",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Oxford_Mission_Church_Barisal.jpg",
    },
  },
  {
    id: "bibir-pukur",
    nameBn: "বিবির পুকুর",
    nameEn: "Bibir Pukur",
    kindBn: "শহরের পুকুর",
    kindEn: "City pond",
    areaBn: "সদর রোড, বরিশাল শহর",
    areaEn: "Sadar Road, city",
    distanceKm: 0,
    aboutBn:
      "শহরের ঠিক মাঝখানে উনিশ শতকের পুরোনো পুকুর, জিন্নাত বিবির নামে পরিচিত। চারপাশে হাঁটার পথ; রাতে আলো জ্বললে জায়গাটা জমে ওঠে।",
    aboutEn:
      "A 19th-century pond right in the city centre, known by the name of Jinnat Bibi. A walking path runs around it, and it comes alive when the lights go on at night.",
    bestBn: "সন্ধ্যার পর",
    bestEn: "After dark",
    mapQuery: "Bibir Pukur, Barishal",
    image: {
      src: "/places/bibir-pukur.jpg",
      width: 960,
      height: 638,
      author: "Lonely Explorer",
      license: "CC BY-SA 4.0",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Bibir_Pukur_Barisal_at_night.jpg",
    },
  },
  {
    id: "lakutia",
    nameBn: "লাকুটিয়া জমিদার বাড়ি",
    nameEn: "Lakutia Zamindar Bari",
    kindBn: "জমিদার বাড়ি",
    kindEn: "Zamindar house",
    areaBn: "লাকুটিয়া, বাবুগঞ্জ রোড",
    areaEn: "Lakutia, Babuganj Road",
    distanceKm: 8,
    aboutBn:
      "পুরোনো জমিদার বাড়ি, পাশে মঠ, সমাধি আর বড় দিঘি। ভবন জীর্ণ, তবে ছবি তোলা ও বিকেলের হাঁটার জন্য শহরের কাছের ভালো জায়গা।",
    aboutEn:
      "An old zamindar house with temples, tombs and a large pond beside it. The building is crumbling, but it is a good spot near the city for photos and an afternoon walk.",
    bestBn: "বিকেল",
    bestEn: "Afternoon",
    mapQuery: "Lakutia Zamindar Bari, Barishal",
    image: {
      src: "/places/lakutia.jpg",
      width: 960,
      height: 720,
      author: "ANKAN",
      license: "CC BY-SA 4.0",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Lakutia_Zamindar_Bari_-_Front_View_(6).jpg",
    },
  },
  {
    id: "bhimruli",
    nameBn: "ভীমরুলি ভাসমান পেয়ারা হাট",
    nameEn: "Bhimruli floating guava market",
    kindBn: "ভাসমান হাট",
    kindEn: "Floating market",
    areaBn: "ভীমরুলি, ঝালকাঠি",
    areaEn: "Bhimruli, Jhalokathi",
    distanceKm: 35,
    aboutBn:
      "খালের ওপর নৌকায় নৌকায় পেয়ারা বেচাকেনা হয়। নৌকা ভাড়া করে বাগান আর খাল ঘুরে দেখা যায়; ভোরে গেলে হাট সবচেয়ে জমজমাট।",
    aboutEn:
      "Guavas are bought and sold boat to boat on the canal. You can hire a boat to tour the orchards and canals; the market is busiest early in the morning.",
    bestBn: "জুলাই–সেপ্টেম্বর, সকাল",
    bestEn: "July–September, mornings",
    mapQuery: "Bhimruli Floating Guava Market, Jhalokathi",
    image: {
      src: "/places/bhimruli.jpg",
      width: 960,
      height: 720,
      author: "Lonely Explorer",
      license: "CC BY-SA 4.0",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Bhimruli_Floating_Guava_Market,_Jhalokathi,_Barisal.jpg",
    },
  },
  {
    id: "kuakata",
    nameBn: "কুয়াকাটা সমুদ্রসৈকত",
    nameEn: "Kuakata sea beach",
    kindBn: "সমুদ্রসৈকত",
    kindEn: "Sea beach",
    areaBn: "কলাপাড়া, পটুয়াখালী",
    areaEn: "Kalapara, Patuakhali",
    distanceKm: 110,
    aboutBn:
      "একই সৈকত থেকে সূর্যোদয় আর সূর্যাস্ত দুটোই দেখা যায়। রূপাতলী থেকে সরাসরি বাসে প্রায় ৩–৪ ঘণ্টা; রাতে থেকে পরদিন ভোরের সূর্যোদয় দেখে ফেরা ভালো।",
    aboutEn:
      "One of the few beaches where you can watch both sunrise and sunset. About 3–4 hours by direct bus from Rupatali; stay the night and catch the sunrise before heading back.",
    bestBn: "নভেম্বর–ফেব্রুয়ারি",
    bestEn: "November–February",
    mapQuery: "Kuakata Sea Beach",
    href: "/transit?tab=kuakata",
    image: {
      src: "/places/kuakata.jpg",
      width: 960,
      height: 720,
      author: "Yahya",
      license: "CC BY-SA 4.0",
      sourceUrl: "https://commons.wikimedia.org/wiki/File:Sunsets_at_Kuakata_Sea_Beach.jpg",
    },
  },
];

export const mapsHref = (query: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;

/**
 * Where each photo's subject sits, so the wide hero crop keeps it in frame
 * (CSS object-position; the hero is much wider than the 4:3 / 16:9 originals).
 */
const HERO_FOCUS: Record<string, string> = {
  bhimruli: "50% 62%",
  "bibir-pukur": "50% 58%",
  "durga-sagar": "50% 52%",
  guthia: "50% 42%",
  kirtankhola: "50% 62%",
  kuakata: "50% 64%",
  lakutia: "50% 50%",
  "oxford-mission": "60% 50%",
};

export const heroFocus = (id: string) => HERO_FOCUS[id] ?? "50% 50%";

/** One place per Barishal (Asia/Dhaka, UTC+6) calendar day, cycling through PLACES. */
export function placeOfTheDay(now: Date = new Date()): Place {
  const dhakaDay = Math.floor((now.getTime() + 6 * 3_600_000) / 86_400_000);
  return PLACES[dhakaDay % PLACES.length];
}
