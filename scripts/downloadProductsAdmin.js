// scripts/downloadProductsAdmin.js
import { initializeApp, cert } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import fs from "fs";


const serviceAccount = JSON.parse(
fs.readFileSync(new URL("../configs/serviceAccountKey.json", import.meta.url))
);


initializeApp({ credential: cert(serviceAccount) });
const db = getFirestore();


async function backupProducts() {
const snap = await db.collection("products").get();
const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
const ts = new Date().toISOString().slice(0, 10).replace(/-/g, "");
const outPath = new URL(`../data/products-backup-${ts}.json`, import.meta.url);
fs.writeFileSync(outPath, JSON.stringify(items, null, 2));
console.log(`💾 Saved backup → ${outPath.pathname} (${items.length} items)`);
}


backupProducts().catch(console.error);