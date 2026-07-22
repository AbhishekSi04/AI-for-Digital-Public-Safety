# SentinelAI 🛡️

**India's First AI-Powered Fraud Intelligence Platform**

SentinelAI is an advanced, AI-powered intelligence platform built for both citizens and law enforcement. It bridges the gap between raw civilian complaints and actionable police intelligence. By using localized Natural Language Processing (NLP), graph database principles, and vision models, it automatically detects fraud rings, scores threat levels, and visualizes criminal networks in real time.

---

## 🎯 The Problem

Cybercrime and financial fraud (such as Digital Arrest Scams, UPI Fraud, and Phishing) are growing at an alarming rate. Law enforcement agencies currently face three major hurdles:
1.  **Fragmented Data**: Information is siloed across different police stations and jurisdictions, making it difficult to see the bigger picture.
2.  **Invisible Networks**: It's challenging to visualize complex criminal networks (syndicates) that connect multiple seemingly isolated reports.
3.  **Manual Triage**: There is a lack of automated, real-time intelligence to parse thousands of raw civilian complaints into actionable, prioritized alerts.

---

## ✨ The Solution: Core Features

SentinelAI provides a dual-interface solution to tackle these challenges head-on.

### 🛡️ For Citizens: The Fraud Shield
A public-facing portal where victims can report fraud in natural language.
- **Instant Triage**: The local NLP engine instantly parses the complaint, extracts key entities (Phone numbers, UPI handles), determines the scam type, and assigns a Risk Score (0-100).
- **Immediate Advisory**: Provides citizens with instant, automated advice (e.g., "Disconnect immediately, do not pay, call 1930").

### 👮 For Law Enforcement: The Officer Command Center
A restricted dashboard for analysts and cybercrime officers.
- **Live KPI Dashboard**: Real-time aggregate statistics on total reports, high-risk alerts, and identified fraud rings.
- **Network Fraud Graph**: Transforms tabular data into a visual node-edge graph, connecting disparate reports to reveal criminal syndicates.
- **AI Investigator Copilot**: A chat interface for officers to query the database using natural language (e.g., "Trace all reports linked to UPI ID scammer@ybl").
- **Geospatial Crime Map**: Visualizes fraud hotspots across the country to help allocate physical police resources.
- **Counterfeit Currency Scanner**: Allows officers to upload images of currency notes for AI-powered authenticity analysis against RBI guidelines.

---

## 🏗️ Platform Architecture

![SentinelAI Architecture Diagram](./architecture.png)
*(Note: Please ensure the image file is named `architecture.png` and placed in the root folder, or drag and drop your image directly into the GitHub editor to automatically upload it!)*

---

## 🛠️ Technology Stack

- **Framework**: Next.js 14/15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS + Framer Motion
- **Database**: Prisma ORM with SQLite (Local) / PostgreSQL (Production)
- **Intelligence Engine**:
  - **Local NLP**: A 100% offline, zero-latency weighted pattern matching engine for risk scoring and entity extraction.
  - **Vision LLM**: OpenRouter API (e.g., `nvidia/nemotron-nano-12b-v2-vl:free`) for Counterfeit Currency detection.
- **Mapping**: React-Leaflet (`leaflet`)
- **Graph Visualization**: React Force Graph 2D

---

## 🚀 Getting Started

Follow these instructions to set up and run the SentinelAI platform on your local machine.

### 1. Prerequisites

- Node.js (v18.x or later)
- npm / pnpm / yarn

### 2. Clone the Repository
```bash
git clone https://github.com/your-username/sentinel-ai.git
cd sentinel-ai
```

### 3. Install Dependencies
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
