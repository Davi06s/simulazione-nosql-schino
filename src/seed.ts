// Carica data/*.json nel database (alternativa all'import da Compass).
// ATTENZIONE: svuota le collezioni prima di inserire.
import { readFileSync } from "node:fs";
import { BSON } from "mongodb";
const { EJSON } = BSON;
import { connect, client } from "./db.js";

const { db } = await connect();
for (const name of ["customers", "products", "orders"]) {
  const docs = EJSON.parse(readFileSync(`data/${name}.json`, "utf8"), { relaxed: false }) as any[];
  await db.collection(name).deleteMany({});
  const res = await db.collection(name).insertMany(docs);
  console.log(`${name}: ${res.insertedCount} documenti inseriti`);
}
await client.close();
