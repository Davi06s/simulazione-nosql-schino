import "dotenv/config";
import { MongoClient, Db } from "mongodb";
import type { Customer, Product, Order } from "./types.js";

const uri = process.env.MONGODB_URI ?? "mongodb://localhost:27017";
const dbName = process.env.DB_NAME ?? "shop";

export const client = new MongoClient(uri);

/** Restituisce il database e le tre collezioni già tipizzate. */
export async function connect() {
  await client.connect();
  const db: Db = client.db(dbName);
  return {
    db,
    customers: db.collection<Customer>("customers"),
    products: db.collection<Product>("products"),
    orders: db.collection<Order>("orders"),
  };
}
