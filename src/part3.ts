// PARTE 3 - Driver Node/TypeScript
// Completa le funzioni sostituendo i `throw new Error("TODO")`.
// Esecuzione: npm run part3
import { connect, client } from "./db.js";

type Db = Awaited<ReturnType<typeof connect>>;

/** 3.1 (4 pt) Restituisce i clienti che abitano nella città indicata, ordinati per nome crescente. */
export async function customersByCity(d: Db, city: string) {
  throw new Error("TODO 3.1");
}

/** 3.2 (5 pt) Inserisce un nuovo ordine e restituisce l'_id inserito. */
export async function insertOrder(d: Db, customerId: string, items: { productId: string; qty: number; unitPrice: number }[]) {
  // Suggerimento: _id nel formato "O9999", status "pending", paymentMethod "card",
  // orderDate = data corrente, total = somma di qty * unitPrice.
  throw new Error("TODO 3.2");
}

/** 3.3 (5 pt) Decrementa lo stock del prodotto di `qty`. Restituisce true se il prodotto è stato modificato. */
export async function decreaseStock(d: Db, productId: string, qty: number) {
  throw new Error("TODO 3.3");
}

/** 3.4 (4 pt) Elimina tutti gli ordini annullati (status "cancelled") e restituisce quanti ne ha eliminati. */
export async function deleteCancelledOrders(d: Db) {
  throw new Error("TODO 3.4");
}

/** 3.5 (6 pt) Ricavo totale (qty * unitPrice) per categoria di prodotto, solo ordini "delivered",
 *  ordinato per ricavo decrescente. Output: [{ category, revenue }] */
export async function revenueByCategory(d: Db) {
  throw new Error("TODO 3.5");
}

/** 3.6 (6 pt) I `n` clienti che hanno speso di più (somma di `total`, esclusi gli ordini cancellati).
 *  Output: [{ customerId, name, spent, orders }] */
export async function topCustomers(d: Db, n: number) {
  throw new Error("TODO 3.6");
}

async function main() {
  const d = await connect();
  const steps: [string, () => Promise<unknown>][] = [
    ["3.1 customersByCity('Milano')", () => customersByCity(d, "Milano")],
    ["3.2 insertOrder", () => insertOrder(d, "C001", [{ productId: "P001", qty: 1, unitPrice: 799 }])],
    ["3.3 decreaseStock('P001', 2)", () => decreaseStock(d, "P001", 2)],
    ["3.4 deleteCancelledOrders", () => deleteCancelledOrders(d)],
    ["3.5 revenueByCategory", () => revenueByCategory(d)],
    ["3.6 topCustomers(5)", () => topCustomers(d, 5)],
  ];
  for (const [label, fn] of steps) {
    console.log(`\n=== ${label}`);
    try {
      console.dir(await fn(), { depth: null });
    } catch (e) {
      console.log("ERRORE:", (e as Error).message);
    }
  }
  await client.close();
}

main();
