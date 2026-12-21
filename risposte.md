## Parte 1

### 1. Clienti gold

Filtro: `{ "tier": "gold" }`

### 2. Clienti per età e città

Filtro: `{ "age": { "$gte": 25, "$lte": 40 }, "$or": [{ "address.city": "Milano" }, { "address.city": "Roma" }] }`

### 3. Clienti senza telefono

Filtro: `{ "phone": { "$exists": false } }`

### 4. Clienti gold o silver con almeno un interesse

**Filter**

```json
{
  "tier": { "$in": ["gold", "silver"] },
  "interests.0": { "$exists": true }
}
```

**Project**

```json
{
  "_id": 0,
  "name": 1,
  "tier": 1,
  "address.city": 1
}
```

### 5. Prodotti elettronici con prezzo inferiore a 100

**Filter**

```json
{
  "category": "elettronica",
  "price": { "$lt": 100 }
}
```

**Sort**

```json
{
  "price": -1
}
```

### 6. Prodotti con tag offerta e stock positivo

**Filter**

```json
{
  "tags": "offerta",
  "stock": { "$gt": 0 }
}
```

### 7. Cinque prodotti con rating più alto

**Filter**

```json
{}
```

**Sort**

```json
{ "rating": -1, "price": 1 }
```

**Limit**

```text
5
```

### 8. Terza pagina di prodotti ordinati per nome

**Filter**

```json
{}
```

**Sort**

```json
{ "name": 1 }
```

**Skip:** 20
**Limit:** 10

### 9. Ordini consegnati, pagati con PayPal, sopra 300

**Filter**

```json
{
  "status": "delivered",
  "paymentMethod": "paypal",
  "total": { "$gt": 300 }
}
```

### 10. Ordini con almeno un articolo in quantità >= 3

**Filter**

```json
{
  "items": {
    "$elemMatch": {
      "qty": { "$gte": 3 }
    }
  }
}
```

## Parte 2 – Aggregazioni

### 1. Numero di ordini per status

```json
[
  {
    "$group": {
      "_id": "$status",
      "orderCount": { "$sum": 1 }
    }
  },
  {
    "$sort": { "orderCount": -1 }
  }
]
```

### 2. Prezzo medio, massimo e numero di prodotti per categoria

```json
[
  {
    "$group": {
      "_id": "$category",
      "avgPrice": { "$avg": "$price" },
      "maxPrice": { "$max": "$price" },
      "productCount": { "$sum": 1 }
    }
  },
  {
    "$sort": { "avgPrice": -1 }
  }
]
```

### 3. Numero di ordini e incasso per mese nel 2023

```json
[
  {
    "$match": {
      "status": { "$ne": "cancelled" },
      "orderDate": {
        "$gte": { "$date": "2023-01-01T00:00:00.000Z" },
        "$lt": { "$date": "2024-01-01T00:00:00.000Z" }
      }
    }
  },
  {
    "$group": {
      "_id": { "$month": "$orderDate" },
      "orderCount": { "$sum": 1 },
      "revenue": { "$sum": "$total" }
    }
  },
  {
    "$sort": { "_id": 1 }
  }
]
```

### 4. Cinque clienti che hanno speso di più

```json
[
  {
    "$match": {
      "status": { "$ne": "cancelled" }
    }
  },
  {
    "$group": {
      "_id": "$customerId",
      "spent": { "$sum": "$total" },
      "orderCount": { "$sum": 1 }
    }
  },
  {
    "$sort": {
      "spent": -1,
      "_id": 1
    }
  },
  {
    "$limit": 5
  },
  {
    "$lookup": {
      "from": "customers",
      "localField": "_id",
      "foreignField": "_id",
      "as": "customer"
    }
  },
  {
    "$unwind": "$customer"
  },
  {
    "$project": {
      "_id": 0,
      "customerId": "$_id",
      "name": "$customer.name",
      "orderCount": 1,
      "spent": 1
    }
  }
]
```

### 5. Ordini con città di spedizione diversa dalla residenza

```json
[
  {
    "$lookup": {
      "from": "customers",
      "localField": "customerId",
      "foreignField": "_id",
      "as": "customer"
    }
  },
  {
    "$unwind": "$customer"
  },
  {
    "$match": {
      "$expr": {
        "$ne": [
          "$shippingCity",
          "$customer.address.city"
        ]
      }
    }
  },
  {
    "$project": {
      "_id": 1,
      "total": 1,
      "name": "$customer.name",
      "address.city": "$customer.address.city"
    }
  }
]
```

### 6. Cinque prodotti più venduti per quantità

```json
[
  {
    "$match": {
      "status": { "$ne": "cancelled" }
    }
  },
  {
    "$unwind": "$items"
  },
  {
    "$group": {
      "_id": "$items.productId",
      "quantitySold": { "$sum": "$items.qty" }
    }
  },
  {
    "$sort": {
      "quantitySold": -1,
      "_id": 1
    }
  },
  {
    "$limit": 5
  },
  {
    "$lookup": {
      "from": "products",
      "localField": "_id",
      "foreignField": "_id",
      "as": "product"
    }
  },
  {
    "$unwind": "$product"
  },
  {
    "$project": {
      "_id": 0,
      "name": "$product.name",
      "quantitySold": 1
    }
  }
]
```

### 7. Ricavo per categoria dai soli ordini consegnati

```json
[
  {
    "$match": {
      "status": "delivered"
    }
  },
  {
    "$unwind": "$items"
  },
  {
    "$lookup": {
      "from": "products",
      "localField": "items.productId",
      "foreignField": "_id",
      "as": "product"
    }
  },
  {
    "$unwind": "$product"
  },
  {
    "$group": {
      "_id": "$product.category",
      "revenue": {
        "$sum": {
          "$multiply": [
            "$items.qty",
            "$items.unitPrice"
          ]
        }
      }
    }
  },
  {
    "$sort": {
      "revenue": -1
    }
  },
  {
    "$project": {
      "_id": 0,
      "category": "$_id",
      "revenue": 1
    }
  }
]
```

### 8. Clienti con almeno un ordine e spesa media per tier

```json
[
  {
    "$group": {
      "_id": "$customerId",
      "spent": { "$sum": "$total" }
    }
  },
  {
    "$lookup": {
      "from": "customers",
      "localField": "_id",
      "foreignField": "_id",
      "as": "customer"
    }
  },
  {
    "$unwind": "$customer"
  },
  {
    "$group": {
      "_id": "$customer.tier",
      "customerCount": { "$sum": 1 },
      "avgSpendPerCustomer": { "$avg": "$spent" }
    }
  },
  {
    "$sort": { "_id": 1 }
  }
]
```
