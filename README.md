# SentinelAI 🛡️

SentinelAI is an advanced, AI-powered intelligence platform built to bridge the gap between raw civilian cybercrime complaints and actionable law enforcement intelligence. By using localized Natural Language Processing (NLP), graph database principles, and vision models, it automatically detects fraud rings, scores threat levels, and visualizes criminal networks in real time.

---

## 🌟 Key Features

1. **Citizen Reporting Portal**: A public-facing interface where victims can report fraud using natural language.
2. **Local NLP Engine**: Instantly parses raw text to extract entities (phone numbers, UPI IDs, emails), determines the scam type, and assigns a Risk Score (0-100) — all running 100% locally with zero API costs.
3. **Network Fraud Graph**: Visualizes connections between seemingly unrelated police reports, grouping them into "Fraud Rings" to target criminal syndicates.
4. **AI Investigator Copilot**: A chat interface for officers to interact with the database using natural language (search reports, trace entities, generate case summaries).
5. **Geospatial Crime Map**: Renders geographical coordinates of crime reports to visualize fraud hotspots.
6. **Counterfeit Currency Scanner**: Uses external Vision LLMs to analyze images of confiscated currency against security guidelines.

---

## 🏗️ Platform Architecture

SentinelAI follows a modern, decoupled architecture using Serverless API routes and a hybrid intelligence engine.

```mermaid
graph TD
    %% Styling
    classDef user fill:#6366f1,stroke:#4f46e5,stroke-width:2px,color:#fff
    classDef ui fill:#1e293b,stroke:#3b82f6,stroke-width:2px,color:#fff
    classDef api fill:#0f172a,stroke:#10b981,stroke-width:2px,color:#fff
    classDef core fill:#020617,stroke:#f59e0b,stroke-width:2px,color:#fff
    classDef external fill:#475569,stroke:#94a3b8,stroke-width:2px,color:#fff

    %% User Layer
    subgraph Users ["User Layer"]
        Citizen(["👤 Citizen Users"]) ::: user
        Officer(["👮 Law Enforcement Officers"]) ::: user
    end

    %% Presentation Layer (Frontend)
    subgraph Presentation ["Presentation Layer (Next.js / React)"]
        CP[Citizen Portal] ::: ui
        
        subgraph OCC ["Officer Command Center"]
            D[Live Dashboard] ::: ui
            M[Leaflet Crime Map] ::: ui
            G[Network Fraud Graph] ::: ui
            C[AI Chat Copilot] ::: ui
            V[Counterfeit Scanner] ::: ui
        end
    end

    %% API Layer (Backend)
    subgraph APILayer ["API Layer (Next.js Serverless Routes)"]
        API_1[/api/score-input] ::: api
        API_2[/api/copilot] ::: api
        API_3[/api/graph] ::: api
        API_4[/api/counterfeit] ::: api
    end

    %% Intelligence Layer
    subgraph Intelligence ["Intelligence Engine"]
        NLP{{Local NLP Pattern Matcher<br/>Risk Scoring & Extraction}} ::: core
        Tools{{Copilot Tools<br/>Case Summaries}} ::: core
        Vision[[OpenRouter API<br/>Vision Models]] ::: external
    end

    %% Data Layer
    subgraph DataLayer ["Data Persistence Layer"]
        Prisma[Prisma ORM] ::: core
        DB[(Relational Database<br/>SQLite/PostgreSQL)] ::: core
    end

    %% Vertical Connections
    Citizen -->|Submits Fraud Reports| CP
    Officer -->|Accesses Modules| OCC

    CP -->|JSON| API_1
    D -->|Fetch Stats| API_1
    M -->|Fetch Geodata| API_1
    C -->|Chat History| API_2
    G -->|Network Tracing| API_3
    V -->|Image Upload| API_4

    API_1 -->|Text Analysis| NLP
    API_2 -->|Execute Actions| Tools
    API_4 -->|Base64 Image| Vision

    NLP -->|Structured Data| Prisma
    Tools -->|Read/Aggregate| Prisma
    API_3 -->|Read Edges| Prisma

    Prisma --- DB
```

---

## 🛠️ Technology Stack

- **Frontend:** Next.js 14/15 (App Router), React, Tailwind CSS, Framer Motion
- **Backend:** Next.js Serverless API Routes
- **Database:** Prisma ORM with SQLite (Local) / PostgreSQL (Cloud)
- **Mapping:** React-Leaflet (`leaflet`)
- **Graph Visualization:** React Force Graph 2D
- **AI / Intelligence:** 
  - Custom Local NLP Engine (100% Offline)
  - OpenRouter API (Vision Models for Counterfeit Detection)

---

## 🚀 Getting Started

Follow these instructions to run SentinelAI locally on your machine.

### 1. Clone & Install Dependencies
```bash
npm install
```

### 2. Environment Variables
Create a `.env` file in the root directory. You must add an **OpenRouter API Key** for the Counterfeit Currency Scanner module to work. 

*Note: The rest of the AI (NLP, Copilot, Risk Scoring) runs entirely locally and does NOT require an API key!*

```env
# Local SQLite Database Path
DATABASE_URL="file:./dev.db"

# OpenRouter API Key for Counterfeit Currency Detection (Vision Model)
OPENROUTER_API_KEY="sk-or-v1-your-api-key-here"
```

### 3. Setup the Database
Initialize the Prisma database and run the highly-detailed seed script. The seed script will generate over 100+ mock reports, entities, and fraud rings across 15 Indian cities to populate the map and graphs.

```bash
# Push the schema to the SQLite database
npx prisma db push

# Seed the database with realistic mock data
npm run db:seed
```

### 4. Run the Development Server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the Citizen Portal.
Navigate to `/officer` to access the Officer Command Center.

---

## 📁 Project Structure

- `src/app/` - Next.js App Router pages and API routes.
  - `src/app/page.tsx` - Citizen Reporting Portal.
  - `src/app/officer/` - Officer Command Center modules.
  - `src/app/api/` - Backend API routes (copilot, graph, kpi, counterfeit).
- `src/components/` - Reusable React components (CrimeMap, UI elements).
- `src/lib/` - Core logic.
  - `src/lib/llm.ts` - Local NLP Engine logic and pattern matching.
  - `src/lib/tools.ts` - AI Copilot tools and database queries.
- `prisma/` - Database schema and seed scripts.
