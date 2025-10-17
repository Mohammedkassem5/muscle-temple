import { initializeApp, cert } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { readFileSync } from "fs";

// 🔑 service account
import serviceAccount from "../configs/serviceAccountKey.json" assert { type: "json" };

initializeApp({
  credential: cert(serviceAccount),
});

const db = getFirestore();

async function createTestOrder() {
  const order = {
    userId: "4z9Ez1n39ka6Bl2IEtiEE65XtXH3", // خليها UID حقيقي من users عندك
    items: [
      { productId: "whey-100", qty: 2, price: 2499 },
      { productId: "creatine-powder", qty: 1, price: 899 },
    ],
    status: "delivered",
    total: 5897,
    createdAt: new Date().toISOString(),
  };

  const ref = await db.collection("orders").add(order);
  console.log(`✅ Test order created with ID: ${ref.id}`);
}

createTestOrder().catch(console.error);
