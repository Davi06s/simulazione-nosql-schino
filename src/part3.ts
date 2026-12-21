// PARTE 3 - Driver Node/TypeScript
// Completa le funzioni sostituendo i `throw new Error("TODO")`.
// Esecuzione: pnpm part3
import { connect, client } from "./db.js";

type Db = Awaited<ReturnType<typeof connect>>;

/** 3.1 (4 pt) Restituisce i clienti che abitano nella città indicata, ordinati per nome crescente. */
export async function customersByCity(d: Db, city: string) {
  return d.customers
    .find({ "address.city": city })
    .sort({ name: 1 })
    .toArray();
}

/** 3.2 (5 pt) Inserisce un nuovo ordine e restituisce l'_id inserito. */
export async function insertOrder(d: Db, customerId: string, items: { productId: string; qty: number; unitPrice: number }[]) {
  // Suggerimento: _id nel formato "O9999", status "pending", paymentMethod "card",
  // orderDate = data corrente, total = somma di qty * unitPrice.
  const customer = await d.customers.findOne({ _id: customerId });
  if (!customer) {
    throw new Error(`Customer ${customerId} not found`);
  }

  const latestOrder = await d.orders.findOne({}, { sort: { _id: -1 } });
  let nextOrderNumber = 1;
  if (latestOrder) {
    const match = /^O(\d+)$/.exec(latestOrder._id);
    if (!match) {
      throw new Error(`Unexpected order ID format: ${latestOrder._id}`);
    }

    const latestOrderNumber = Number(match[1]);
    if (!Number.isSafeInteger(latestOrderNumber)) {
      throw new Error(`Invalid order ID sequence: ${latestOrder._id}`);
    }
    nextOrderNumber = latestOrderNumber + 1;
  }

  const orderId = `O${String(nextOrderNumber).padStart(4, "0")}`;
  const total = items.reduce((sum, item) => sum + item.qty * item.unitPrice, 0);
  const result = await d.orders.insertOne({
    _id: orderId,
    customerId,
    orderDate: new Date(),
    status: "pending",
    paymentMethod: "card",
    shippingCity: customer.address.city,
    items,
    total,
  });

  return result.insertedId;
}

/** 3.3 (5 pt) Decrementa lo stock del prodotto di `qty`. Restituisce true se il prodotto è stato modificato. */
export async function decreaseStock(d: Db, productId: string, qty: number) {
  const result = await d.products.updateOne(
    { _id: productId },
    { $inc: { stock: -qty } },
  );
  return result.modifiedCount === 1;
}

/** 3.4 (4 pt) Elimina tutti gli ordini annullati (status "cancelled") e restituisce quanti ne ha eliminati. */
export async function deleteCancelledOrders(d: Db) {
  const result = await d.orders.deleteMany({ status: "cancelled" });
  return result.deletedCount;
}

/** 3.5 (6 pt) Ricavo totale (qty * unitPrice) per categoria di prodotto, solo ordini "delivered",
 *  ordinato per ricavo decrescente. Output: [{ category, revenue }] */
export async function revenueByCategory(d: Db) {
  return d.orders.aggregate<{ category: string; revenue: number }>([
    { $match: { status: "delivered" } },
    { $unwind: "$items" },
    {
      $lookup: {
        from: "products",
        localField: "items.productId",
        foreignField: "_id",
        as: "product",
      },
    },
    { $unwind: "$product" },
    {
      $group: {
        _id: "$product.category",
        revenue: {
          $sum: {
            $multiply: ["$items.qty", "$items.unitPrice"],
          },
        },
      },
    },
    { $sort: { revenue: -1 } },
    { $project: { _id: 0, category: "$_id", revenue: 1 } },
  ]).toArray();
}

/** 3.6 (6 pt) I `n` clienti che hanno speso di più (somma di `total`, esclusi gli ordini cancellati).
 *  Output: [{ customerId, name, spent, orders }] */
export async function topCustomers(d: Db, n: number) {
  if (!Number.isInteger(n) || n < 1) {
    throw new RangeError("n must be a positive integer");
  }

  return d.orders.aggregate<{
    customerId: string;
    name: string;
    spent: number;
    orders: number;
  }>([
    { $match: { status: { $ne: "cancelled" } } },
    {
      $group: {
        _id: "$customerId",
        spent: { $sum: "$total" },
        orders: { $sum: 1 },
      },
    },
    { $sort: { spent: -1, _id: 1 } },
    { $limit: n },
    {
      $lookup: {
        from: "customers",
        localField: "_id",
        foreignField: "_id",
        as: "customer",
      },
    },
    { $unwind: "$customer" },
    {
      $project: {
        _id: 0,
        customerId: "$_id",
        name: "$customer.name",
        spent: 1,
        orders: 1,
      },
    },
  ]).toArray();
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
