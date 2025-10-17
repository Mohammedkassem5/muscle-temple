import { readFileSync } from "fs";
import { initializeApp, cert } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";

const serviceAccount = JSON.parse(
  readFileSync(new URL("../configs/serviceAccountKey.json", import.meta.url))
);

initializeApp({
  credential: cert(serviceAccount),
});

const db = getFirestore();

async function uploadProducts() {
  const products = JSON.parse(
    readFileSync(new URL("../data/products-seed.json", import.meta.url))
  );

  for (const product of products) {
    const ref = db.collection("products").doc(product.id);
    await ref.set(product, { merge: true });

    console.log(`✅ Uploaded: ${product.id} → ${product.name}`);
  }

  console.log("✨ Done uploading products with Admin SDK!");
}

uploadProducts().catch((err) => {
  console.error("❌ Error uploading products:", err);
});
