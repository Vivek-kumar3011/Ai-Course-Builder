# Nexus Core AI — Canvas EdTech Platform

A real-time, full-stack AI course orchestration platform that splits workspaces into an AI curriculum blueprint asset generator and a live sync WebSocket-driven consultation engine.

## 🚀 Live Links
* **Frontend UI (Netlify):** [https://ai-course-builder0.netlify.app/](https://ai-course-builder0.netlify.app/)
* **Backend API (Render):** [https://ai-course-builder-3lil.onrender.com](https://ai-course-builder-3lil.onrender.com)

---

## 🛠️ Tech Stack
* **Frontend:** React 19, Vite, Tailwind CSS, Lucide Icons, Zustand (State Management)
* **Backend:** Node.js, Express, Socket.io (WebSockets)
* **Database:** MongoDB Atlas (Cloud Database)
* **AI Model orchestration:** Groq Cloud SDK (Llama inference model clusters)

---

## 🔥 Key Features
* **Modular Canvas Generation:** Synthesizes structured JSON curriculum paths with core competencies, practical blueprints, and quizzes instantly via Groq AI.
* **Persistent Live Stream Consultation:** Implements robust Socket.io room logic to isolate chat threads and handle instant full-history lookups from MongoDB.
* **Resilient Schema Design:** Reengineered traditional database layers to seamlessly map client-side UI-generated text UUID parameters across server boundaries.
* **Decoupled Security Layer:** Equipped with fine-tuned CORS access validation rules to protect live operational cluster routes against cross-domain leaks.

---

## 💻 Getting Started Locally

### 1. Environment Variables
Create a `.env` file in the **backend** folder:
```env
PORT=3000
MONGODB_URI=your_mongodb_connection_string
GROQ_API_KEY=your_groq_api_token

Create a `.env` file in the **frontend** folder:
VITE_BACKEND_URL=http://localhost:3000
VITE_SOCKET_URL=http://localhost:3000

# Terminal 1 - Run Backend API
cd backend
npm install
npm run dev

# Terminal 2 - Run Frontend Client
cd frontend
npm install --legacy-peer-deps
npm run dev
