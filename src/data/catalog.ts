export type SectionKey = "nigerian" | "african" | "western" | "party" | "modest";
export type GenderKey = "female" | "male" | "unisex";
export type FulfillmentKey = "made-to-order" | "ready-to-wear" | "custom";

export interface FabricOption {
  id: string;
  nameEn: string;
  nameFr: string;
  hex: string;
  extraNgn: number;
  extraUsd: number; // whole USD dollars
}

export interface ProductReview {
  id: string;
  author: string;
  city: string;
  rating: number;
  commentEn: string;
  commentFr: string;
}

export interface Product {
  id: string;
  slug: string;
  section: SectionKey;
  gender: GenderKey;
  occasionEn: string;
  occasionFr: string;
  nameEn: string;
  nameFr: string;
  descriptionEn: string;
  descriptionFr: string;
  // Manual prices (NEVER auto-converted)
  priceNgn: number;
  priceUsd: number;
  // 80% Made-to-Order primary, 20% Ready-to-Wear secondary
  isMadeToOrder: boolean;
  isReadyToWear: boolean;
  readySizes: string[];
  mtoDays: string;
  rtwDays: string;
  fabrics: FabricOption[];
  images: string[];
  isNewArrival?: boolean;
  isBestSeller?: boolean;
  reviews: ProductReview[];
}

export interface ShippingZone {
  id: "uyo" | "lagos" | "nigeria" | "worldwide";
  labelEn: string;
  labelFr: string;
  etaEn: string;
  etaFr: string;
  feeNgn: number;
  feeUsd: number;
  codEligible: boolean;
}


export const STORE_CONFIG = {
  brandName: "Atelier Fashion",
  originCity: "Uyo, Akwa Ibom, Nigeria",
  whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "2349123208526",
  phones: ["09123208526", "07078365551"],
  email: "daramfonsilas@gmail.com",
  instagramHandle: "@dharasilas",
  instagramUrl: "https://www.instagram.com/dharasilas?utm_source=qr&dmpr=dmVnamljbHhvZTZu",
  depositPercent: 60,
  bankDetails: {
    bankName: "Opay",
    accountName: "DARAMFON BASSEY SILAS",
    accountNumber: "7078365551",
    usdNoteEn: "For USD transfers, contact us on WhatsApp or pay smoothly with card via Paystack.",
    usdNoteFr: "Pour les virements en USD, contactez-nous sur WhatsApp ou payez par carte via Paystack.",
  },
  promoCodes: {
    ATELIER10: 10,
    UYO5: 5,
  } as Record<string, number>,
};




export const SHIPPING_ZONES: ShippingZone[] = [
  {
    id: "uyo",
    labelEn: "Uyo (Akwa Ibom)",
    labelFr: "Uyo (Akwa Ibom)",
    etaEn: "1–2 days after tailoring",
    etaFr: "1–2 jours après confection",
    feeNgn: 3000,
    feeUsd: 3,
    codEligible: true,
  },
  {
    id: "lagos",
    labelEn: "Lagos",
    labelFr: "Lagos",
    etaEn: "2–4 days after tailoring",
    etaFr: "2–4 jours après confection",
    feeNgn: 6500,
    feeUsd: 5,
    codEligible: true,
  },
  {
    id: "nigeria",
    labelEn: "All Other States in Nigeria",
    labelFr: "Autres États du Nigeria",
    etaEn: "3–5 days after tailoring",
    etaFr: "3–5 jours après confection",
    feeNgn: 8500,
    feeUsd: 7,
    codEligible: false,
  },
  {
    id: "worldwide",
    labelEn: "Worldwide (DHL Express)",
    labelFr: "International (DHL Express)",
    etaEn: "5–8 business days after tailoring",
    etaFr: "5–8 jours ouvrés après confection",
    feeNgn: 55000,
    feeUsd: 38,
    codEligible: false,
  },
];

export const PRODUCTS: Product[] = [
  {
    id: "prod-1",
    slug: "uyo-royal-ankara-mermaid-gown",
    section: "nigerian",
    gender: "female",
    occasionEn: "Wedding & Party",
    occasionFr: "Mariage & Soirée",
    nameEn: "Uyo Royal Ankara Mermaid Gown",
    nameFr: "Robe Sirène Ankara Royale d'Uyo",
    descriptionEn:
      "Hand-tailored floor-length Ankara gown with structured corset bodice and soft gold trim. Crafted to your exact measurements or standard size.",
    descriptionFr:
      "Robe longue en Ankara cousue main avec bustier structuré et finitions dorées. Confectionnée selon vos mesures exactes ou taille standard.",
    priceNgn: 85000,
    priceUsd: 55,
    isMadeToOrder: true,
    isReadyToWear: true,
    readySizes: ["S", "M", "L"],
    mtoDays: "7–14 days",
    rtwDays: "2–5 days",
    fabrics: [
      { id: "ankara-gold", nameEn: "Gold & Onyx Ankara", nameFr: "Ankara Or & Noir", hex: "#C6A75E", extraNgn: 0, extraUsd: 0 },
      { id: "aso-oke-cream", nameEn: "Cream Aso-Oke Blend", nameFr: "Aso-Oke Crème", hex: "#E8DCC8", extraNgn: 15000, extraUsd: 10 },
    ],
    images: [
      "https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1566174053879-31528523f8ae?auto=format&fit=crop&w=900&q=80",
    ],
    isNewArrival: true,
    isBestSeller: true,
    reviews: [
      {
        id: "rev-1",
        author: "ETINI OBOP",
        city: "Uyo",
        rating: 5,
        commentEn: "The corset fit my waist perfectly without even needing a fitting!",
        commentFr: "Le bustier épousait parfaitement ma taille dès la première réception !",
      },
    ],
  },
  {
    id: "prod-2",
    slug: "grand-senator-three-piece-set",
    section: "nigerian",
    gender: "male",
    occasionEn: "Traditional & Formal",
    occasionFr: "Traditionnel & Cérémonie",
    nameEn: "Heritage Senator Two-Piece Set",
    nameFr: "Ensemble Senator Héritage",
    descriptionEn:
      "Crisp heavyweight cashmere-feel cotton Senator top and tailored trousers with subtle chest embroidery. Breathable and sharp from Uyo to London.",
    descriptionFr:
      "Ensemble Senator haut et pantalon coupé sur mesure en coton cachemire épais avec broderie discrète au torse.",
    priceNgn: 95000,
    priceUsd: 62,
    isMadeToOrder: true,
    isReadyToWear: false,
    readySizes: [],
    mtoDays: "7–14 days",
    rtwDays: "2–5 days",
    fabrics: [
      { id: "cashmere-black", nameEn: "Jet Black Cashmere", nameFr: "Cachemire Noir", hex: "#121212", extraNgn: 0, extraUsd: 0 },
      { id: "cashmere-cream", nameEn: "Warm Cream", nameFr: "Crème Doux", hex: "#EFE6D8", extraNgn: 0, extraUsd: 0 },
    ],
    images: [
      "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1593030761757-71fae45fa0e7?auto=format&fit=crop&w=900&q=80",
    ],
    isNewArrival: true,
    isBestSeller: true,
    reviews: [
      {
        id: "rev-2",
        author: "Chidi O.",
        city: "Lagos",
        rating: 5,
        commentEn: "Clean stitching, sharp collar. Arrived in Lagos on day 9.",
        commentFr: "Coutures impeccables, col net. Livré à Lagos au 9e jour.",
      },
    ],
  },
  {
    id: "prod-3",
    slug: "kente-fusion-wrap-maxi-dress",
    section: "african",
    gender: "female",
    occasionEn: "Day to Evening",
    occasionFr: "Journée & Soirée",
    nameEn: "Kente Fusion Wrap Maxi Dress",
    nameFr: "Robe Longue Portefeuille Kente",
    descriptionEn:
      "Fluid wrap silhouette pairing woven Kente accents with soft breathable crepe. Effortless luxury for brunches, travel, and cultural events.",
    descriptionFr:
      "Coupe portefeuille fluide alliant tissage Kente authentique et crêpe léger. Élégance naturelle pour sorties et événements.",
    priceNgn: 72000,
    priceUsd: 48,
    isMadeToOrder: true,
    isReadyToWear: true,
    readySizes: ["S", "M", "L", "XL"],
    mtoDays: "7–14 days",
    rtwDays: "2–5 days",
    fabrics: [
      { id: "kente-gold", nameEn: "Royal Kente & Black Crepe", nameFr: "Kente Royal & Crêpe Noir", hex: "#B98D3B", extraNgn: 0, extraUsd: 0 },
      { id: "dashiki-olive", nameEn: "Emerald Print Fusion", nameFr: "Imprimé Émeraude", hex: "#2A5A46", extraNgn: 0, extraUsd: 0 },
    ],
    images: [
      "https://images.unsplash.com/photo-1589156280159-27698a70f29e?auto=format&fit=crop&w=900&q=80",
    ],
    isNewArrival: true,
    reviews: [],
  },
  {
    id: "prod-4",
    slug: "royal-agbada-ceremonial-robe",
    section: "nigerian",
    gender: "male",
    occasionEn: "Wedding & Owambe",
    occasionFr: "Mariage & Grande Cérémonie",
    nameEn: "Sovereign 3-Piece Agbada Set",
    nameFr: "Grand Ensemble Agbada 3 Pièces",
    descriptionEn:
      "Statement three-piece Agbada featuring signature gold hand-embroidery across chest and shoulder drape.",
    descriptionFr:
      "Ensemble Agbada trois pièces d'exception orné de broderies dorées à la main sur le plastron et les épaules.",
    priceNgn: 175000,
    priceUsd: 115,
    isMadeToOrder: true,
    isReadyToWear: false,
    readySizes: [],
    mtoDays: "10–14 days",
    rtwDays: "2–5 days",
    fabrics: [
      { id: "aso-oke-gold", nameEn: "Aso-Oke & Guinea Brocade", nameFr: "Aso-Oke & Bazin Brodé", hex: "#D4B46A", extraNgn: 0, extraUsd: 0 },
      { id: "guinea-ivory", nameEn: "Ivory Cream Brocade", nameFr: "Bazin Crème Ivoire", hex: "#F3EBDD", extraNgn: 10000, extraUsd: 7 },
    ],
    images: [
      "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=900&q=80",
    ],
    isBestSeller: true,
    reviews: [],
  },
  {
    id: "prod-5",
    slug: "tailored-cream-two-piece-power-suit",
    section: "western",
    gender: "female",
    occasionEn: "Office & Smart Casual",
    occasionFr: "Bureau & Chic Décontracté",
    nameEn: "Atelier Cream Two-Piece Blazer Suit",
    nameFr: "Tailleur Deux-Pièces Crème Atelier",
    descriptionEn:
      "Sharp double-breasted blazer and wide-leg trousers cut in structured stretch suiting. Transitions seamlessly from boardroom to dinner.",
    descriptionFr:
      "Veste croisée structurée et pantalon large fluide en tissu tailleur stretch. Du bureau au dîner sans effort.",
    priceNgn: 92000,
    priceUsd: 60,
    isMadeToOrder: true,
    isReadyToWear: true,
    readySizes: ["S", "M", "L"],
    mtoDays: "7–14 days",
    rtwDays: "2–5 days",
    fabrics: [
      { id: "crepe-cream", nameEn: "Ivory Tailored Crepe", nameFr: "Crêpe Tailleur Ivoire", hex: "#F5EFE6", extraNgn: 0, extraUsd: 0 },
      { id: "crepe-black", nameEn: "Midnight Black", nameFr: "Noir Profond", hex: "#141414", extraNgn: 0, extraUsd: 0 },
    ],
    images: [
      "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=900&q=80",
    ],
    isNewArrival: true,
    reviews: [],
  },
  {
    id: "prod-6",
    slug: "gold-beaded-asoebi-reception-dress",
    section: "party",
    gender: "female",
    occasionEn: "Wedding Guest & Party",
    occasionFr: "Invitée de Mariage & Gala",
    nameEn: "Lumière Beaded Reception Gown",
    nameFr: "Robe de Réception Perlée Lumière",
    descriptionEn:
      "Hand-beaded lace and satin reception gown crafted to turn heads at weddings, birthdays, and black-tie galas.",
    descriptionFr:
      "Robe de soirée en dentelle perlée main et satin, pensée pour briller lors des mariages et galas.",
    priceNgn: 145000,
    priceUsd: 95,
    isMadeToOrder: true,
    isReadyToWear: false,
    readySizes: [],
    mtoDays: "10–14 days",
    rtwDays: "2–5 days",
    fabrics: [
      { id: "lace-champagne", nameEn: "Champagne Gold Lace", nameFr: "Dentelle Or Champagne", hex: "#D6B77A", extraNgn: 0, extraUsd: 0 },
      { id: "lace-onyx", nameEn: "Black Velvet & Gold", nameFr: "Velours Noir & Or", hex: "#1D1B1A", extraNgn: 12000, extraUsd: 8 },
    ],
    images: [
      "https://images.unsplash.com/photo-1566174053879-31528523f8ae?auto=format&fit=crop&w=900&q=80",
    ],
    isBestSeller: true,
    reviews: [],
  },
  {
    id: "prod-7",
    slug: "zaynab-silk-trim-abaya",
    section: "modest",
    gender: "female",
    occasionEn: "Modest Luxury & Everyday",
    occasionFr: "Mode Modeste & Quotidien",
    nameEn: "Zaynab Gold-Piped Silk Abaya",
    nameFr: "Abaya Zaynab en Soie Passepoil Or",
    descriptionEn:
      "Graceful flowing open-or-closed abaya in breathable Dubai Nidha & silk blend with understated gold cuff detailing and matching hijab.",
    descriptionFr:
      "Abaya fluide élégante en tissu Nidha & soie respirante avec finitions dorées aux poignets et hijab assorti inclus.",
    priceNgn: 78000,
    priceUsd: 52,
    isMadeToOrder: true,
    isReadyToWear: true,
    readySizes: ["S", "M", "L", "XL"],
    mtoDays: "7–10 days",
    rtwDays: "2–5 days",
    fabrics: [
      { id: "nidha-black", nameEn: "Classic Black Nidha", nameFr: "Nidha Noir Classique", hex: "#0F0F0F", extraNgn: 0, extraUsd: 0 },
      { id: "nidha-taupe", nameEn: "Sand Cream Nidha", nameFr: "Nidha Sable Crème", hex: "#D9CCBA", extraNgn: 0, extraUsd: 0 },
    ],
    images: [
      "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=900&q=80",
    ],
    isNewArrival: true,
    isBestSeller: true,
    reviews: [],
  },
  {
    id: "prod-8",
    slug: "modern-dashiki-street-overshirt",
    section: "african",
    gender: "unisex",
    occasionEn: "Streetwear & Casual",
    occasionFr: "Streetwear & Décontracté",
    nameEn: "Uyo Streetwear Dashiki Overshirt",
    nameFr: "Surchemise Streetwear Dashiki d'Uyo",
    descriptionEn:
      "Relaxed boxy streetwear overshirt cut in thick artisanal cotton with modern African geometric panel print.",
    descriptionFr:
      "Surchemise streetwear coupe ample en coton épais artisanal ornée de motifs géométriques africains modernes.",
    priceNgn: 48000,
    priceUsd: 32,
    isMadeToOrder: true,
    isReadyToWear: true,
    readySizes: ["M", "L", "XL"],
    mtoDays: "7–10 days",
    rtwDays: "2–5 days",
    fabrics: [
      { id: "cotton-black", nameEn: "Black & Cream Print", nameFr: "Noir & Crème Graphique", hex: "#202020", extraNgn: 0, extraUsd: 0 },
      { id: "cotton-gold", nameEn: "Earth Gold Cotton", nameFr: "Coton Ocre Doré", hex: "#B5893C", extraNgn: 0, extraUsd: 0 },
    ],
    images: [
      "https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&w=900&q=80",
    ],
    reviews: [],
  },
];