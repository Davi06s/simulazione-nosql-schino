// Genera i dataset in data/*.json (Extended JSON, importabili da Compass).
// Generatore deterministico: rieseguendolo si ottiene sempre lo stesso risultato.
import { writeFileSync } from "node:fs";

let seed = 20240607;
const rnd = () => {
  seed = (seed * 1664525 + 1013904223) % 4294967296;
  return seed / 4294967296;
};
const int = (a: number, b: number) => a + Math.floor(rnd() * (b - a + 1));
const pick = <T>(arr: T[]): T => arr[Math.floor(rnd() * arr.length)];
const pad = (n: number, l = 3) => String(n).padStart(l, "0");
const date = (d: Date) => ({ $date: d.toISOString() });

const firstNames = ["Marco", "Giulia", "Luca", "Sara", "Andrea", "Chiara", "Matteo", "Elena", "Davide", "Martina", "Paolo", "Francesca", "Simone", "Alessia", "Stefano", "Laura", "Giorgio", "Valentina", "Fabio", "Silvia"];
const lastNames = ["Rossi", "Bianchi", "Verdi", "Esposito", "Ferrari", "Romano", "Colombo", "Ricci", "Marino", "Greco", "Bruno", "Gallo", "Conti", "De Luca", "Costa"];
const cities: [string, string][] = [["Milano", "Lombardia"], ["Roma", "Lazio"], ["Torino", "Piemonte"], ["Napoli", "Campania"], ["Bologna", "Emilia-Romagna"], ["Firenze", "Toscana"], ["Genova", "Liguria"], ["Palermo", "Sicilia"]];
const tiers = ["bronze", "silver", "gold"];

const customers = Array.from({ length: 40 }, (_, i) => {
  const fn = pick(firstNames), ln = pick(lastNames);
  const [city, region] = pick(cities);
  const n = int(0, 3);
  return {
    _id: `C${pad(i + 1)}`,
    name: `${fn} ${ln}`,
    email: `${fn}.${ln}${i + 1}@example.com`.toLowerCase().replace(/ /g, ""),
    age: int(18, 70),
    tier: pick(tiers),
    address: { city, region },
    interests: Array.from(new Set(Array.from({ length: n }, () => pick(["sport", "tech", "casa", "libri", "viaggi", "musica"])))),
    registeredAt: date(new Date(Date.UTC(2021, int(0, 11), int(1, 28)))),
    // alcuni clienti non hanno il campo phone di proposito
    ...(rnd() > 0.35 ? { phone: `+39 3${int(10, 99)} ${int(100000, 999999)}` } : {}),
  };
});

const catalog: [string, string, number][] = [
  ["Laptop 14", "elettronica", 799], ["Smartphone X", "elettronica", 599], ["Cuffie Wireless", "elettronica", 89],
  ["Tastiera Meccanica", "elettronica", 79], ["Monitor 27", "elettronica", 229], ["Webcam HD", "elettronica", 49],
  ["Mouse Ergonomico", "elettronica", 39], ["Powerbank 20000", "elettronica", 35], ["Smartwatch", "elettronica", 149], ["Tablet 10", "elettronica", 329],
  ["Romanzo Giallo", "libri", 14], ["Manuale NoSQL", "libri", 42], ["Guida TypeScript", "libri", 38], ["Atlante Mondiale", "libri", 29], ["Libro di Cucina", "libri", 24], ["Fumetto Deluxe", "libri", 19],
  ["Lampada da Tavolo", "casa", 34], ["Set Pentole", "casa", 119], ["Aspirapolvere", "casa", 199], ["Bollitore", "casa", 29], ["Cuscino Memory", "casa", 25], ["Tappeto Salotto", "casa", 89], ["Macchina Caffè", "casa", 99], ["Frullatore", "casa", 59],
  ["Racchetta Tennis", "sport", 84], ["Scarpe Running", "sport", 109], ["Zaino Trekking", "sport", 69], ["Tappetino Yoga", "sport", 22], ["Pallone Calcio", "sport", 27], ["Manubri 10kg", "sport", 45], ["Bicicletta City", "sport", 349], ["Borraccia Termica", "sport", 18],
  ["T-shirt Cotone", "abbigliamento", 15], ["Jeans Slim", "abbigliamento", 55], ["Giacca Invernale", "abbigliamento", 129], ["Felpa", "abbigliamento", 45], ["Sneakers", "abbigliamento", 79], ["Cappello Lana", "abbigliamento", 17], ["Sciarpa", "abbigliamento", 21], ["Zaino Urbano", "abbigliamento", 49],
];
const tagPool = ["novità", "offerta", "bestseller", "eco", "premium"];
const products = catalog.map(([name, category, price], i) => ({
  _id: `P${pad(i + 1)}`,
  name,
  category,
  price,
  stock: int(0, 120),
  rating: Math.round((3 + rnd() * 2) * 10) / 10,
  tags: Array.from(new Set(Array.from({ length: int(0, 3) }, () => pick(tagPool)))),
}));

const statuses = ["pending", "shipped", "delivered", "delivered", "delivered", "cancelled"];
const payments = ["card", "paypal", "bank_transfer"];
const orders = Array.from({ length: 150 }, (_, i) => {
  const c = pick(customers);
  const lines = Array.from(new Set(Array.from({ length: int(1, 4) }, () => int(0, products.length - 1)))).map((pi) => ({
    productId: products[pi]._id,
    qty: int(1, 3),
    unitPrice: products[pi].price,
  }));
  return {
    _id: `O${pad(i + 1, 4)}`,
    customerId: c._id,
    orderDate: date(new Date(Date.UTC(2023, int(0, 11), int(1, 28), int(8, 20), int(0, 59)))),
    status: pick(statuses),
    paymentMethod: pick(payments),
    shippingCity: rnd() > 0.2 ? c.address.city : pick(cities)[0],
    items: lines,
    total: lines.reduce((s, l) => s + l.qty * l.unitPrice, 0),
  };
});

const write = (n: string, d: unknown) => writeFileSync(`data/${n}.json`, JSON.stringify(d, null, 2) + "\n");
write("customers", customers);
write("products", products);
write("orders", orders);
console.log(`customers=${customers.length} products=${products.length} orders=${orders.length}`);
