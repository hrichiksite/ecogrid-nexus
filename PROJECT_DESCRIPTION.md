# 🌍 EcoGrid Nexus
**A Futuristic, Neo-Brutalistic Sustainability Platform**

EcoGrid Nexus is a full-stack Next.js web application designed to bridge the gap between individual carbon footprints and regional ecological health. By combining AI, community collaboration, and localized telemetry, EcoGrid Nexus makes climate action intelligent, highly engaging, and immediately rewarding.

---

## 🚨 The Problem

Climate change is escalating, yet localized citizen action and real-time administrative responses remain fundamentally disconnected:
1. **Information Asymmetry:** Vulnerable zones face severe climate threats (e.g., urban heat islands, waterlogging, tidal surges), but actionable environmental data rarely reaches citizens in an intuitive format.
2. **Citizen Apathy:** A lack of immediate rewards or visible impact tracking results in low community participation in sustainable habits.
3. **Reactive Bureaucracy:** Opaque, inefficient systems delay the reporting and resolution of critical micro-hazards (like overflowing waste mounds or embankment erosion).

## 💡 The Solution

EcoGrid Nexus is a gamified, hyper-localized climate dashboard that turns passive citizens into active environmental sentinels. 
- **Dynamic Regional Telemetry:** Provides citizens with real-time, district-specific data (AQI, Green Canopy Cover, critical threat indices) translated into actionable administrative bulletins.
- **Gamified Carbon Offsets & Eco-Wallet:** Transforms sustainability into a rewarding experience. Users track their personal carbon footprints, complete eco-friendly actions, and earn "Eco Tokens" redeemable for real-world civic perks.
- **Crowdsourced Incident Tracking:** A rapid-response portal allowing users to log local hazards directly to municipal nodes, creating a decentralized early-warning network.

---

## 🚀 Key Features & Modules

### 1. 🏙️ Public Climate Dashboard
- **Interactive Carbon Simulator:** Dynamic tools to tweak daily habits (e.g., transit mode, electricity usage) and instantly see projected 6-month emissions trends via `Recharts`.
- **District Environmental Sentinel:** Select localized municipal nodes (e.g., Kolkata KMC, Darjeeling GTA) to view customized, real-time threat telemetry like AQI and NDVI (Green Cover).
- **Incident Telemetry:** Track pending, verified, and resolved hazard reports submitted by the community.

### 2. ♻️ WasteVision AI
- Uses on-device **TensorFlow.js** (`@tensorflow-models/mobilenet`) to instantly classify waste images in the browser.
- Provides immediate disposal guidance (e.g., Recyclable, Compost, E-Waste) with zero backend latency or server cost.

### 3. 👯 Climate Twin Simulator
- Test large-scale sustainability scenarios and visualize projected emissions, costs, and water impacts locally.
- Uses local AI inference with fallback heuristic simulation.

### 4. 💬 AI Sustainability Assistant
- Conversational AI powered by local **Ollama** LLMs (Mistral, Llama 3).
- Provides personalized sustainability insights and community advice without relying on external cloud APIs.

### 5. 🗺️ Disaster Prediction & Climate Map
- Integrates with **MapLibre GL** and **Three.js** (`@react-three/fiber`) to visually forecast climate hazards, flood risks, and heat islands in real-time.

### 6. 🏆 Community Hub & Global Rankings
- A localized social feed stored entirely in browser-level state for offline-first resilience.
- Global leaderboards and "Citizen Standing" badges to foster healthy competition and eco-awareness.

### 7. 🛡️ Administrative Command Center
- A centralized administrative dashboard tailored for regional authorities to monitor and manage real-time citizen hazard reports.
- Verify pending incidents, oversee environmental policy targets, and broadcast critical telemetry directives directly to the public portal.

---

## 🛠️ Technical Architecture

**Frontend:**
- **Framework:** Next.js 16 (React 19)
- **Styling:** Tailwind CSS (v4), Framer Motion (Micro-animations), `tw-animate-css`
- **UI Components:** Shadcn UI, Radix UI, Lucide React
- **Data Visualization:** Recharts, MapLibre GL, React Three Fiber

**AI & Machine Learning:**
- **Computer Vision:** TensorFlow.js + MobileNet (Client-side)
- **LLM & Vectors:** Ollama (Local LLM), ChromaDB

**Backend & Data (Optional / Configurable):**
- **Database ORM:** Prisma Client
- **Auth & Storage:** Supabase, Next-Auth
- **Real-Time Pub/Sub:** Socket.io, Redis

### 🎨 Design System: Neo-Brutalism
The UI utilizes a striking, high-contrast **Neo-Brutalist** aesthetic. Characterized by stark borders, bold typography, hard shadows (`shadow-[4px_4px_0px_0px_#000000]`), and high-saturation colors (e.g., `#ff5e8c`, `#ffe500`). This deliberate design choice captures the urgency of climate action while creating a highly tactile, "arcade-like" user experience that boosts engagement.

---

## 🚀 Setup & Installation

### Requirements
- Node.js 18+
- pnpm / npm / yarn
- WebGL-enabled browser (for TensorFlow.js & Three.js)
- *Optional:* Ollama installed locally for AI chat functionality.

### Quick Start
```bash
# 1. Clone the repository
git clone https://github.com/your-org/ecogrid.git
cd ecogrid

# 2. Install dependencies
pnpm install

# 3. Setup Environment Variables
cp .env.example .env.local

# 4. Run the development server
pnpm run dev
```

### Environment Variables
```env
DATABASE_URL=postgresql://user:password@localhost:5432/ecogrid
REDIS_URL=redis://localhost:6379
SUPABASE_URL=your-supabase-url
SUPABASE_ANON_KEY=your-anon-key
MAPBOX_ACCESS_TOKEN=your-mapbox-token
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL_PRIMARY=mistral
```

---

## 🧠 AI Workflows

1. **WasteVision:** Image upload → Client-side TF.js processing → Classification → Immediate Disposal Guidance.
2. **Climate Twin:** User inputs macro parameters → Simulated projection engine evaluates impact → Risk Summary generated.
3. **Assistant Chat:** User prompt → Local Ollama LLM generates response securely and privately.

EcoGrid Nexus redefines climate software—moving away from passive, depressing data dashboards into an era of proactive, community-driven gamification.
