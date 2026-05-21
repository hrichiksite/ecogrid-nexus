# EcoGrid Nexus

A futuristic sustainability platform that combines AI, community collaboration, and city-scale simulation to make climate action more intelligent and accessible.

## 🌟 What is EcoGrid Nexus?

EcoGrid Nexus is a full-stack Next.js app built to help communities manage sustainability, predict climate risks, classify waste, and share eco achievements.

It combines:
- AI-powered recommendations and insight generation
- Local TensorFlow.js and Ollama model support
- Interactive climate twin scenarios
- Waste classification with computer vision
- Community feed and collaboration features
- Real-time dashboards and analytics

## 🚀 Key Features

- **Climate Twin Simulator**: Test sustainability scenarios and see projected emissions, cost, and water impact.
- **WasteVision AI**: Classify waste images and get disposal guidance using TensorFlow.js.
- **Community Hub**: Create posts and store them locally in browser storage.
- **AI Chat**: Conversational sustainability assistant backed by local LLMs.
- **Disaster Prediction**: Forecast climate hazards and community risk.
- **Leaderboard / Rewards**: Gamified climate action tracking.

## 📦 Tech Stack

- **Next.js**
- **React**
- **TypeScript**
- **Tailwind CSS**
- **Framer Motion**
- **TensorFlow.js**
- **Ollama**
- **ChromaDB**
- **Recharts**
- **MapLibre / Mapbox**

## 📁 Project Structure

```
ecogrid/
├── .github/
│   └── copilot-instructions.md
├── src/app/
│   ├── api/               # API routes
│   ├── climate-map/       # Climate map page
│   ├── climate-twin/      # Climate simulator page
│   ├── community/         # Community hub page
│   ├── dashboard/         # Main analytics dashboard
│   ├── disaster-prediction/ # Disaster prediction page
│   ├── landing/           # Landing page
│   ├── rankings/          # Leaderboards
│   ├── settings/          # Settings page
│   ├── wallet/            # Wallet / rewards page
│   ├── waste-vision/      # Waste classification page
│   ├── admin/             # Admin page
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── src/components/        # UI components
├── src/lib/               # Helper libraries
├── public/                # Static assets
├── package.json
├── next.config.ts
├── tsconfig.json
└── README.md
```

## 🔧 Setup

### Requirements

- Node.js 18+
- npm
- Browser with WebGL support for TensorFlow.js
- Optional: Ollama for local LLM inference

### Quick Start

```bash
git clone https://github.com/your-org/ecogrid.git
cd ecogrid
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`.

### Environment Variables

Add these to `.env.local`:

```env
DATABASE_URL=postgresql://user:password@localhost:5432/ecogrid
REDIS_URL=redis://localhost:6379
SUPABASE_URL=your-supabase-url
SUPABASE_ANON_KEY=your-anon-key
MAPBOX_ACCESS_TOKEN=your-mapbox-token
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL_PRIMARY=mistral
OLLAMA_EMBEDDING_MODEL=nomic-embed-text
```

### Ollama Setup

```bash
curl -fsSL https://ollama.ai/install.sh | sh
ollama pull mistral
ollama pull llama3
ollama pull phi3
ollama pull gemma
```

## 🧪 Development Commands

```bash
npm run dev
npm run build
npm run start
npm run lint
```

## 📦 Deployment

### Vercel

```bash
npm install -g vercel
vercel --prod
```

### Docker

```bash
docker build -t ecogrid-nexus .
docker run -p 3000:3000 --env-file .env.production ecogrid-nexus
```

## 💡 Notes

- Community posts are stored locally in browser storage.
- WasteVision uses TensorFlow.js in the browser, so no backend classification is required.
- Climate Twin uses local inference, with a fallback to heuristic simulation if remote AI services are unavailable.

## 🛠️ Useful Pages

- `/` - Landing page
- `/dashboard` - Main analytics dashboard
- `/climate-twin` - Climate simulation
- `/waste-vision` - Waste classification
- `/community` - Community feed
- `/climate-map` - Climate map
- `/disaster-prediction` - Risk forecasting
- `/rankings` - Global leaderboards
- `/wallet` - Rewards and EcoCoins
- `/settings` - Preferences

## 🧠 AI Workflows

- **WasteVision**: Image upload → TF.js prediction → waste classification → disposal guidance
- **Community**: Posts saved locally, loaded alongside API feed
- **Climate Twin**: User inputs → simulated impact projection → risk summary
- **Chat**: Local LLM conversation via Ollama

## 🚀 Local Persistence

Community posts and local app state are saved using browser storage for offline-friendly experience.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to branch
5. Open a Pull Request

## 📄 License

MIT

---

EcoGrid Nexus — built for fast, collaborative climate action.
