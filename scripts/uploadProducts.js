// scripts/uploadProducts.js
import { initializeApp } from "firebase/app";
import { getFirestore, collection, addDoc } from "firebase/firestore";
import fs from "fs";

// 🟢 اقرأ المنتجات من ملف JSON
const products = JSON.parse(
  fs.readFileSync(new URL("../data/products-seed.json", import.meta.url))
);

// ⚡ دخل هنا بيانات مشروع Firebase بتاعك
const firebaseConfig = {
  apiKey: "AIzaSyB1YOSH6N0ZvTPyV-bQWJMAYOEyzdnyW_Y",
  authDomain: "gym-supplements-store.firebaseapp.com",
  projectId: "gym-supplements-store"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function uploadProducts() {
  const colRef = collection(db, "products");
  for (const p of products) {
    await addDoc(colRef, {
      ...p,
      createdAt: new Date(),
      updatedAt: new Date()
    });
    console.log(`✅ Uploaded: ${p.name}`);
  }
}

uploadProducts()
  .then(() => console.log("✨ Done uploading products!"))
  .catch((err) => console.error("❌ Error uploading:", err));