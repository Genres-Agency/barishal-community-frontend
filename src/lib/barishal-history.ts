/**
 * "About Barishal" content. Every fact carries the key of the source it was taken from
 * (see SOURCES). Where the sources disagree (city population, Chandradwip's founding year,
 * the city corporation year in one Banglapedia article), the figure is left out or the
 * agreeing figure is used. Add nothing here without a source.
 */

export type SourceKey = "wikiCity" | "wikiDistrict" | "wikiChandradwip" | "bpDistrict" | "bpCity";

export const SOURCES: Record<SourceKey, { label: string; url: string }> = {
  wikiCity: { label: "Wikipedia: Barisal", url: "https://en.wikipedia.org/wiki/Barisal" },
  wikiDistrict: { label: "Wikipedia: Barisal District", url: "https://en.wikipedia.org/wiki/Barisal_District" },
  wikiChandradwip: { label: "Wikipedia: Chandradwip", url: "https://en.wikipedia.org/wiki/Chandradwip" },
  bpDistrict: { label: "Banglapedia: Barisal District", url: "https://en.banglapedia.org/index.php/Barisal_District" },
  bpCity: { label: "Banglapedia: Barisal City Corporation", url: "https://en.banglapedia.org/index.php/Barisal_City_Corporation" },
};

type Bi = { bn: string; en: string };

export type TimelineEntry = {
  when: Bi;
  title: Bi;
  text: Bi;
  sources: SourceKey[];
};

export const INTRO: Bi = {
  bn: "কীর্তনখোলা নদীর তীরের এই শহরকে একসময় বলা হতো ‘প্রাচ্যের ভেনিস’। নদী আর খালের জালে ঘেরা বরিশাল দেশের প্রাচীনতম পৌরসভা ও নদীবন্দরগুলোর একটি। প্রাচীন চন্দ্রদ্বীপ আর বাকলা অঞ্চল নিয়েই আজকের বরিশাল।",
  en: "This city on the banks of the Kirtankhola was once called the ‘Venice of the East’. Ringed by rivers and canals, Barishal is one of the country's oldest municipalities and river ports. It takes in the ancient regions of Chandradwip and Bakla.",
};

export const NAME_ORIGIN: { paragraphs: Bi[]; sources: SourceKey[] } = {
  paragraphs: [
    {
      bn: "নামটি কোথা থেকে এল, তা নিয়ে একাধিক মত আছে। একটি প্রচলিত মত হলো, নামটি এসেছে ফারসি-আরবি ‘বাহর-ই-সাওয়াল’ থেকে, যার অর্থ ‘প্রশ্নের জাহাজ’। দক্ষিণ বাংলার বিপদসংকুল জলপথ নিয়ে আরব নাবিক-বণিকেরা প্রশ্ন করতেন, আর লোকমুখে শব্দটি বদলে হয়ে যায় ‘বরিশাল’।",
      en: "There is more than one theory about the name. One holds that it comes from the Perso-Arabic ‘Bahr-e-Sawal’, ‘the ship of questions’: Arab sailors and traders asked about the dangerous waters of southern Bengal, and over time the phrase wore down into ‘Barisal’.",
    },
    {
      bn: "জেলাটির আগের নাম ছিল বাকেরগঞ্জ। ২০১৮ সালে ইংরেজি বানান ‘Barisal’ বদলে সরকারিভাবে ‘Barishal’ করা হয়।",
      en: "The district was formerly called Bakerganj. In 2018 the official English spelling changed from ‘Barisal’ to ‘Barishal’.",
    },
  ],
  sources: ["wikiCity", "wikiDistrict"],
};

export const TIMELINE: TimelineEntry[] = [
  {
    when: { bn: "খ্রিস্টপূর্ব ৩০০ – ১৫০ খ্রিস্টাব্দ", en: "c. 300 BCE – 150 CE" },
    title: { bn: "গঙ্গারিডাই", en: "Gangaridai" },
    text: {
      bn: "গ্রিক ও রোমান বিবরণে এই বদ্বীপ অঞ্চলের ‘গঙ্গারিডাই’ রাজ্যের উল্লেখ পাওয়া যায়।",
      en: "Greek and Roman accounts describe the Gangaridai kingdom in this delta.",
    },
    sources: ["wikiCity"],
  },
  {
    when: { bn: "ত্রয়োদশ শতক", en: "13th century" },
    title: { bn: "চন্দ্রদ্বীপ রাজ্য", en: "The kingdom of Chandradwip" },
    text: {
      bn: "দেব বংশের দনুজ রায়কে চন্দ্রদ্বীপের প্রতিষ্ঠাতা ধরা হয়। পরের প্রায় পাঁচ শতাব্দী দেব, বসু ও মিত্র বংশের রাজারা এই অঞ্চল শাসন করেন।",
      en: "Danuja Rai of the Deva dynasty is named as Chandradwip's founder. For about five centuries the Deva, Basu and Mitra dynasties ruled the region.",
    },
    sources: ["wikiChandradwip"],
  },
  {
    when: { bn: "১৫৮৪", en: "1584" },
    title: { bn: "আইন-ই-আকবরীতে বাকলা", en: "Bakla in the Ain-i-Akbari" },
    text: {
      bn: "আবুল ফজলের আইন-ই-আকবরীতে ‘বাকলা সরকার’-এর উল্লেখ আছে। সেখানে ১৫৮৪ সালের এক ভয়াবহ ঝড়ের কথাও লেখা, যাতে প্রায় দুই লাখ মানুষ মারা যায়।",
      en: "Abul Fazl's Ain-i-Akbari lists ‘Sarkar Bakla’ and records a great storm in 1584 that killed some 200,000 people.",
    },
    sources: ["wikiDistrict"],
  },
  {
    when: { bn: "১৬১১", en: "1611" },
    title: { bn: "মোগলদের বাকলা জয়", en: "Mughal conquest of Bakla" },
    text: {
      bn: "মোগলরা বাকলা জয় করে। এরপর চন্দ্রদ্বীপের রাজাদের ক্ষমতা ধীরে ধীরে কমে আসে।",
      en: "The Mughals conquered Bakla, and the power of Chandradwip's rulers slowly waned.",
    },
    sources: ["wikiChandradwip"],
  },
  {
    when: { bn: "১৭৮০", en: "1780" },
    title: { bn: "দুর্গাসাগর দিঘি", en: "Durga Sagar is dug" },
    text: {
      bn: "চন্দ্রদ্বীপের রাজা শিবনারায়ণ রানী দুর্গাবতীর নামে মাধবপাশায় এই বিশাল দিঘি খনন করান।",
      en: "Raja Shiva Narayan of Chandradwip had the great lake at Madhabpasha dug and named it after Rani Durgavati.",
    },
    sources: ["wikiChandradwip"],
  },
  {
    when: { bn: "১৭৯৭", en: "1797" },
    title: { bn: "বাকেরগঞ্জ জেলা", en: "Bakerganj District" },
    text: {
      bn: "ব্রিটিশ আমলে বাকেরগঞ্জ জেলা গঠিত হয়, যা পরে বরিশাল জেলা নাম পায়।",
      en: "Bakerganj District was formed under British rule; it was later renamed Barisal District.",
    },
    sources: ["wikiDistrict", "bpDistrict"],
  },
  {
    when: { bn: "১৭৯৯", en: "1799" },
    title: { bn: "চন্দ্রদ্বীপের অবসান", en: "The end of Chandradwip" },
    text: {
      bn: "বকেয়া রাজস্বের দায়ে চন্দ্রদ্বীপের জমিদারি নিলামে ওঠে।",
      en: "The Chandradwip zamindari was auctioned off for unpaid revenue.",
    },
    sources: ["wikiChandradwip"],
  },
  {
    when: { bn: "১৮০১", en: "1801" },
    title: { bn: "সদর দপ্তর বরিশালে", en: "Headquarters move to Barisal" },
    text: {
      bn: "জেলার সদর দপ্তর বরিশাল শহরে সরিয়ে আনা হয়।",
      en: "The district headquarters moved to the town of Barisal.",
    },
    sources: ["wikiCity"],
  },
  {
    when: { bn: "১৮৭৬", en: "1876" },
    title: { bn: "বরিশাল পৌরসভা", en: "Barisal Municipality" },
    text: {
      bn: "১৮৬৯ সালে টাউন কমিটি গঠনের পর ১৮৭৬ সালে বরিশাল পৌরসভা প্রতিষ্ঠিত হয়। প্রথম চেয়ারম্যান ছিলেন পরীলাল রায়।",
      en: "A town committee was formed in 1869, and the municipality followed in 1876. Its first chairman was Parilal Ray.",
    },
    sources: ["bpCity", "wikiCity"],
  },
  {
    when: { bn: "১৮৮৯", en: "1889" },
    title: { bn: "ব্রজমোহন কলেজ", en: "Brojomohun College" },
    text: {
      bn: "অশ্বিনীকুমার দত্ত প্রতিষ্ঠা করেন ব্রজমোহন (বিএম) কলেজ, শহরের উচ্চশিক্ষার প্রাচীনতম প্রতিষ্ঠান।",
      en: "Aswini Kumar Dutta founded Brojomohun (BM) College, the city's oldest institution of higher education.",
    },
    sources: ["bpDistrict", "wikiDistrict"],
  },
  {
    when: { bn: "১৯৪৭", en: "1947" },
    title: { bn: "দেশভাগ", en: "Partition" },
    text: {
      bn: "দেশভাগের পর বরিশাল পূর্ব পাকিস্তানের অংশ হয়।",
      en: "After Partition, Barisal became part of East Pakistan.",
    },
    sources: ["wikiCity"],
  },
  {
    when: { bn: "১৯৭১", en: "1971" },
    title: { bn: "মুক্তিযুদ্ধ", en: "The Liberation War" },
    text: {
      bn: "২৫ এপ্রিল পর্যন্ত বরিশাল মুক্তাঞ্চল ছিল; এরপর পাকিস্তানি বাহিনী নৌপথে আক্রমণ করে শহর দখল করে। মেজর এম. এ. জলিলের নেতৃত্বে ৯ নম্বর সেক্টর এই অঞ্চলে যুদ্ধ করে। বাকেরগঞ্জের কলসকাঠি বাজারের কাছে ১৮১ জন মুক্তিযোদ্ধাকে এবং বানারীপাড়ায় ২১২ জনকে হত্যা করা হয়।",
      en: "Barisal held out as a liberated zone until 25 April, when Pakistani forces retook it from the river. Sector 9 under Major M. A. Jalil fought across the region. Near Kalaskathi bazar in Bakerganj, 181 freedom fighters were killed, and 212 people in Banaripara.",
    },
    sources: ["wikiCity", "bpDistrict"],
  },
  {
    when: { bn: "১ জানুয়ারি ১৯৯৩", en: "1 January 1993" },
    title: { bn: "বরিশাল বিভাগ", en: "Barisal Division" },
    text: {
      bn: "খুলনা বিভাগ থেকে আলাদা হয়ে ছয় জেলা নিয়ে বরিশাল বিভাগ গঠিত হয়।",
      en: "Barisal Division was carved out of Khulna Division, with six districts.",
    },
    sources: ["wikiCity", "bpDistrict"],
  },
  {
    when: { bn: "২৫ জুলাই ২০০২", en: "25 July 2002" },
    title: { bn: "সিটি কর্পোরেশন", en: "City Corporation" },
    text: {
      bn: "বরিশাল পৌরসভা সিটি কর্পোরেশনে উন্নীত হয়।",
      en: "The municipality was upgraded to Barisal City Corporation.",
    },
    sources: ["bpCity", "wikiCity"],
  },
  {
    when: { bn: "১৫ নভেম্বর ২০০৭", en: "15 November 2007" },
    title: { bn: "ঘূর্ণিঝড় সিডর", en: "Cyclone Sidr" },
    text: {
      bn: "ঘূর্ণিঝড় সিডর বরিশাল অঞ্চলে আঘাত হানে।",
      en: "Cyclone Sidr struck the Barisal region.",
    },
    sources: ["wikiCity"],
  },
  {
    when: { bn: "২০১৮", en: "2018" },
    title: { bn: "নতুন বানান: Barishal", en: "New spelling: Barishal" },
    text: {
      bn: "ইংরেজিতে শহরের সরকারি নাম হয় ‘Barishal’।",
      en: "‘Barishal’ became the official English spelling.",
    },
    sources: ["wikiCity"],
  },
];

export const RIVERS: { text: Bi; rivers: Bi[]; sources: SourceKey[] } = {
  text: {
    bn: "শহরটি কীর্তনখোলার তীরে, আর জেলাজুড়ে নদী আর খালের ঘন জাল। এই জলপথই বরিশালের ব্যবসা, যাতায়াত আর জীবনের ছন্দ ঠিক করে দিয়েছে; সেই কারণেই ‘প্রাচ্যের ভেনিস’ নাম।",
    en: "The city sits on the Kirtankhola, and a dense web of rivers and canals runs through the district. These waterways shaped Barishal's trade, travel and daily rhythm, which is how it earned the name ‘Venice of the East’.",
  },
  rivers: [
    { bn: "কীর্তনখোলা", en: "Kirtankhola" },
    { bn: "মেঘনা", en: "Meghna" },
    { bn: "আড়িয়াল খাঁ", en: "Arial Khan" },
    { bn: "তেঁতুলিয়া", en: "Tentulia" },
    { bn: "সন্ধ্যা", en: "Sandha" },
    { bn: "কালিজিরা", en: "Kalijira" },
  ],
  sources: ["wikiCity", "bpDistrict"],
};

export const PEOPLE: { name: Bi; note: Bi }[] = [
  { name: { bn: "জীবনানন্দ দাশ", en: "Jibanananda Das" }, note: { bn: "কবি, ‘রূপসী বাংলা’র রচয়িতা", en: "Poet of Ruposhi Bangla" } },
  { name: { bn: "এ. কে. ফজলুল হক", en: "A. K. Fazlul Huq" }, note: { bn: "শের-ই-বাংলা; অবিভক্ত বাংলার মুখ্যমন্ত্রী, পরে পূর্ব পাকিস্তানের গভর্নর", en: "Sher-e-Bangla; Chief Minister of Bengal, later Governor of East Pakistan" } },
  { name: { bn: "অশ্বিনীকুমার দত্ত", en: "Aswini Kumar Dutta" }, note: { bn: "সমাজসেবী, ব্রজমোহন কলেজের প্রতিষ্ঠাতা", en: "Social reformer, founder of BM College" } },
  { name: { bn: "সুফিয়া কামাল", en: "Sufia Kamal" }, note: { bn: "কবি", en: "Poet" } },
  { name: { bn: "মেজর এম. এ. জলিল", en: "Major M. A. Jalil" }, note: { bn: "১৯৭১ সালে ৯ নম্বর সেক্টরের অধিনায়ক", en: "Commander of Sector 9 in 1971" } },
  { name: { bn: "আবদুর রহমান বিশ্বাস", en: "Abdur Rahman Biswas" }, note: { bn: "বাংলাদেশের রাষ্ট্রপতি", en: "President of Bangladesh" } },
  { name: { bn: "যোগেন্দ্রনাথ মণ্ডল", en: "Jogendra Nath Mandal" }, note: { bn: "দলিত নেতা, পাকিস্তানের প্রথম আইনমন্ত্রী", en: "Dalit leader, Pakistan's first law minister" } },
];

export const CULTURE: { text: Bi; forms: Bi[]; sources: SourceKey[] } = {
  text: {
    bn: "নদীর দেশের গান আর পালা বরিশালের সংস্কৃতির প্রাণ। লোকগানের পাশাপাশি যাত্রাপালা আর থিয়েটারের লম্বা ঐতিহ্য আছে এখানে।",
    en: "The songs and plays of river country are the heart of Barishal's culture, with a long tradition of jatra and theatre alongside folk song.",
  },
  forms: [
    { bn: "ভাটিয়ালি", en: "Bhatiali" },
    { bn: "রাখালি", en: "Rakhali" },
    { bn: "মারফতি", en: "Marfati" },
    { bn: "মুর্শিদি", en: "Murshidi" },
    { bn: "জারিগান", en: "Jarigan" },
    { bn: "সারিগান", en: "Sarigan" },
    { bn: "পালাগান", en: "Palagan" },
    { bn: "কবিগান", en: "Kavigan" },
  ],
  sources: ["bpDistrict"],
};

export const FACTS: { label: Bi; value: Bi; source: SourceKey }[] = [
  { label: { bn: "জেলার আয়তন", en: "District area" }, value: { bn: "২,৭৮৪.৫২ বর্গকিমি", en: "2,784.52 km²" }, source: "wikiDistrict" },
  { label: { bn: "জেলার জনসংখ্যা", en: "District population" }, value: { bn: "২৫,৭০,৪৪৬ (জনশুমারি ২০২২)", en: "2,570,446 (2022 census)" }, source: "wikiDistrict" },
  { label: { bn: "উপজেলা", en: "Upazilas" }, value: { bn: "১০টি", en: "10" }, source: "wikiDistrict" },
  { label: { bn: "সিটি কর্পোরেশন", en: "City corporation" }, value: { bn: "৩০টি ওয়ার্ড", en: "30 wards" }, source: "bpCity" },
  { label: { bn: "বিভাগের জেলা", en: "Districts in the division" }, value: { bn: "বরিশাল, ভোলা, পটুয়াখালী, ঝালকাঠি, বরগুনা, পিরোজপুর", en: "Barishal, Bhola, Patuakhali, Jhalokati, Barguna, Pirojpur" }, source: "wikiCity" },
];

export const UPAZILAS: Bi[] = [
  { bn: "আগৈলঝাড়া", en: "Agailjhara" },
  { bn: "বাবুগঞ্জ", en: "Babuganj" },
  { bn: "বাকেরগঞ্জ", en: "Bakerganj" },
  { bn: "বানারীপাড়া", en: "Banaripara" },
  { bn: "বরিশাল সদর", en: "Barishal Sadar" },
  { bn: "গৌরনদী", en: "Gournadi" },
  { bn: "হিজলা", en: "Hizla" },
  { bn: "মেহেন্দিগঞ্জ", en: "Mehendiganj" },
  { bn: "মুলাদী", en: "Muladi" },
  { bn: "উজিরপুর", en: "Wazirpur" },
];
