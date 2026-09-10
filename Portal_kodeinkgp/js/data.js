/* ===== FEST CONFIG ===== */
const FEST = {
  name: "FEST 2026",
  tagline: "KodeinKGP · IIT Kharagpur",
  dates: "Jan 15–18, 2026",
  venue: "Netaji Auditorium, IIT Kharagpur",
  currency: "₹",
  bookingFee: 49
};

/* ===== ARTISTS ===== */
const ARTISTS = [
  { id: "a1", name: "Neon Mirage",    genre: "Indie Electronic", price: 450, img: "https://picsum.photos/seed/neonmirage/400/400" },
  { id: "a2", name: "Kabir Sen",      genre: "Sufi Rock",        price: 600, img: "https://picsum.photos/seed/kabirsen/400/400" },
  { id: "a3", name: "The Tolly Beat", genre: "Hip Hop",          price: 550, img: "https://picsum.photos/seed/tollybeat/400/400" },
  { id: "a4", name: "Ananya Rao",     genre: "Classical Fusion", price: 400, img: "https://picsum.photos/seed/ananyarao/400/400" },
  { id: "a5", name: "Static Bloom",   genre: "Alt Rock",         price: 500, img: "https://picsum.photos/seed/staticbloom/400/400" },
  { id: "a6", name: "DJ Vortex",      genre: "Techno",           price: 700, img: "https://picsum.photos/seed/djvortex/400/400" }
];

/* ===== FOOD ===== */
const FOOD = [
  { id: "f1", name: "Butter Chicken Roll", price: 120, emoji: "🌯" },
  { id: "f2", name: "Kolkata Biryani",     price: 180, emoji: "🍛" },
  { id: "f3", name: "Cheese Loaded Fries", price: 110, emoji: "🍟" },
  { id: "f4", name: "Filter Coffee",       price:  60, emoji: "☕" },
  { id: "f5", name: "Gulab Jamun (2 pc)",  price:  70, emoji: "🍮" },
  { id: "f6", name: "Cold Coco",           price:  90, emoji: "🥤" }
];

/* ===== GAMES & ACTIVITIES ===== */
const GAMES = [
  { id: "g1", name: "Laser Tag Arena",  price: 250, emoji: "🎯" },
  { id: "g2", name: "VR Racing Pod",    price: 300, emoji: "🏎️" },
  { id: "g3", name: "Escape Room",      price: 350, emoji: "🔐" },
  { id: "g4", name: "Bungee Trampoline",price: 200, emoji: "🤸" }
];

/* ===== PASS TIERS ===== */
const PASSES = [
  {
    id: "p1",
    tier: "Bronze",
    price: 499,
    accent: "#b45309",
    foodDiscount: 0,
    perks: [
      "Entry to all 4 days",
      "General standing zone",
      "Fest merchandise sticker pack"
    ]
  },
  {
    id: "p2",
    tier: "Silver",
    price: 899,
    accent: "#64748b",
    foodDiscount: 0.10,
    perks: [
      "Entry to all 4 days",
      "Priority seating zone",
      "Fest T-shirt + sticker pack",
      "10% off on all food stalls"
    ]
  },
  {
    id: "p3",
    tier: "Gold",
    price: 1499,
    accent: "#d97706",
    foodDiscount: 0.20,
    perks: [
      "Entry to all 4 days",
      "Front-row VIP zone",
      "Fest hoodie + goodie bag",
      "20% off on all food stalls",
      "Artist meet & greet access"
    ]
  }
];

/* ===== HELPER ===== */
function findById(list, id) {
  return list.find(item => item.id === id);
}