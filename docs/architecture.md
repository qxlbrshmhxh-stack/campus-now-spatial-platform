# Architecture and spatial workflows

## From student needs to a campus service

```mermaid
flowchart LR
    A["Find a photo spot, meeting place or handover point"] --> B["Explore the map or open a service listing"]
    B --> C["Open a place and inspect its context"]
    C --> D["View linked campus activity or service"]
    D --> E["Use the place as a shared meeting reference"]
```

The diagram shows how a physical venue becomes a usable reference for a social or service interaction. The portfolio implements discovery, linked records and a draft preview.

## Original system observed from the client

```mermaid
flowchart LR
    U["Student"] --> W["WeChat Mini Program<br/>JavaScript, WXML, WXSS"]
    W -->|Spot markers and place selection| M["Native WeChat map and location APIs"]
    W -->|HTTP GET and POST| A["Business API boundary"]
    A -.-> S["Production storage<br/>implementation unverified"]
    Q["Cloud Development sample in source tree"] -->|Sample SDK calls| C["Cloud database capability"]
```

The dashed line denotes an unverified production storage path. The application initialises the WeChat cloud client, and the quickstart function uses the Cloud Development SDK. The role of that sample in live product storage could not be established.

## Place and record relationships in the demo

```mermaid
erDiagram
    CAMPUS ||--o{ PLACE : contains
    PLACE ||--o{ ACTIVITY : hosts
    PLACE ||--o{ SERVICE : anchors
    CAMPUS {
      string name
      int gridWidthMetres
      int gridHeightMetres
    }
    PLACE {
      string id PK
      int markerId UK
      string category
      int xMetres
      int yMetres
    }
    ACTIVITY {
      string id PK
      string placeId FK
      string title
    }
    SERVICE {
      string id PK
      string placeId FK
      string title
    }
```

The fixture is JSON. The keys in the diagram express logical relationships. The original client has reusable spot IDs alongside individual place selections stored with publishing requests. The demo models both activity and service links using the reusable place ID.

## Portfolio isolation

```mermaid
flowchart LR
    subgraph P["Portfolio Demo on local machine"]
      B["Browser preview"]
      W["Guest Mini Program simulator"]
      A["Node.js loopback HTTP API"]
      F["Synthetic JSON fixture"]
      D["In-memory draft preview"]
      B -->|GET| A
      W -->|GET| A
      A --> F
      B --> D
    end
    subgraph R["Original production environment"]
      X["Original client and business services"]
    end
```

The demo server binds to IPv4 loopback. It serves two read-only API routes and four named web resources. Browser resources and data use the same origin. No production code or configuration is required for the demo to run.
