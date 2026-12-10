/**
 * Privacy policy and terms, in Bangla and English.
 * Written to match what the site actually does (see the forms under src/components);
 * update these when a form, a stored field or a third-party service changes.
 * {email} is replaced with a mailto link to CONTACT_EMAIL.
 */

export type L = { bn: string; en: string };
export type LegalBlock = L | { list: L[] };
export type LegalSection = { id: string; title: L; blocks: LegalBlock[] };
export type LegalDoc = { title: L; intro: L; updated: L; sections: LegalSection[] };

const UPDATED: L = { bn: "১০ ডিসেম্বর ২০২৬", en: "10 December 2026" };

export const PRIVACY: LegalDoc = {
  title: { bn: "গোপনীয়তা নীতি", en: "Privacy policy" },
  updated: UPDATED,
  intro: {
    bn: "বরিশাল কমিউনিটি একটি বিনামূল্যের তথ্যবোর্ড। সাইটটি পড়তে কোনো অ্যাকাউন্ট লাগে না। আমরা কী তথ্য নিই, কেন নিই, কাকে দেখাই আর আপনি কী করতে পারেন, তা এখানে সহজ ভাষায় লেখা হলো।",
    en: "Barishal Community is a free information board. You don't need an account to read it. This page explains, in plain words, what information we collect, why, who sees it, and what you can do about it.",
  },
  sections: [
    {
      id: "collect",
      title: { bn: "আমরা কী তথ্য নিই", en: "What we collect" },
      blocks: [
        {
          bn: "শুধু আপনি কোনো ফর্ম পূরণ করলে আমরা আপনার তথ্য পাই:",
          en: "We only get personal information when you fill in a form:",
        },
        {
          list: [
            {
              bn: "ডাক্তারের সিরিয়াল: রোগীর নাম, বয়স, লিঙ্গ, ফোন নম্বর, তারিখ এবং চাইলে সমস্যার সংক্ষিপ্ত বিবরণ।",
              en: "Doctor serial request: patient's name, age, gender, phone number, date, and optionally a short note about the problem.",
            },
            {
              bn: "রক্তদাতা নিবন্ধন: নাম, রক্তের গ্রুপ, ফোন নম্বর, এলাকা এবং শেষ রক্তদানের তারিখ।",
              en: "Blood donor registration: name, blood group, phone number, area and last donation date.",
            },
            {
              bn: "চাকরির বিজ্ঞাপন: চাকরির বিবরণ, আবেদনকারীদের জন্য যোগাযোগের নম্বর, এবং আপনার নাম ও ফোন নম্বর (যাচাইয়ের জন্য)।",
              en: "Job post: the job details, a contact number for applicants, and your own name and phone number (for verification).",
            },
            {
              bn: "বিজ্ঞাপনের অনুরোধ: নাম, ফোন নম্বর, প্রতিষ্ঠানের নাম ও বার্তা।",
              en: "Advertising inquiry: name, phone number, business name and message.",
            },
          ],
        },
        {
          bn: "এছাড়া সাইট চালানোর জন্য হোস্টিং সার্ভার স্বাভাবিক কারিগরি লগ রাখে, যেমন IP ঠিকানা, ব্রাউজারের ধরন ও কোন পেজ খোলা হয়েছে। এগুলো নিরাপত্তা ও ত্রুটি সারানোর কাজে লাগে। স্পনসর করা তালিকায় কল বা লিংকে চাপলে আমরা শুধু চাপের সংখ্যা গুনি, কে চাপলেন তা নয়, যাতে বিজ্ঞাপনদাতাকে মাসিক রিপোর্ট দেওয়া যায়।",
          en: "Our hosting server also keeps standard technical logs, such as IP address, browser type and the page requested, for security and fixing errors. When you tap call or a link on a sponsored listing we count the tap, not who made it, so we can give the advertiser a monthly report.",
        },
        {
          bn: "আমরা কোনো বিজ্ঞাপন-ট্র্যাকার বা তৃতীয় পক্ষের অ্যানালিটিক্স ব্যবহার করি না।",
          en: "We don't use advertising trackers or third-party analytics.",
        },
      ],
    },
    {
      id: "use",
      title: { bn: "তথ্য কীভাবে ব্যবহার করি", en: "How we use it" },
      blocks: [
        {
          list: [
            { bn: "আপনি যে সেবা চেয়েছেন তা দিতে, যেমন সিরিয়ালের অনুরোধ চেম্বারে পৌঁছে দেওয়া।", en: "To provide what you asked for, such as passing a serial request to the chamber." },
            { bn: "চাকরির বিজ্ঞাপন ও রক্তদাতার তথ্য প্রকাশের আগে যাচাই করতে।", en: "To check job posts and donor details before they are published." },
            { bn: "আপনার জমা দেওয়া তথ্য নিয়ে দরকার হলে আপনাকে ফোন করতে।", en: "To call you about something you submitted, when needed." },
            { bn: "সাইট নিরাপদ রাখতে ও অপব্যবহার ঠেকাতে।", en: "To keep the site safe and prevent misuse." },
          ],
        },
        {
          bn: "আমরা আপনার তথ্য বিক্রি করি না, আর বিজ্ঞাপনের কাজে ব্যবহার করি না।",
          en: "We don't sell your information and we don't use it for advertising.",
        },
      ],
    },
    {
      id: "public",
      title: { bn: "কোন তথ্য সবাই দেখতে পায়", en: "What is shown publicly" },
      blocks: [
        {
          list: [
            {
              bn: "রক্তদাতা: আপনার সম্মতি নিয়ে নাম, রক্তের গ্রুপ, এলাকা ও ফোন নম্বর রক্তদাতার তালিকায় দেখানো হয়, যাতে জরুরি প্রয়োজনে রোগীরা সরাসরি ফোন করতে পারেন।",
              en: "Blood donors: with your consent, your name, blood group, area and phone number appear on the donor list so patients can call you in an emergency.",
            },
            {
              bn: "চাকরির বিজ্ঞাপন: চাকরির বিবরণ ও আবেদনের যোগাযোগ নম্বর প্রকাশ হয়। আপনার নিজের নাম ও ফোন নম্বর প্রকাশ হয় না।",
              en: "Job posts: the job details and the applicants' contact number are published. Your own name and phone number are not.",
            },
          ],
        },
        {
          bn: "সিরিয়ালের অনুরোধ ও বিজ্ঞাপনের অনুরোধ কখনো প্রকাশ করা হয় না।",
          en: "Serial requests and advertising inquiries are never published.",
        },
      ],
    },
    {
      id: "sharing",
      title: { bn: "কার সাথে শেয়ার করি", en: "Who we share it with" },
      blocks: [
        {
          list: [
            { bn: "সিরিয়ালের অনুরোধ সংশ্লিষ্ট ডাক্তারের চেম্বারের সাথে, সিরিয়াল দেওয়ার জন্য।", en: "Serial requests go to the doctor's chamber concerned, to arrange the serial." },
            { bn: "যে প্রতিষ্ঠানগুলো আমাদের সাইট ও ডেটাবেস হোস্ট করে, শুধু সাইট চালানোর জন্য।", en: "The companies that host our website and database, only to run the site." },
            { bn: "বাংলাদেশের আইন অনুযায়ী বাধ্য হলে কর্তৃপক্ষের সাথে।", en: "Authorities, when Bangladeshi law requires it." },
          ],
        },
      ],
    },
    {
      id: "device",
      title: { bn: "আপনার ডিভাইসে যা রাখা হয়", en: "What we store on your device" },
      blocks: [
        {
          bn: "আপনি বাংলা না ইংরেজি বেছে নিয়েছেন, তা ব্রাউজারের লোকাল স্টোরেজে রাখা হয়। অ্যাডমিনরা সাইন ইন করলে তাদের সেশনও সেখানে থাকে। আমরা বিজ্ঞাপনের কুকি ব্যবহার করি না। ব্রাউজারের সেটিং থেকে এগুলো যেকোনো সময় মুছে ফেলতে পারেন।",
          en: "Your language choice (Bangla or English) is saved in your browser's local storage. When an administrator signs in, their session is kept there too. We don't use advertising cookies. You can clear all of this from your browser settings at any time.",
        },
      ],
    },
    {
      id: "retention",
      title: { bn: "কতদিন রাখি", en: "How long we keep it" },
      blocks: [
        {
          bn: "যে কাজের জন্য তথ্য নেওয়া হয়েছে, সেই কাজ যতদিন চলে ততদিনই রাখি, তারপর মুছে ফেলি বা নাম-পরিচয় সরিয়ে ফেলি। রক্তদাতার তথ্য আপনি সরাতে না বলা পর্যন্ত তালিকায় থাকে। মেয়াদ শেষ হওয়া চাকরির বিজ্ঞাপন তালিকা থেকে সরে যায়।",
          en: "We keep information only as long as the purpose it was collected for, then delete it or remove what identifies you. Donor details stay on the list until you ask us to remove them. Job posts leave the listings once their deadline passes.",
        },
      ],
    },
    {
      id: "rights",
      title: { bn: "আপনার অধিকার", en: "Your choices" },
      blocks: [
        {
          bn: "আপনার কোন তথ্য আমাদের কাছে আছে তা জানতে, ভুল সংশোধন করতে বা মুছে ফেলতে {email} ঠিকানায় ইমেইল করুন। রক্তদাতা হিসেবে সম্মতি তুলে নিলে আমরা আপনার নম্বর তালিকা থেকে সরিয়ে দেব। আপনার পরিচয় নিশ্চিত করতে আমরা ফোন করতে পারি।",
          en: "To find out what we hold about you, correct it or delete it, email {email}. If you withdraw your consent as a blood donor, we will take your number off the list. We may call you to confirm it's really you.",
        },
      ],
    },
    {
      id: "children",
      title: { bn: "শিশুদের তথ্য", en: "Children" },
      blocks: [
        {
          bn: "১৮ বছরের কম বয়সীদের নিজে ফর্ম পূরণ করার কথা নয়। শিশুর জন্য সিরিয়ালের অনুরোধ মা-বাবা বা অভিভাবক করবেন।",
          en: "People under 18 shouldn't fill in the forms themselves. A parent or guardian should request a serial for a child.",
        },
      ],
    },
    {
      id: "security",
      title: { bn: "নিরাপত্তা", en: "Security" },
      blocks: [
        {
          bn: "সাইটের সব তথ্য https দিয়ে আদান-প্রদান হয়, আর জমা দেওয়া তথ্য শুধু অ্যাডমিনরা দেখতে পারেন। তবে ইন্টারনেটে কোনো ব্যবস্থাই শতভাগ নিরাপদ নয়, তাই খুব সংবেদনশীল তথ্য ফর্মে লিখবেন না।",
          en: "Everything is sent over https, and submitted information can only be seen by administrators. No system on the internet is completely secure, so please don't put highly sensitive details in a form.",
        },
      ],
    },
    {
      id: "changes",
      title: { bn: "নীতির পরিবর্তন", en: "Changes to this policy" },
      blocks: [
        {
          bn: "এই নীতি বদলালে উপরের তারিখ হালনাগাদ করা হবে। বড় কোনো পরিবর্তন হলে সাইটে জানিয়ে দেওয়া হবে।",
          en: "If this policy changes, the date at the top will be updated. Significant changes will be announced on the site.",
        },
      ],
    },
  ],
};

export const TERMS: LegalDoc = {
  title: { bn: "শর্তাবলি", en: "Terms and conditions" },
  updated: UPDATED,
  intro: {
    bn: "বরিশাল কমিউনিটি ব্যবহার করলে আপনি নিচের শর্তগুলো মেনে নিচ্ছেন। শর্তগুলো ছোট ও সহজ রাখার চেষ্টা করেছি।",
    en: "By using Barishal Community you agree to the terms below. We've tried to keep them short and clear.",
  },
  sections: [
    {
      id: "service",
      title: { bn: "সেবাটি কী", en: "What the service is" },
      blocks: [
        {
          bn: "বরিশাল কমিউনিটি বরিশাল বিভাগের মানুষের জন্য একটি বিনামূল্যের তথ্যবোর্ড: লঞ্চ ও বাস কাউন্টার, ডাক্তারের চেম্বার, রক্তদাতা, স্থানীয় সেবা, নোটিশ ও চাকরির খবর। তথ্য নেওয়া হয় সরকারি ও প্রকাশ্য উৎস, প্রতিষ্ঠান এবং ব্যবহারকারীদের কাছ থেকে।",
          en: "Barishal Community is a free information board for Barishal Division: launch and bus counters, doctor chambers, blood donors, local services, notices and jobs. Information comes from official and public sources, from the businesses listed, and from users.",
        },
        {
          bn: "আলাদাভাবে উল্লেখ না থাকলে আমরা কোনো সরকারি দপ্তর, বিআইডব্লিউটিএ, শের-ই-বাংলা মেডিকেল কলেজ হাসপাতাল বা কোনো লঞ্চ-বাস কোম্পানির অংশ নই।",
          en: "Unless stated otherwise, we are not part of any government office, BIWTA, Sher-e-Bangla Medical College Hospital or any launch or bus company.",
        },
      ],
    },
    {
      id: "accuracy",
      title: { bn: "তথ্যের সঠিকতা", en: "Accuracy" },
      blocks: [
        {
          bn: "আমরা তথ্য যাচাই করি এবং উৎস দেখাই, কিন্তু সময়সূচি, ভাড়া, ফোন নম্বর ও ডাক্তারের সময় হঠাৎ বদলে যেতে পারে। যাত্রা বা চেম্বারে যাওয়ার আগে সংশ্লিষ্ট কাউন্টার বা চেম্বারে ফোন করে নিশ্চিত হয়ে নিন। এই তথ্যের ওপর নির্ভর করে কোনো ক্ষতি হলে তার দায় আমরা নিতে পারি না।",
          en: "We check information and show its source, but schedules, fares, phone numbers and doctors' hours can change without notice. Call the counter or chamber to confirm before you travel or visit. We can't be responsible for losses from relying on the information.",
        },
        { bn: "ভুল তথ্য পেলে জানান, আমরা দ্রুত ঠিক করব।", en: "If you find a mistake, tell us and we'll fix it quickly." },
      ],
    },
    {
      id: "medical",
      title: { bn: "চিকিৎসা ও জরুরি অবস্থা", en: "Medical information and emergencies" },
      blocks: [
        {
          bn: "স্বাস্থ্য অংশটি একটি তালিকা, চিকিৎসা পরামর্শ নয়। জরুরি অবস্থায় ৯৯৯ নম্বরে ফোন করুন অথবা নিকটস্থ হাসপাতালে যান।",
          en: "The health section is a directory, not medical advice. In an emergency, call 999 or go to the nearest hospital.",
        },
        {
          bn: "সিরিয়ালের অনুরোধ মানে নিশ্চিত অ্যাপয়েন্টমেন্ট নয়; চেম্বার নিশ্চিত করলে তবেই সিরিয়াল পাকা হয়। ডাক্তারের ফি চেম্বার ঠিক করে। সিরিয়ালের অনুরোধের জন্য আমরা রোগীর কাছ থেকে কোনো টাকা নিই না।",
          en: "A serial request is not a confirmed appointment until the chamber confirms it. Fees are set by the chamber. We don't charge patients for serial requests.",
        },
      ],
    },
    {
      id: "blood",
      title: { bn: "রক্তদান", en: "Blood donation" },
      blocks: [
        {
          bn: "রক্তদান সম্পূর্ণ স্বেচ্ছায়। রক্তদাতা রক্ত দেওয়ার উপযুক্ত কি না তা আমরা যাচাই করি না; হাসপাতালের নিয়মিত পরীক্ষা অবশ্যই করাতে হবে। রক্তের বিনিময়ে টাকা চাওয়া বা দেওয়া যাবে না; এমন কিছু ঘটলে আমাদের জানান।",
          en: "Donating blood is voluntary. We don't check whether a donor is medically fit to donate; the hospital's usual screening must always be done. Nobody should ask for or pay money for blood; please report it if it happens.",
        },
      ],
    },
    {
      id: "submissions",
      title: { bn: "আপনার জমা দেওয়া তথ্য", en: "What you submit" },
      blocks: [
        {
          bn: "চাকরির বিজ্ঞাপন, রক্তদাতার তথ্য বা অন্য কিছু জমা দিলে তথ্যটি সত্য হতে হবে এবং তা প্রকাশ করার অধিকার আপনার থাকতে হবে। জমা দিয়ে আপনি আমাদের তা সাইটে প্রকাশ করার অনুমতি দিচ্ছেন। নিচের বিষয়গুলো নিষেধ:",
          en: "Anything you submit, such as a job post or donor details, must be true and yours to share. By submitting it you allow us to publish it on the site. The following are not allowed:",
        },
        {
          list: [
            { bn: "ভুয়া চাকরি, অথবা আবেদনকারীর কাছ থেকে টাকা চাওয়া চাকরি।", en: "Fake jobs, or jobs that ask applicants for money." },
            { bn: "অন্যের নাম বা নম্বর তাঁর অনুমতি ছাড়া দেওয়া।", en: "Someone else's name or number without their permission." },
            { bn: "বিভ্রান্তিকর, বেআইনি, বৈষম্যমূলক বা আপত্তিকর কিছু।", en: "Anything misleading, illegal, discriminatory or offensive." },
          ],
        },
        {
          bn: "যেকোনো জমা দেওয়া তথ্য আমরা যাচাই, স্পষ্টতার জন্য সম্পাদনা, প্রত্যাখ্যান বা সরিয়ে দিতে পারি।",
          en: "We may review, edit for clarity, decline or remove any submission.",
        },
      ],
    },
    {
      id: "ads",
      title: { bn: "বিজ্ঞাপন ও হাইলাইট", en: "Sponsored listings" },
      blocks: [
        {
          bn: "স্পনসর করা তালিকা ও হাইলাইট করা চাকরির বিজ্ঞাপন সবসময় আলাদাভাবে চিহ্নিত থাকে। পেমেন্ট হয় বিকাশে, প্রকাশিত দাম অনুযায়ী; ক্যাম্পেইনের শর্ত পেমেন্টের আগে ঠিক করা হয়। বিজ্ঞাপনের দাবির দায় বিজ্ঞাপনদাতার। বিভ্রান্তিকর স্বাস্থ্য-দাবিসহ যেকোনো বিজ্ঞাপন আমরা প্রত্যাখ্যান করতে পারি।",
          en: "Sponsored listings and highlighted job posts are always marked as such. Payment is by bKash at the published rates, and a campaign's terms are agreed before payment. Advertisers are responsible for their own claims. We may refuse any ad, including ones with misleading health claims.",
        },
      ],
    },
    {
      id: "use",
      title: { bn: "সাইট ব্যবহারের নিয়ম", en: "Acceptable use" },
      blocks: [
        {
          list: [
            { bn: "সাইটে তালিকাভুক্ত ফোন নম্বর হয়রানি, স্প্যাম বা প্রচারণার জন্য ব্যবহার করবেন না।", en: "Don't use phone numbers listed on the site for harassment, spam or marketing." },
            { bn: "স্বয়ংক্রিয়ভাবে বারবার ফর্ম জমা দেবেন না বা সার্ভারে অতিরিক্ত চাপ সৃষ্টি করবেন না।", en: "Don't submit forms automatically or put excessive load on the servers." },
            { bn: "সাইটের নিরাপত্তা ভাঙার চেষ্টা করবেন না।", en: "Don't try to break the site's security." },
          ],
        },
      ],
    },
    {
      id: "links",
      title: { bn: "অন্য সাইটের লিংক", en: "Links to other sites" },
      blocks: [
        {
          bn: "অনলাইন টিকিট, ম্যাপ ও অন্যান্য সাইটের লিংক আপনার সুবিধার জন্য দেওয়া। সেগুলোর বিষয়বস্তু ও শর্তের জন্য সেই সাইটগুলোই দায়ী।",
          en: "Links to online ticketing, maps and other sites are there for convenience. Those sites are responsible for their own content and terms.",
        },
      ],
    },
    {
      id: "content",
      title: { bn: "বিষয়বস্তুর মালিকানা", en: "Content ownership" },
      blocks: [
        {
          bn: "সাইটের নকশা, লেখা ও তথ্যের সংকলন বরিশাল কমিউনিটির। তথ্য নিজে (যেমন একটি ফোন নম্বর) সবার জন্য উন্মুক্ত। ছবিগুলো তাদের আলোকচিত্রীর নাম ও লাইসেন্সসহ ব্যবহার করা হয়েছে।",
          en: "The site's design, text and the way information is compiled belong to Barishal Community. Facts themselves, like a phone number, are free for anyone. Photos are used with credit to their photographers under their licences.",
        },
      ],
    },
    {
      id: "liability",
      title: { bn: "দায়ের সীমা", en: "Limitation of liability" },
      blocks: [
        {
          bn: "সাইটটি যেমন আছে তেমনভাবে দেওয়া হচ্ছে। আইনে যতটুকু অনুমোদিত, সাইট ব্যবহারের ফলে কোনো পরোক্ষ ক্ষতির দায় আমরা নিই না। সাইট সবসময় চালু থাকবে, এমন নিশ্চয়তা দিতে পারি না।",
          en: "The site is provided as is. To the extent the law allows, we are not liable for indirect losses from using it, and we can't promise it will always be available.",
        },
      ],
    },
    {
      id: "law",
      title: { bn: "পরিবর্তন ও প্রযোজ্য আইন", en: "Changes and governing law" },
      blocks: [
        {
          bn: "এই শর্তাবলি বদলালে উপরের তারিখ হালনাগাদ হবে; পরিবর্তনের পর সাইট ব্যবহার করা মানে নতুন শর্ত মেনে নেওয়া। এই শর্তাবলি বাংলাদেশের আইন অনুযায়ী পরিচালিত।",
          en: "If these terms change, the date at the top will be updated; using the site after a change means you accept the new terms. These terms are governed by the laws of Bangladesh.",
        },
      ],
    },
  ],
};
