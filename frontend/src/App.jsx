// frontend/src/App.jsx
import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import ChatWindow from './components/ChatWindow';
import axios from 'axios';
import './App.css';

// Inside frontend/src/App.jsx
// Strip any trailing /api out here as well so it hits the root endpoint directly
const BACKEND_URL = import.meta.env.VITE_BACKEND_URL ? import.meta.env.VITE_BACKEND_URL.replace(/\/api$/, '') : 'http://localhost:3000';

export default function App() {
  const [topic, setTopic] = useState('');
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [activeModule, setActiveModule] = useState(0);

  const triggerGeneration = async () => {
    if (!topic.trim()) return;
    setLoading(true);
    setError(null);
    setCourse(null);
    try {
      const res = await axios.post(`${BACKEND_URL}/generate-course`, { topic: topic.trim() });
      if (res.data.success) {
        setCourse(res.data.course);
      } else {
        throw new Error(res.data.error);
      }
    } catch (err) {
      setError(err.message || 'Asset Synthesis Fault.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-slate-100 font-sans antialiased">
      <Sidebar />
      <ChatWindow />

      {/* Main Asset Canvas Engine Pane Workspace */}
      <div className="flex-1 flex flex-col h-full overflow-y-auto p-6 bg-slate-50">
        <div className="bg-white rounded-2xl shadow-sm p-4 border border-slate-200/60 flex gap-3 mb-6">
          <input
            type="text"
            placeholder="Type curriculum theme blueprint target (e.g. Microservices with Go)..."
            value={topic}
            onChange={e => setTopic(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && triggerGeneration()}
            className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 text-sm focus:outline-none focus:border-blue-500 focus:bg-white transition-all"
          />
          <button
            onClick={triggerGeneration}
            disabled={loading}
            className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 px-6 py-2.5 rounded-xl text-white text-sm font-semibold tracking-wide shadow-sm transition-all whitespace-nowrap"
          >
            {loading ? 'Synthesizing...' : 'Generate Canvas'}
          </button>
        </div>

        {loading && (
          <div className="m-auto text-center py-12 animate-fadeIn">
            <div className="text-4xl animate-spin inline-block mb-3 text-blue-600">🌀</div>
            <h4 className="font-bold text-slate-800">Generating Modular Blueprint</h4>
            <p className="text-xs text-slate-400 mt-1">Llama clusters assembling structured JSON targets...</p>
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-red-600 text-sm font-medium mb-6">
            🛑 <span className="font-bold">Execution Error:</span> {error}
          </div>
        )}

        {course && !loading && (
          <div className="space-y-6 animate-fadeIn">
            <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm">
              <span className="bg-blue-50 text-blue-700 text-[11px] font-bold tracking-widest uppercase px-2.5 py-1 rounded-md border border-blue-100">{course.difficulty}</span>
              <h1 className="text-2xl font-black text-slate-800 mt-3">{course.title}</h1>
              <p className="text-slate-600 text-sm mt-1 leading-relaxed">{course.description}</p>
            </div>

            <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
              {course.modules.map((m, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveModule(idx)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold tracking-wide transition-all whitespace-nowrap shrink-0 border ${
                    activeModule === idx 
                      ? 'bg-blue-600 text-white border-blue-600 shadow-sm' 
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {m.name}
                </button>
              ))}
            </div>

            {course.modules[activeModule] && (
              <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm space-y-6">
                <div>
                  <h2 className="text-xl font-bold text-slate-800">{course.modules[activeModule].name}</h2>
                  <p className="text-xs font-semibold text-slate-400 tracking-wide uppercase mt-1">⏱️ Metrics: {course.modules[activeModule].duration}</p>
                </div>

                <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 text-slate-700 text-sm leading-relaxed">
                  {course.modules[activeModule].content.explanation}
                </div>

                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Core Competencies</h4>
                  <div className="flex flex-wrap gap-1.5">
                    {course.modules[activeModule].content.key_concepts.map((c, idx) => (
                      <span key={idx} className="bg-slate-100 text-slate-700 text-xs px-2.5 py-1 rounded-md border border-slate-200/40 font-medium">🔹 {c}</span>
                    ))}
                  </div>
                </div>

                {course.modules[activeModule].content.practical_example && (
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Applied Engineering Blueprint</h4>
                    <pre className="bg-slate-900 text-slate-200 font-mono text-xs p-4 rounded-xl overflow-x-auto leading-normal shadow-inner">
                      <code>{course.modules[activeModule].content.practical_example}</code>
                    </pre>
                  </div>
                )}

                {course.modules[activeModule].content.quiz && (
                  <div className="border-t border-slate-100 pt-5 space-y-4">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Checkpoint Assessment</h4>
                    {course.modules[activeModule].content.quiz.map((q, idx) => (
                      <div key={idx} className="bg-slate-50 rounded-xl p-4 border border-slate-200/40">
                        <p className="text-sm font-bold text-slate-800">{q.question}</p>
                        <div className="grid grid-cols-2 gap-2 mt-3">
                          {q.options.map((opt, oIdx) => (
                            <button
                              key={oIdx}
                              onClick={() => alert(opt === q.answer ? '🎉 Assessment Target Met (Correct)' : '❌ Sequence Fail (Try Again)')}
                              className="bg-white hover:bg-blue-50 border border-slate-200 hover:border-blue-400 text-left px-3 py-2.5 rounded-lg text-xs font-medium text-slate-700 shadow-sm transition-all"
                            >
                              {opt}
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}