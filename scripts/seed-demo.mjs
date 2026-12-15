// Fills the local emulators with two demo accounts. Run through `npm run dev:demo`.
import { initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";

if (
  !process.env.FIRESTORE_EMULATOR_HOST ||
  !process.env.FIREBASE_AUTH_EMULATOR_HOST
) {
  console.error("Refusing to run: the Firebase emulators aren't active.");
  process.exit(1);
}

/** "MM-DD-YYYY", `days` days before today. */
const ago = (days) => {
  const d = new Date();
  d.setDate(d.getDate() - days);
  const pad = (n) => String(n).padStart(2, "0");
  return `${pad(d.getMonth() + 1)}-${pad(d.getDate())}-${d.getFullYear()}`;
};

const S = "Sneaker";
const C = "Clothing";
const X = "Collectible";

// name, size, category, cost, bought (days ago), platform
const unsold = [
  ["Jordan 4 Military Blue", "10", S, 215, 6, null],
  ["Nike Dunk Low Grey Fog", "9.5", S, 110, 18, "StockX"],
  ["Yeezy Slide Onyx", "11", S, 70, 34, "Goat"],
  ["New Balance 2002R Rain Cloud", "10.5", S, 150, 66, "eBay"],
  ["Asics Gel-Kayano 14 Cream", "9", S, 145, 97, null],
  ["Carhartt Detroit Jacket", "L", C, 85, 41, "Grailed"],
  ["Stussy 8 Ball Fleece", "M", C, 160, 75, "Depop"],
  ["Arc'teryx Beta Jacket", "M", C, 310, 12, null],
  ["Pokemon Elite Trainer Box", "", X, 50, 3, null],
  ["Lego Star Wars X-Wing", "", X, 190, 130, "eBay"],
];
// name, size, category, cost, bought, platform, sale price, sold, shipping
const sold = [
  ["Jordan 1 Low Travis Scott", "10", S, 150, 25, "StockX", 980, 4, null],
  ["Nike SB Dunk Jarritos", "9", S, 125, 40, "Goat", 265, 9, null],
  ["Adidas Samba OG White", "8.5", S, 100, 52, "eBay", 118, 16, 11.5],
  ["New Balance 550 Green", "11", S, 110, 88, "StockX", 95, 27, null],
  ["Supreme Box Logo Hoodie", "L", C, 168, 70, "Grailed", 420, 33, 9.8],
  ["Jordan 11 Gratitude", "10.5", S, 225, 110, "Goat", 310, 48, null],
  ["Essentials Hoodie Oat", "M", C, 90, 120, "Depop", 135, 61, 7.25],
  ["Vintage Nirvana Tee", "XL", C, 40, 165, "Grailed", 185, 102, 6],
  ["Pokemon Booster Box 151", "", X, 165, 190, "eBay", 290, 121, 10],
  ["Bape Shark Hoodie", "M", C, 280, 210, "Mercari", 395, 140, 12],
  ["Funko Pop Grail", "", X, 60, 240, "Mercari", 45, 172, 5],
  ["PlayStation 5 Slim", "", null, 400, 255, "OfferUp", 470, 236, null],
];
const expenses = [
  [5, "Shipping supplies", 42.6, "Boxes and tape"],
  [20, "Subscriptions & software", 19.99, "Listing app"],
  [45, "Travel & mileage", 31.4, "Thrift run"],
  [80, "Authentication & cleaning", 28, "Sneaker cleaner"],
];

const products = [...unsold, ...sold].map(
  (
    [
      name,
      size,
      category,
      purchasePrice,
      bought,
      platform,
      salePrice,
      soldAgo,
      shipping,
    ],
    i,
  ) => ({
    id: `demo-${i + 1}`,
    name,
    size,
    sku: `FA-${String(i + 1).padStart(3, "0")}`,
    category,
    platform,
    purchasePrice,
    purchaseDate: ago(bought),
    dateAdded: ago(bought),
    status: salePrice ? "Sold" : platform ? "Listed" : "Unlisted",
    salePrice: salePrice ?? null,
    saleDate: salePrice ? ago(soldAgo) : null,
    fees: null,
    shippingCost: shipping ?? null,
    notes: null,
  }),
);

const accounts = [
  {
    uid: "demo-pro",
    displayName: "Alex Demo",
    email: "pro@example.com",
    data: {
      isPro: true,
      products,
      expenses: expenses.map(([days, category, amount, note], i) => ({
        id: `expense-${i + 1}`,
        date: ago(days),
        category,
        amount,
        note,
      })),
    },
  },
  {
    uid: "demo-new",
    displayName: "Sam New",
    email: "new@example.com",
    data: { products: [] },
  },
];

initializeApp({ projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID });

const result = await getAuth().importUsers(
  accounts.map(({ uid, displayName, email }) => ({
    uid,
    displayName,
    email,
    emailVerified: true,
    providerData: [
      { uid: email, email, displayName, providerId: "google.com" },
    ],
  })),
);
if (result.failureCount) throw result.errors[0].error;

for (const { uid, displayName, email, data } of accounts) {
  await getFirestore()
    .doc(`users/${uid}`)
    .set({
      displayName,
      email,
      photoURL: null,
      createdAt: new Date().toISOString(),
      ...data,
    });
}

console.log(
  "Demo accounts ready: Alex Demo (Pro, with items) and Sam New (empty).",
);
process.exit(0);
