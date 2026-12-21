# Simulazione esame MongoDB

**Durata consigliata:** 2 ore · **Punteggio totale:** 100 (sufficienza: 60)
**Strumenti consentiti:** Compass, documentazione ufficiale MongoDB, appunti.

## Scenario

Un negozio online salva i suoi dati nel database `shop`, composto da tre collezioni.

**`customers`** (40 documenti)
```json
{ "_id": "C001", "name": "Marco Rossi", "email": "...", "age": 34, "tier": "gold",
  "address": { "city": "Milano", "region": "Lombardia" },
  "interests": ["sport", "tech"], "registeredAt": ISODate("2021-05-12"), "phone": "+39 ..." }
```
`tier` ∈ bronze | silver | gold. `phone` **non è presente in tutti** i documenti. `interests` può essere un array vuoto.

**`products`** (40 documenti)
```json
{ "_id": "P001", "name": "Laptop 14", "category": "elettronica", "price": 799,
  "stock": 42, "rating": 4.3, "tags": ["novità", "premium"] }
```
Categorie: elettronica, libri, casa, sport, abbigliamento.

**`orders`** (150 documenti)
```json
{ "_id": "O0001", "customerId": "C012", "orderDate": ISODate("2023-04-03T10:15:00Z"),
  "status": "delivered", "paymentMethod": "card", "shippingCity": "Roma",
  "items": [ { "productId": "P004", "qty": 2, "unitPrice": 79 } ],
  "total": 158 }
```
`status` ∈ pending | shipped | delivered | cancelled. `paymentMethod` ∈ card | paypal | bank_transfer.
`items[].productId` fa riferimento a `products._id`, `customerId` a `customers._id`.

## Preparazione

Segui il [README](README.md) per avviare Mongo e caricare i dati (da Compass o con `npm run seed`).
Verifica di avere `customers: 40`, `products: 40`, `orders: 150`.

## Consegna

- Parte 1 e 2: scrivi le soluzioni in **`risposte.md`** (crealo nella root), una sezione per esercizio, con la query/pipeline copiata da Compass.
- Parte 3: completa **`src/part3.ts`**.

---

## Parte 1 – Query semplici (30 punti, 3 per esercizio)

Da svolgere in Compass (`find`, con filter / project / sort / limit / skip).

1. Tutti i clienti di tier `gold`.
2. Clienti con età tra 25 e 40 anni (estremi inclusi) che abitano a `Milano` **oppure** `Roma`.
3. Clienti che **non** hanno il campo `phone`.
4. Clienti con `tier` `gold` o `silver` e almeno un interesse: restituisci solo `name`, `tier` e `address.city`, senza `_id`.
5. Prodotti della categoria `elettronica` con prezzo inferiore a 100, ordinati per prezzo decrescente.
6. Prodotti che hanno il tag `offerta` e stock maggiore di 0.
7. I 5 prodotti con rating più alto (a parità di rating, il più economico per primo).
8. Terza pagina di prodotti ordinati per nome crescente, con pagine da 10 elementi (cioè i prodotti dal 21° al 30°).
9. Ordini consegnati (`delivered`) pagati con `paypal` il cui totale è superiore a 300.
10. Ordini che contengono almeno una riga con `qty` maggiore o uguale a 3 (suggerimento: `$elemMatch` o dot notation).

## Parte 2 – Aggregazioni (40 punti, 5 per esercizio)

Da svolgere in Compass (tab *Aggregations*). Riporta la pipeline completa in `risposte.md`.

1. Numero di ordini per `status`, ordinati dal più numeroso.
2. Per ogni categoria di prodotto: prezzo medio, prezzo massimo e numero di prodotti. Ordina per prezzo medio decrescente.
3. Per ogni mese del 2023 (campo `orderDate`): numero di ordini e incasso totale (`total`), esclusi gli ordini `cancelled`. Ordina per mese crescente.
4. I 5 clienti che hanno speso di più (somma di `total`, esclusi gli annullati). Il risultato deve contenere nome del cliente (non solo l'id), numero di ordini e totale speso.
5. Per ogni ordine, aggiungi i dati del cliente tramite `$lookup`; restituisci solo `_id` dell'ordine, `total` e `name` e `address.city` del cliente. Mostra gli ordini la cui `shippingCity` è **diversa** dalla città di residenza del cliente.
6. I 5 prodotti più venduti in termini di quantità totale (`$unwind` su `items`, escludi gli ordini annullati), con nome del prodotto e quantità venduta.
7. Ricavo (qty × unitPrice) per categoria di prodotto, solo ordini `delivered`, ordinato per ricavo decrescente. (Servono `$unwind` + `$lookup` + `$group`.)
8. Per ogni tier di cliente: numero di clienti che hanno effettuato almeno un ordine e spesa media per cliente. (Suggerimento: raggruppa prima per cliente, poi per tier.)

## Parte 3 – Driver Node.js / TypeScript (30 punti)

Apri `src/part3.ts` e implementa le sei funzioni indicate (3.1 – 3.6, punteggio indicato nei commenti).
La connessione e le collezioni tipizzate sono già fornite da `connect()` in `src/db.ts`.
Esegui con `npm run part3`: ogni funzione viene chiamata e il risultato stampato.

Requisiti: nessun filtraggio lato JavaScript quando può essere fatto da MongoDB; usa il metodo più appropriato (`find`, `insertOne`, `updateOne` con operatori, `deleteMany`, `aggregate`).

> Nota: le funzioni 3.2, 3.3 e 3.4 modificano i dati. Per ripristinarli: `npm run seed`.

## Criteri di valutazione

- Correttezza del risultato.
- Uso appropriato degli operatori (es. `$in`, `$or`, `$exists`, `$inc`, `$unwind`, `$lookup`).
- Pulizia: proiezioni utili, niente dati inutili, codice TypeScript tipizzato e leggibile.
