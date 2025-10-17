import admin from "firebase-admin";
import { readFileSync } from "fs";
import { join } from "path";

// 📌 حمل مفتاح الخدمة
const serviceAccount = JSON.parse(
  readFileSync(join(process.cwd(), "configs", "serviceAccountKey.json"), "utf8")
);

// ✅ Initialize Admin SDK
if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
  });
}

const db = admin.firestore();

async function listProducts() {
  try {
    const snapshot = await db.collection("products").get();
    console.log("📦 Products in Firestore:");
    snapshot.forEach((doc) => {
      console.log(`ID: ${doc.id}`, doc.data().name);
    });
  } catch (err) {
    console.error("❌ Error listing products:", err);
  } finally {
    process.exit();
  }
}

listProducts();
