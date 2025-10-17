import { initializeApp, cert } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { readFileSync } from "fs";
import readline from "readline";

// 🗝️ اقرأ ملف الـ Service Account يدوي
const serviceAccount = JSON.parse(
  readFileSync("./configs/serviceAccountKey.json", "utf-8")
);

initializeApp({
  credential: cert(serviceAccount),
});

const db = getFirestore();

// 📥 إعداد readline علشان ناخد إدخال من الكونسول
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

async function ask(question) {
  return new Promise((resolve) => rl.question(question, resolve));
}

async function addReviewDynamic() {
  try {
    const productId = await ask("📦 Product ID: ");
    const userId = await ask("👤 User UID: ");
    const rating = parseInt(await ask("⭐ Rating (1-5): "), 10);
    const comment = await ask("💬 Comment: ");

    if (!productId || !userId || !rating || !comment) {
      console.log("❌ كل الحقول مطلوبة");
      rl.close();
      return;
    }

    const review = {
      userId,
      rating,
      comment,
      createdAt: new Date().toISOString(),
    };

    const ref = await db
      .collection("products")
      .doc(productId)
      .collection("reviews")
      .add(review);

    console.log(`✅ Review added for product: ${productId} (reviewId: ${ref.id})`);
  } catch (err) {
    console.error("❌ Error adding review:", err);
  } finally {
    rl.close();
  }
}

addReviewDynamic();
