// backend/server.js
import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import mongoose from 'mongoose';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const httpServer = createServer(app);

// Security & Request Parsing Guardrails
app.use(helmet());
app.use(cors({ 
  origin: [
    'http://localhost:5173', 
    'http://127.0.0.1:5173', 
    'https://ai-course-builder0.netlify.app' 
  ], 
  credentials: true 
}));
app.use(express.json());

// Automated Rate Limiter to guard LLM Endpoints
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, 
  max: 100,
  message: { error: 'Too many requests from this IP, please try again later.' }
});
app.use('/api/', limiter);

// Core Schema: Patched to allow raw String UUID keys and flexible message arrays
const ConversationSchema = new mongoose.Schema({
  _id: { type: String }, // 👈 Explicitly mapping string types to support text UUID synchronization
  title: { type: String, default: 'New Conversation' },
  messages: { type: Array, default: [] }, // 👈 Bypasses strict nested validation rules
  createdAt: { type: Date, default: Date.now }
});
const Conversation = mongoose.model('Conversation', ConversationSchema);

// Database Handshake (Using 127.0.0.1 fallback to prevent IPv6 localhost translation issues)
const dbURI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/aiedtech';
mongoose.connect(dbURI)
  .then(() => console.log('💾 MongoDB Connected Successfully'))
  .catch(err => console.error('❌ Database connection fault:', err));

// Real-Time Socket.io Pipeline Engine
const io = new Server(httpServer, {
  cors: { origin: ['http://localhost:5173', 'http://127.0.0.1:5173'], methods: ['GET', 'POST'] }
});

io.on('connection', (socket) => {
  console.log(`🔌 Client connected to live sync pipeline: ${socket.id}`);

  socket.on('join_conversation', async ({ conversationId }) => {
    try {
      socket.join(conversationId);
      console.log(`🚪 Client socket joined room session: ${conversationId}`);
      const conv = await Conversation.findById(conversationId);
      if (conv) {
        socket.emit('conversation_loaded', { messages: conv.messages });
      }
    } catch (err) {
      console.error('⚠️ Failed loading conversation state safely:', err.message);
    }
  });

  socket.on('send_message', async ({ conversationId, message }) => {
    console.log(`📥 Incoming socket payload for Session: ${conversationId}`);
    
    try {
      let conv = await Conversation.findById(conversationId);
      if (!conv) {
        console.log(`✨ Initializing a brand new database record for room: ${conversationId}`);
        conv = new Conversation({ _id: conversationId, messages: [] });
      }

      // 1. Append and SAVE the user message instantly before hitting the external API
      conv.messages.push({ role: 'user', content: message, timestamp: new Date() });
      const savedDoc = await conv.save(); 
      console.log(`💾 MongoDB User Turn Write Success! Messages in record: ${savedDoc.messages.length}`);

      // 2. Broadcast user turn back to the frontend UI
      io.to(conversationId).emit('message_received', { role: 'user', content: message });

      // 3. Initiate Groq AI Request
      console.log(`🧠 Contacting Groq completion engine pools...`);
      const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${process.env.GROQ_API_KEY}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: 'llama3-70b-8192', // Production stable endpoint
          messages: [
            { role: 'system', content: 'You are an elite software engineering mentor helping students optimize mental models.' },
            ...conv.messages.map(m => ({ role: m.role, content: m.content }))
          ]
        })
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error?.message || 'Groq API Key or Connection issue');
      }

      const aiResponse = data.choices[0].message.content;
      console.log(`🤖 AI Response compiled successfully.`);

      // 4. Append and SAVE the AI message turn back down to disk
      conv.messages.push({ role: 'assistant', content: aiResponse, timestamp: new Date() });
      await conv.save();
      console.log(`💾 MongoDB updated cleanly with AI turn context.`);

      // 5. Emit response back to frontend chat viewport
      io.to(conversationId).emit('message_received', { role: 'assistant', content: aiResponse });
    } catch (err) {
      console.error('❌ CRITICAL WEB SOCKET DISPATCH ENGINE FAULT:', err.message);
      io.to(conversationId).emit('message_received', { 
        role: 'assistant', 
        content: `⚠️ **System Pipeline Error:** ${err.message}. Please check your backend \`.env\` file.` 
      });
    }
  });

  socket.on('disconnect', () => console.log('🔌 Client disconnected safely'));
});

// REST Endpoint: Course Framework Asset Synthesizer
app.post('/generate-course', async (req, res) => {
  const { topic } = req.body;
  if (!topic) return res.status(400).json({ success: false, error: 'Topic outline required.' });

  try {
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.GROQ_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'llama-3.1-8b-instant',
        response_format: { type: 'json_object' },
        messages: [{
          role: 'system',
          content: `Return a strictly structured JSON object representing an online course framework.
          Do NOT return any markdown wrapping or text outside the raw JSON object structure.
          JSON Format Requirements:
          {
            "title": "Course Title Here",
            "description": "Brief course synopsis summarizing outcomes",
            "difficulty": "Beginner | Intermediate | Advanced",
            "modules": [
              {
                "name": "Module Title",
                "duration": "Estimated Duration",
                "content": {
                  "explanation": "Detailed theoretical breakdown and concept explanation",
                  "key_concepts": ["Concept 1", "Concept 2"],
                  "practical_example": "Real world code block pattern blueprint",
                  "quiz": [
                    {
                      "question": "Concept review test question string?",
                      "options": ["Option A", "Option B", "Option C", "Option D"],
                      "answer": "Option A"
                    }
                  ]
                }
              }
            ]
          }`
        }, { role: 'user', content: `Generate a robust deep-dive technical engineering course about: ${topic}` }]
      })
    });

    const data = await response.json();
    const rawCourse = JSON.parse(data.choices[0].message.content);
    res.json({ success: true, course: rawCourse });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Failed to synthesize validation schema runtime asset.' });
  }
});

// Conversations Fetch Index Endpoint
app.get('/api/conversations', async (req, res) => {
  try {
    const list = await Conversation.find().sort({ createdAt: -1 });
    res.json(list);
  } catch (err) {
    res.status(500).json({ success: false, error: 'Failed to fetch conversation assets' });
  }
});

const PORT = process.env.PORT || 3000;
httpServer.listen(PORT, () => console.log(`🚀 Gateway routing operational across production cluster node:${PORT}`));