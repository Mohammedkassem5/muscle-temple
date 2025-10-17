// scripts/verifyProductsCountAdmin.js
import { initializeApp, cert } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import fs from "fs";


const serviceAccount = JSON.parse(
fs.readFileSync(new URL("../configs/serviceAccountKey.json", import.meta.url))
);


initializeApp({ credential: cert(serviceAccount) });
const db = getFirestore();


async function verify() {
const snap = await db.collection("products").get();
console.log(`📦 Products in Firestore: ${snap.size}`);
}


verify().catch(console.error);