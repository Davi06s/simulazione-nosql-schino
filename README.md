# Simulazione esame NoSQL – MongoDB

Contiene la traccia ([TRACCIA.md](TRACCIA.md)), il dataset (`data/`) e un progetto TypeScript già configurato con il driver `mongodb`.

## Requisiti

- Node.js 18+
- Un'istanza MongoDB (locale su `localhost:27017` oppure Atlas)
- MongoDB Compass

## Setup

```bash
pnpm install
cp .env.example .env     # modifica MONGODB_URI se serve
pnpm seed             # carica data/*.json nel database "shop"
```

### Alternativa: import da Compass

Per ognuna delle collezioni `customers`, `products`, `orders` nel database `shop`: **Add Data → Import JSON or CSV file → data/<nome>.json**. I file sono in Extended JSON, quindi le date vengono importate come `Date`.

## Struttura

| Percorso | Contenuto |
|---|---|
| `TRACCIA.md` | Testo della prova |
| `data/*.json` | Dataset (customers, products, orders) |
| `src/db.ts` | Connessione e collezioni tipizzate |
| `src/types.ts` | Interfacce dei documenti |
| `src/part3.ts` | Esercizi driver da completare (`pnpm part3`) |
| `src/seed.ts` | Caricamento dei dati (`pnpm seed`) |
| `scripts/generate-data.ts` | Rigenera il dataset (deterministico) |

## Comandi

- `pnpm seed` – (ri)carica i dati, svuotando le collezioni
- `pnpm part3` – esegue le funzioni della parte 3
- `pnpm typecheck` – controllo dei tipi
