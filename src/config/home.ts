export type OccasionIcon =
  | "flower"
  | "cake"
  | "heart"
  | "sparkle"
  | "gift"
  | "smile"
  | "pen"
  | "rupee"
  | "rupees";

export type OccasionFilter = {
  id: string;
  label: string;
  icon: OccasionIcon;
  maxPaise?: number;
  tags?: string[];
  categories?: string[];
};

export type WhyCard = {
  title: string;
  description: string;
};

export const homeConfig = {
  announcement: "Same-day delivery in Delhi ♡",

  trustLines: [
    "Same-day Delhi delivery",
    "100% handmade",
    "Cash on delivery available",
    "Secure payments",
  ],

  sameDayPincodes: [
    "110001",
    "110002",
    "110003",
    "110005",
    "110006",
    "110007",
    "110008",
    "110009",
    "110010",
    "110011",
    "110012",
    "110013",
    "110014",
    "110015",
    "110016",
    "110017",
    "110018",
    "110019",
    "110020",
    "110021",
    "110022",
    "110023",
    "110024",
    "110025",
    "110026",
    "110027",
    "110028",
    "110029",
    "110030",
    "110031",
    "110032",
    "110033",
    "110034",
    "110035",
    "110036",
    "110037",
    "110038",
    "110039",
    "110040",
    "110041",
    "110042",
    "110043",
    "110044",
    "110045",
    "110046",
    "110047",
    "110048",
    "110049",
    "110051",
    "110052",
    "110053",
    "110054",
    "110055",
    "110056",
    "110057",
    "110058",
    "110059",
    "110060",
    "110061",
    "110062",
    "110063",
    "110064",
    "110065",
    "110066",
    "110067",
    "110068",
    "110069",
    "110070",
    "110071",
    "110072",
    "110073",
    "110074",
    "110075",
    "110076",
    "110077",
    "110078",
    "110080",
    "110081",
    "110082",
    "110083",
    "110084",
    "110085",
    "110086",
    "110087",
    "110088",
    "110089",
    "110090",
    "110091",
    "110092",
    "110093",
    "110094",
    "110095",
    "110096",
    "110097",
    "110098",
    "110099",
  ],

  sameDayPincodeMessage: "Same-day Porter delivery available for",
  standardPincodeMessage: "Standard courier shipping available for",

  instagramHandle: "@amairahandcraft_creation",
  instagramUrl: "https://www.instagram.com/amairahandcraft_creation/",
  pinterestUrl: "https://www.pinterest.com/amairahandcraft_creation/",

  whatsappNumber: "919999999999",
  whatsappMessage: "Hi Amaira! I would love help choosing a handmade gift ♡",

  newsletterEnabled: false,
  newsletterDisabledMessage: "Newsletter signup is coming soon ♡",

  occasions: [
    {
      id: "all",
      label: "All",
      icon: "flower",
    },
    {
      id: "birthday",
      label: "Birthday",
      icon: "cake",
      categories: ["gifting", "keychains-and-charms", "accessories", "flowers-and-bouquets"],
    },
    {
      id: "anniversary",
      label: "Anniversary",
      icon: "heart",
      categories: ["flowers-and-bouquets", "gifting", "home-decor"],
    },
    {
      id: "for-her",
      label: "For Her",
      icon: "sparkle",
      categories: ["accessories", "flowers-and-bouquets", "keychains-and-charms", "home-decor"],
    },
    {
      id: "for-him",
      label: "For Him",
      icon: "gift",
      categories: ["keychains-and-charms", "gifting", "evil-eye"],
    },
    {
      id: "bestie",
      label: "Bestie",
      icon: "smile",
      categories: ["keychains-and-charms", "accessories", "stationery"],
    },
    {
      id: "personalised",
      label: "Personalised",
      icon: "pen",
      categories: ["gifting", "keychains-and-charms", "stationery", "flowers-and-bouquets"],
    },
    {
      id: "under-499",
      label: "Under ₹499",
      icon: "rupee",
      maxPaise: 49900,
    },
    {
      id: "under-999",
      label: "Under ₹999",
      icon: "rupees",
      maxPaise: 99900,
    },
  ] satisfies OccasionFilter[],

  whyCards: [
    {
      title: "Handmade in small batches",
      description: "Carefully crafted one piece at a time with gentle attention to detail.",
    },
    {
      title: "Pretty packaging",
      description: "Wrapped in blush tissue, satin ribbons, and keepsake boxes ready to gift.",
    },
    {
      title: "Personal notes",
      description: "Include your own words penned on textured cards with a wax seal.",
    },
    {
      title: "Made in Delhi",
      description: "Lovingly created in our Delhi studio with reliable local dispatch.",
    },
  ] satisfies WhyCard[],

  footerTagline: "A little shop full of happiness. Crafts, cute finds and gifting from Delhi.",
};
