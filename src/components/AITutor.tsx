import React, { useState, useEffect, useRef } from "react";
import { 
  Sparkles, 
  Send, 
  Bot, 
  User, 
  Trash2, 
  BookOpen, 
  HelpCircle, 
  Cpu, 
  Sliders, 
  Layers, 
  Download, 
  Copy, 
  FileText, 
  Info, 
  Play, 
  Check, 
  Maximize2, 
  CheckCircle,
  Clock
} from "lucide-react";

interface Message {
  role: "user" | "model";
  content: string;
}

interface AITutorProps {
  userContext: {
    name: string;
    points: number;
    completedQuizzes: string[];
    rank: string;
    completedLessons?: string[];
    quizScores?: Record<string, number>;
  };
}

const QUICK_PROMPTS = [
  "Explain the Tsiolkovsky Rocket Equation simply.",
  "Why does a Hohmann Transfer require exactly two burns?",
  "What is the Chandrasekhar Limit?",
  "Could Europa support subsurface aquatic life?",
];

const AI_MODES = [
  { id: "simply", name: "💡 Explain Simply", desc: "Simple analogies and basic language" },
  { id: "beginner", name: "🌱 Beginner Scholar", desc: "Gentle introduction to fundamentals" },
  { id: "intermediate", name: "🎓 Cadet Academy", desc: "Standard physics and math equations" },
  { id: "scientist", name: "🔬 NASA Physicist", desc: "Rigor, math formulas, and physical laws" },
  { id: "child", name: "👶 Junior Explorer", desc: "Fun, friendly guide suitable for kids" },
  { id: "teacher", name: "🍎 Space Pedagogy", desc: "Teaching guide, milestones, and questions" },
  { id: "quiz", name: "❓ Quiz Master", desc: "Tests your space science knowledge" },
  { id: "revision", name: "📝 Revision Sheet", desc: "Bullet points and active-recall checks" },
  { id: "flashcard", name: "🎴 Flashcard Cards", desc: "Format questions in front/back cards" },
  { id: "homework", name: "🏠 Homework Solver", desc: "Step-by-step guidance without giving solutions" },
  { id: "project", name: "🛠️ Project Mentor", desc: "DIY satellite & amateur rocket blueprints" },
  { id: "research", name: "📚 Academic Aide", desc: "Academic literature citations & methods" }
];

const GENERATOR_TYPES = [
  { id: "notes", name: "📝 Course Notes", desc: "Comprehensive course notes" },
  { id: "worksheet", name: "📊 Student Worksheet", desc: "Printable worksheet with exercises" },
  { id: "flashcards", name: "🎴 Memory Flashcards", desc: "A set of printable flashcards" },
  { id: "mcqs", name: "❓ Multiple Choice Quiz", desc: "10 rigorous space science questions" },
  { id: "numerical", name: "🔢 Physics Word Problems", desc: "Step-by-step aerospace math" },
  { id: "study_plan", name: "📅 Personalized Study Plan", desc: "Milestone-driven study guide" }
];

// In-memory session cache fallback to completely avoid localStorage
const sessionCache: Record<string, string> = {};

export default function AITutor({ userContext }: AITutorProps) {
  const [activeTab, setActiveTab] = useState<"chat" | "generator" | "diagrams" | "modes">("chat");
  const [aiMode, setAiMode] = useState("simply");
  const [detailedReport, setDetailedReport] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  
  // Chat state
  const [messages, setMessages] = useState<Message[]>(() => {
    try {
      const stored = sessionCache["ssh_tutor_chat_v2"];
      return stored ? JSON.parse(stored) : [
        {
          role: "model",
          content: `Hello ${userContext.name || "Scholar"}! 🪐 I am your TS AI Space Companion, integrated under Space Scholars Hub directives. Choose an AI Mode, enable detailed 14-point analyses, generate custom worksheets, or explore interactive diagrams! How can I assist you on your voyage today?`
        }
      ];
    } catch {
      return [
        {
          role: "model",
          content: `Hello ${userContext.name || "Scholar"}! 🪐 I am your TS AI Space Companion, integrated under Space Scholars Hub directives. How can I assist you on your voyage today?`
        }
      ];
    }
  });
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Content generator state
  const [genType, setGenType] = useState("notes");
  const [genTopic, setGenTopic] = useState("Tsiolkovsky Rocket Equation");
  const [generatedContent, setGeneratedContent] = useState("");
  const [genLoading, setGenLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [savedToVault, setSavedToVault] = useState(false);

  // Diagrams state
  const [selectedDiagram, setSelectedDiagram] = useState<"lunar" | "earth" | "rocket" | "hohmann">("lunar");
  const [moonIllumination, setMoonIllumination] = useState(50); // slider 0 - 100
  const [activeHotspot, setActiveHotspot] = useState<string | null>(null);

  useEffect(() => {
    try {
      sessionCache["ssh_tutor_chat_v2"] = JSON.stringify(messages);
    } catch (e) {
      console.warn("Could not save chat history to session cache", e);
    }
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || loading) return;

    const userMsg: Message = { role: "user", content: textToSend };
    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    setInput("");
    setLoading(true);

    try {
      const response = await fetch("/api/ai-tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: updatedMessages,
          context: {
            ...userContext,
            preferredMode: aiMode,
            detailedReportActive: detailedReport
          },
          mode: aiMode,
          detailedReport: detailedReport
        })
      });

      if (!response.ok) {
        throw new Error("Tutor communications offline.");
      }

      const data = await response.json();
      setMessages([...updatedMessages, { role: "model", content: data.text || "I was unable to formulate a response." }]);
    } catch (err: any) {
      setMessages([...updatedMessages, { role: "model", content: `⚠️ Error connecting to Mission Control AI: ${err.message || "Unknown communication malfunction"}. Please try again.` }]);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateContent = async () => {
    if (!genTopic.trim() || genLoading) return;
    setGenLoading(true);
    setGeneratedContent("");
    setSavedToVault(false);

    try {
      const response = await fetch("/api/ai-generator", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contentType: GENERATOR_TYPES.find(g => g.id === genType)?.name || genType,
          topic: genTopic,
          context: userContext
        })
      });

      if (!response.ok) {
        throw new Error("Generator offline.");
      }

      const data = await response.json();
      setGeneratedContent(data.text || "No syllabus notes generated.");
    } catch (err: any) {
      setGeneratedContent(`⚠️ malfuntion generating syllabus material: ${err.message}. Please restart developer server or try again.`);
    } finally {
      setGenLoading(false);
    }
  };

  const clearChat = () => {
    const initial = [
      {
        role: "model",
        content: `Hello ${userContext.name || "Scholar"}! Chat logs cleared. I am ready in ${AI_MODES.find(m => m.id === aiMode)?.name || "Explain Simply"} mode. Ask me any space science query!`
      }
    ];
    setMessages(initial);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(generatedContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Simulated PDF or local vault save
  const handleSaveVault = () => {
    setSavedToVault(true);
    try {
      const existing = sessionCache["ssh_study_vault"];
      const vault = existing ? JSON.parse(existing) : [];
      vault.push({
        id: Date.now(),
        topic: genTopic,
        type: genType,
        content: generatedContent,
        date: new Date().toLocaleDateString()
      });
      sessionCache["ssh_study_vault"] = JSON.stringify(vault);
    } catch (e) {
      console.error("Storage save failed", e);
    }
  };

  // Get Moon Phase Name based on illumination percentage
  const getMoonPhaseName = (pct: number) => {
    if (pct === 0) return "New Moon (0% illuminated)";
    if (pct > 0 && pct < 50) return "Waxing Crescent (1% - 49% illuminated)";
    if (pct === 50) return "First Quarter / Last Quarter (50% illuminated)";
    if (pct > 50 && pct < 100) return "Waxing Gibbous (51% - 99% illuminated)";
    return "Full Moon (100% illuminated) • Tidal lock aligned";
  };

  return (
    <div className={`flex flex-col bg-zinc-950/95 border border-cyan-950/80 rounded-2xl overflow-hidden shadow-[0_0_50px_rgba(6,182,212,0.15)] transition-all duration-300 font-sans ${
      isFullscreen ? "fixed inset-4 z-[9999] h-[calc(100vh-2rem)]" : "h-[650px] w-full"
    }`}>
      {/* Header Panel */}
      <div className="bg-zinc-900 px-4 py-3 border-b border-zinc-850 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-cyan-950 text-cyan-400 p-2 rounded-xl border border-cyan-500/20">
            <Bot className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-xs font-bold font-mono text-white tracking-wider uppercase">
                TS Space Academy Companion
              </h3>
              <span className="text-[8px] bg-cyan-950 border border-cyan-800 text-cyan-400 px-1 py-0.2 rounded font-mono font-bold uppercase">
                AI Agent Active
              </span>
            </div>
            <p className="text-[9px] text-zinc-400 font-mono uppercase">
              Mode: {AI_MODES.find(m => m.id === aiMode)?.name} {detailedReport && "• Report System Active"}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="text-zinc-500 hover:text-white p-2 hover:bg-zinc-800/40 rounded-lg transition-all cursor-pointer"
            title="Toggle fullscreen workspace"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={clearChat}
            className="text-zinc-500 hover:text-red-400 p-2 hover:bg-zinc-800/40 rounded-lg transition-all cursor-pointer"
            title="Clear active chat logs"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="grid grid-cols-4 bg-zinc-950 border-b border-zinc-900 text-center text-[10px] font-mono font-bold text-zinc-400">
        <button
          onClick={() => setActiveTab("chat")}
          className={`py-2.5 border-r border-zinc-900 transition-all cursor-pointer uppercase ${
            activeTab === "chat" ? "bg-zinc-900/40 text-cyan-400 border-b-2 border-b-cyan-500" : "hover:text-white hover:bg-zinc-900/20"
          }`}
        >
          💬 Tutor Chat
        </button>
        <button
          onClick={() => setActiveTab("modes")}
          className={`py-2.5 border-r border-zinc-900 transition-all cursor-pointer uppercase ${
            activeTab === "modes" ? "bg-zinc-900/40 text-cyan-400 border-b-2 border-b-cyan-500" : "hover:text-white hover:bg-zinc-900/20"
          }`}
        >
          ⚙️ AI Modes
        </button>
        <button
          onClick={() => setActiveTab("generator")}
          className={`py-2.5 border-r border-zinc-900 transition-all cursor-pointer uppercase ${
            activeTab === "generator" ? "bg-zinc-900/40 text-cyan-400 border-b-2 border-b-cyan-500" : "hover:text-white hover:bg-zinc-900/20"
          }`}
        >
          📝 Syllabus Lab
        </button>
        <button
          onClick={() => setActiveTab("diagrams")}
          className={`py-2.5 transition-all cursor-pointer uppercase ${
            activeTab === "diagrams" ? "bg-zinc-900/40 text-cyan-400 border-b-2 border-b-cyan-500" : "hover:text-white hover:bg-zinc-900/20"
          }`}
        >
          🪐 Space Lab
        </button>
      </div>

      {/* Main Tab Workspace */}
      <div className="flex-1 overflow-hidden flex flex-col bg-zinc-950/50">
        
        {/* TAB 1: TUTOR CHAT */}
        {activeTab === "chat" && (
          <div className="flex-1 flex flex-col overflow-hidden">
            {/* Messages Pane */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 select-scrollbar">
              {messages.map((m, idx) => (
                <div
                  key={idx}
                  className={`flex gap-3 max-w-[90%] ${m.role === "user" ? "ml-auto flex-row-reverse" : "mr-auto"}`}
                >
                  <div className={`w-7.5 h-7.5 rounded-lg flex items-center justify-center shrink-0 border text-[11px] ${
                    m.role === "user" ? "bg-cyan-500 border-cyan-400 text-zinc-950" : "bg-zinc-900 border-zinc-800 text-cyan-400"
                  }`}>
                    {m.role === "user" ? <User className="w-3.5 h-3.5" /> : <Bot className="w-3.5 h-3.5" />}
                  </div>
                  <div className={`p-3 rounded-xl text-xs leading-relaxed ${
                    m.role === "user"
                      ? "bg-cyan-950/40 text-cyan-100 border border-cyan-500/20 rounded-tr-none"
                      : "bg-zinc-900/60 text-zinc-200 border border-zinc-850 rounded-tl-none whitespace-pre-wrap select-text selection:bg-cyan-500 selection:text-neutral-950"
                  }`}>
                    {m.content}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex gap-3 max-w-[85%] mr-auto animate-pulse">
                  <div className="w-7.5 h-7.5 rounded-lg flex items-center justify-center shrink-0 border bg-zinc-900 border-zinc-800 text-cyan-400">
                    <Bot className="w-3.5 h-3.5" />
                  </div>
                  <div className="p-3 bg-zinc-900/60 text-zinc-400 border border-zinc-850 rounded-xl rounded-tl-none flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }}></span>
                    <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }}></span>
                    <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }}></span>
                    <span className="text-[10px] font-mono text-cyan-500 uppercase ml-1">Computing astrophysics report...</span>
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Quick Prompts Drawer */}
            <div className="px-4 py-2 border-t border-zinc-900 bg-zinc-950/90 shrink-0">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[8px] text-zinc-500 font-mono uppercase font-bold flex items-center gap-1">
                  <BookOpen className="w-3 h-3 text-cyan-400" /> Suggest Academic Core Queries:
                </span>
                <label className="flex items-center gap-1.5 cursor-pointer text-[9px] font-mono text-zinc-400 hover:text-white transition">
                  <input
                    type="checkbox"
                    checked={detailedReport}
                    onChange={(e) => setDetailedReport(e.target.checked)}
                    className="rounded border-zinc-800 text-cyan-500 focus:ring-cyan-500 bg-zinc-950"
                  />
                  <span>14-Point Structured Report</span>
                </label>
              </div>
              <div className="flex gap-1.5 overflow-x-auto select-scrollbar pb-1">
                {QUICK_PROMPTS.map((prompt, i) => (
                  <button
                    key={i}
                    onClick={() => handleSendMessage(prompt)}
                    disabled={loading}
                    className="cursor-pointer text-[9.5px] bg-zinc-900/80 hover:bg-zinc-800 text-zinc-300 hover:text-white px-2.5 py-1.5 rounded-lg border border-zinc-850 hover:border-cyan-500/20 transition-all shrink-0 font-mono"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>

            {/* Submit Form */}
            <form
              onSubmit={(e) => { e.preventDefault(); handleSendMessage(input); }}
              className="p-3.5 bg-zinc-900 border-t border-zinc-850 flex gap-2 shrink-0"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={`Type space query [Mode: ${AI_MODES.find(m => m.id === aiMode)?.name}]...`}
                disabled={loading}
                className="flex-1 bg-zinc-950 border border-zinc-800 focus:border-cyan-500/40 rounded-xl px-4 py-2 text-xs text-white focus:outline-none placeholder-zinc-500 font-sans"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="bg-cyan-500 hover:bg-cyan-400 disabled:bg-zinc-800 disabled:text-zinc-600 text-neutral-950 font-bold px-4 rounded-xl transition flex items-center justify-center shrink-0 cursor-pointer"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        )}

        {/* TAB 2: AI MODES SETTINGS */}
        {activeTab === "modes" && (
          <div className="flex-1 overflow-y-auto p-4 space-y-4 select-scrollbar">
            <div className="bg-zinc-900/20 border border-zinc-850 rounded-xl p-4 text-left">
              <span className="text-[9px] text-cyan-400 font-mono uppercase block font-bold mb-1">Interactive Cognitive Matrices</span>
              <h4 className="text-xs font-bold text-white uppercase mb-2">Configure AI Tutor Persona & Output Complexity</h4>
              <p className="text-[10px] text-zinc-400 leading-relaxed font-sans">
                Selecting a persona configures the underlying Gemini system instruction, adapting its math complexity, vocabulary depth, and pedagogical methodology to fit your study track.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-left">
              {AI_MODES.map((mode) => {
                const isSelected = aiMode === mode.id;
                return (
                  <button
                    key={mode.id}
                    onClick={() => {
                      setAiMode(mode.id);
                      setActiveTab("chat");
                    }}
                    className={`p-3.5 rounded-xl border text-left transition-all flex flex-col gap-1 cursor-pointer ${
                      isSelected
                        ? "bg-cyan-950/20 border-cyan-500/50 shadow-[0_0_12px_rgba(6,182,212,0.1)]"
                        : "bg-zinc-900/20 border-zinc-850 hover:bg-zinc-900/40 hover:border-zinc-700"
                    }`}
                  >
                    <span className="text-xs font-bold text-white font-mono">{mode.name}</span>
                    <span className="text-[9px] text-zinc-400 leading-tight">{mode.desc}</span>
                  </button>
                );
              })}
            </div>

            <div className="bg-zinc-900/20 border border-zinc-850 rounded-xl p-4 text-left space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono text-zinc-300 font-bold uppercase">14-Point Comprehensive Analysis Mode</span>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={detailedReport}
                    onChange={(e) => setDetailedReport(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-9 h-5 bg-zinc-800 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-zinc-400 after:border-zinc-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-cyan-500 peer-checked:after:bg-zinc-950"></div>
                </label>
              </div>
              <p className="text-[9px] text-zinc-400 font-sans leading-relaxed">
                When active, every response will be fully structured with detailed scientific and simple summaries, real-life examples, interesting facts, active questions, visual descriptions, and specific next-course recommendations!
              </p>
            </div>
          </div>
        )}

        {/* TAB 3: AI SYLLABUS LAB GENERATOR */}
        {activeTab === "generator" && (
          <div className="flex-1 flex flex-col overflow-hidden">
            <div className="p-4 border-b border-zinc-900 bg-zinc-950/40 space-y-3 shrink-0 text-left">
              <div>
                <span className="text-[9px] text-cyan-400 font-mono uppercase block font-bold">Space Scholars Hub Curriculum Labs</span>
                <h4 className="text-xs font-bold text-white uppercase">AI Space Syllabus & Worksheet Generator</h4>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <div className="flex flex-col gap-1">
                  <label className="text-[8px] font-mono text-zinc-500 uppercase">Material Format</label>
                  <select
                    value={genType}
                    onChange={(e) => setGenType(e.target.value)}
                    className="bg-zinc-950 border border-zinc-800 rounded px-2.5 py-1.5 text-[10px] text-zinc-300 focus:outline-none"
                  >
                    {GENERATOR_TYPES.map(g => (
                      <option key={g.id} value={g.id}>{g.name}</option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-1 sm:col-span-2">
                  <label className="text-[8px] font-mono text-zinc-500 uppercase">Astro or Rocket Topic</label>
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      value={genTopic}
                      onChange={(e) => setGenTopic(e.target.value)}
                      placeholder="e.g. Drake Equation, Asteroid Mining..."
                      className="flex-1 bg-zinc-950 border border-zinc-800 rounded px-2.5 py-1 text-[10px] text-white focus:outline-none placeholder-zinc-600"
                    />
                    <button
                      onClick={handleGenerateContent}
                      disabled={genLoading || !genTopic.trim()}
                      className="cursor-pointer bg-cyan-500 hover:bg-cyan-400 disabled:bg-zinc-800 text-neutral-950 px-3.5 rounded text-[10px] font-mono font-bold uppercase transition shrink-0"
                    >
                      {genLoading ? "Generating..." : "Assemble"}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Generated material viewport */}
            <div className="flex-1 overflow-y-auto p-4 select-scrollbar text-left font-sans">
              {genLoading ? (
                <div className="flex flex-col items-center justify-center h-full space-y-3">
                  <div className="relative">
                    <div className="w-10 h-10 border-2 border-dashed border-cyan-400 rounded-full animate-spin"></div>
                    <Bot className="w-4 h-4 text-cyan-400 absolute inset-0 m-auto animate-pulse" />
                  </div>
                  <div className="text-center">
                    <span className="text-[10px] font-mono text-cyan-400 uppercase font-bold block animate-pulse">GENERATING SPACE SYLLABUS DOCUMENT</span>
                    <span className="text-[9px] text-zinc-500 font-mono uppercase block">Formulating curriculum parameters...</span>
                  </div>
                </div>
              ) : generatedContent ? (
                <div className="space-y-4">
                  {/* Action Bar */}
                  <div className="flex items-center justify-end gap-2 bg-zinc-900/40 p-2 rounded-lg border border-zinc-850">
                    <button
                      onClick={handleCopy}
                      className="cursor-pointer flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-mono bg-zinc-950 hover:bg-zinc-900 border border-zinc-800 rounded text-zinc-300 transition hover:text-white"
                    >
                      {copied ? <Check className="w-3 h-3 text-green-400" /> : <Copy className="w-3 h-3" />}
                      <span>{copied ? "Copied" : "Copy Source"}</span>
                    </button>
                    <button
                      onClick={handleSaveVault}
                      disabled={savedToVault}
                      className="cursor-pointer flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-mono bg-cyan-950/40 hover:bg-cyan-900/40 border border-cyan-500/20 rounded text-cyan-400 transition hover:text-cyan-300 disabled:bg-zinc-900/20 disabled:border-zinc-850 disabled:text-zinc-500"
                    >
                      <CheckCircle className="w-3 h-3" />
                      <span>{savedToVault ? "Saved to Vault!" : "Add to Study Vault"}</span>
                    </button>
                  </div>

                  {/* Syllabus render */}
                  <div className="bg-zinc-950/80 p-5 rounded-2xl border border-zinc-850 select-text selection:bg-cyan-500 selection:text-neutral-950 whitespace-pre-wrap text-xs text-zinc-200 leading-relaxed font-sans">
                    {generatedContent}
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center h-full text-center space-y-2 border border-dashed border-zinc-850 rounded-xl bg-zinc-950/10 p-6">
                  <FileText className="w-8 h-8 text-zinc-650" />
                  <div>
                    <span className="text-xs font-bold text-white uppercase block">Curriculum Terminal Ready</span>
                    <span className="text-[9.5px] text-zinc-500 max-w-xs block leading-normal mt-0.5">
                      Input any astronomical field or aerospace topic. Our AI will assemble perfect course notes, comprehensive worksheets, printable flashcards, or study schedules tailored specifically to you.
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 4: INTERACTIVE DIAGRAMS LAB */}
        {activeTab === "diagrams" && (
          <div className="flex-1 flex flex-col overflow-hidden">
            {/* Diagram selector */}
            <div className="grid grid-cols-4 bg-zinc-900/30 border-b border-zinc-900 text-center text-[9.5px] font-mono text-zinc-400 shrink-0">
              <button
                onClick={() => { setSelectedDiagram("lunar"); setActiveHotspot(null); }}
                className={`py-2 cursor-pointer border-r border-zinc-900 font-bold transition ${
                  selectedDiagram === "lunar" ? "bg-zinc-900 text-cyan-400 font-black" : "hover:text-white"
                }`}
              >
                🌒 Moon Phases
              </button>
              <button
                onClick={() => { setSelectedDiagram("earth"); setActiveHotspot(null); }}
                className={`py-2 cursor-pointer border-r border-zinc-900 font-bold transition ${
                  selectedDiagram === "earth" ? "bg-zinc-900 text-cyan-400 font-black" : "hover:text-white"
                }`}
              >
                🌍 Earth Layers
              </button>
              <button
                onClick={() => { setSelectedDiagram("rocket"); setActiveHotspot(null); }}
                className={`py-2 cursor-pointer border-r border-zinc-900 font-bold transition ${
                  selectedDiagram === "rocket" ? "bg-zinc-900 text-cyan-400 font-black" : "hover:text-white"
                }`}
              >
                🚀 Rocket Stages
              </button>
              <button
                onClick={() => { setSelectedDiagram("hohmann"); setActiveHotspot(null); }}
                className={`py-2 cursor-pointer font-bold transition ${
                  selectedDiagram === "hohmann" ? "bg-zinc-900 text-cyan-400 font-black" : "hover:text-white"
                }`}
              >
                🪐 Hohmann Transfer
              </button>
            </div>

            {/* Canvas / Render Pane */}
            <div className="flex-1 overflow-y-auto p-4 select-scrollbar text-center relative flex flex-col">
              
              {/* DIAGRAM 1: LUNAR PHASES SLIDER SIMULATOR */}
              {selectedDiagram === "lunar" && (
                <div className="flex-1 flex flex-col justify-between space-y-4">
                  <div className="text-left">
                    <span className="text-[8px] text-cyan-400 font-mono uppercase block font-bold">Astrobiology & Orbit Spectroscopy Labs</span>
                    <h4 className="text-[11px] font-bold text-white uppercase">{getMoonPhaseName(moonIllumination)}</h4>
                    <p className="text-[9.5px] text-zinc-400 font-sans mt-0.5 leading-relaxed">
                      Drag the orbital phase slider to watch how the sunlit hemisphere changes percentage illumination relative to a terrestrial observer.
                    </p>
                  </div>

                  {/* Moon Phase Illustrator SVG */}
                  <div className="flex items-center justify-center p-4">
                    <div className="relative w-36 h-36 bg-zinc-950 rounded-full border border-zinc-850 flex items-center justify-center shadow-[0_0_20px_rgba(255,255,255,0.02)] overflow-hidden">
                      {/* Dark half of the moon */}
                      <div className="absolute inset-0 bg-neutral-900"></div>
                      
                      {/* Illuminated slice */}
                      <div 
                        className="absolute top-0 bottom-0 right-0 bg-zinc-100 transition-all duration-100"
                        style={{
                          width: `${moonIllumination}%`,
                          borderRadius: moonIllumination > 50 ? '0 9999px 9999px 0' : '0'
                        }}
                      ></div>

                      {/* Crescent shaping mask layer */}
                      {moonIllumination < 50 && (
                        <div 
                          className="absolute top-0 bottom-0 left-0 right-0 bg-neutral-900 rounded-full transition-all duration-100"
                          style={{
                            transform: `scaleX(${1 - (moonIllumination / 50)})`,
                            transformOrigin: 'right center'
                          }}
                        ></div>
                      )}

                      {moonIllumination > 50 && (
                        <div 
                          className="absolute top-0 bottom-0 left-0 right-0 bg-zinc-100 rounded-full transition-all duration-100"
                          style={{
                            transform: `scaleX(${(moonIllumination - 50) / 50})`,
                            transformOrigin: 'left center'
                          }}
                        ></div>
                      )}

                      {/* Craters overlays */}
                      <div className="absolute inset-0 opacity-15 bg-[radial-gradient(circle_at_25%_25%,rgba(0,0,0,0.4)_5%,transparent_5%),radial-gradient(circle_at_60%_70%,rgba(0,0,0,0.5)_8%,transparent_8%),radial-gradient(circle_at_40%_80%,rgba(0,0,0,0.3)_4%,transparent_4%)]"></div>

                      <div className="absolute text-[8px] font-mono text-zinc-500 uppercase bottom-2">observer vector</div>
                    </div>
                  </div>

                  {/* Slider Control */}
                  <div className="space-y-1.5 bg-zinc-900/20 p-3 rounded-xl border border-zinc-850 shrink-0">
                    <div className="flex items-center justify-between text-[9px] font-mono text-zinc-400">
                      <span>0% (New Moon)</span>
                      <span className="text-cyan-400 font-bold">{moonIllumination}% illuminated</span>
                      <span>100% (Full Moon)</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={moonIllumination}
                      onChange={(e) => setMoonIllumination(Number(e.target.value))}
                      className="w-full accent-cyan-500 cursor-pointer"
                    />
                  </div>
                </div>
              )}

              {/* DIAGRAM 2: EARTH LAYERS EXPLORER */}
              {selectedDiagram === "earth" && (
                <div className="flex-1 flex flex-col justify-between space-y-3">
                  <div className="text-left">
                    <span className="text-[8px] text-cyan-400 font-mono uppercase block font-bold">Terrestrial Core & Magnetosphere Dynamics</span>
                    <h4 className="text-[11px] font-bold text-white uppercase">Internal Geological Core Strata</h4>
                    <p className="text-[9.5px] text-zinc-400 font-sans mt-0.5 leading-relaxed">
                      Click the layers of the Earth to reveal their depth, chemical composition, temperature boundaries, and structural physics.
                    </p>
                  </div>

                  {/* Concentric Earth Layer SVG */}
                  <div className="flex items-center justify-center py-2">
                    <svg viewBox="0 0 200 200" className="w-40 h-40">
                      {/* Atmosphere outer boundary */}
                      <circle cx="100" cy="100" r="95" fill="none" stroke="rgba(6,182,212,0.1)" strokeWidth="1" className="animate-pulse" />
                      
                      {/* Crust (Outer Layer) */}
                      <circle 
                        cx="100" 
                        cy="100" 
                        r="85" 
                        fill="rgba(59,130,246,0.1)" 
                        stroke="#3b82f6" 
                        strokeWidth="2.5" 
                        onClick={() => setActiveHotspot("crust")}
                        className="cursor-pointer hover:fill-blue-500/15 transition-all"
                      />

                      {/* Mantle */}
                      <circle 
                        cx="100" 
                        cy="100" 
                        r="68" 
                        fill="rgba(249,115,22,0.1)" 
                        stroke="#f97316" 
                        strokeWidth="2.5" 
                        onClick={() => setActiveHotspot("mantle")}
                        className="cursor-pointer hover:fill-orange-500/15 transition-all"
                      />

                      {/* Outer Core */}
                      <circle 
                        cx="100" 
                        cy="100" 
                        r="45" 
                        fill="rgba(239,68,68,0.15)" 
                        stroke="#ef4444" 
                        strokeWidth="2.5" 
                        onClick={() => setActiveHotspot("outer_core")}
                        className="cursor-pointer hover:fill-red-500/25 transition-all"
                      />

                      {/* Inner Core (Center) */}
                      <circle 
                        cx="100" 
                        cy="100" 
                        r="22" 
                        fill="#fbbf24" 
                        onClick={() => setActiveHotspot("inner_core")}
                        className="cursor-pointer hover:brightness-110 transition-all animate-pulse"
                      />
                    </svg>
                  </div>

                  {/* Layer Explanation Panel */}
                  <div className="bg-zinc-900/40 p-3 rounded-xl border border-zinc-850 text-left min-h-[85px] shrink-0">
                    {activeHotspot === "crust" && (
                      <div className="space-y-1">
                        <span className="text-[9px] font-mono text-blue-400 font-bold block uppercase">🌎 Crust Layer (0 - 40 km depth)</span>
                        <p className="text-[9.5px] text-zinc-300 font-sans leading-relaxed">
                          The solid, outermost rock shell of Earth. Made primarily of low-density silicates, granites, and basalts. This is where tectonic plates glide and life thrives. Temp: up to 400°C.
                        </p>
                      </div>
                    )}
                    {activeHotspot === "mantle" && (
                      <div className="space-y-1">
                        <span className="text-[9px] font-mono text-orange-400 font-bold block uppercase">🔥 Mantle Layer (40 - 2,890 km depth)</span>
                        <p className="text-[9.5px] text-zinc-300 font-sans leading-relaxed">
                          Represents 84% of Earth's total volume. Made of highly viscous, semi-molten iron-magnesium silicate rocks. Generates core convection currents. Temp: 1,000°C - 3,700°C.
                        </p>
                      </div>
                    )}
                    {activeHotspot === "outer_core" && (
                      <div className="space-y-1">
                        <span className="text-[9px] font-mono text-red-400 font-bold block uppercase">🌋 Outer Core (2,890 - 5,150 km depth)</span>
                        <p className="text-[9.5px] text-zinc-300 font-sans leading-relaxed">
                          A low-viscosity liquid layer made of molten Iron (80%) and Nickel. Convection here generates Earth's vital geomagnetic field (magnetosphere). Temp: 4,000°C - 5,700°C.
                        </p>
                      </div>
                    )}
                    {activeHotspot === "inner_core" && (
                      <div className="space-y-1">
                        <span className="text-[9px] font-mono text-yellow-400 font-bold block uppercase">☀️ Inner Core (5,150 - 6,378 km depth)</span>
                        <p className="text-[9.5px] text-zinc-300 font-sans leading-relaxed">
                          A solid metal ball with a radius of 1,220 km (70% of the Moon's size). Kept solid despite extreme temperatures by intense gravitational pressures. Mostly Iron-Nickel. Temp: 5,430°C (same as the Sun's surface!).
                        </p>
                      </div>
                    )}
                    {!activeHotspot && (
                      <div className="flex items-center gap-2 text-zinc-500 py-3 font-mono text-[9.5px]">
                        <Info className="w-4 h-4 text-cyan-500 shrink-0" />
                        <span>Tap on any layer circle (Crust, Mantle, Outer Core, Inner Core) in the diagram to inspect geological details.</span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* DIAGRAM 3: ROCKET STAGES DIAGRAM */}
              {selectedDiagram === "rocket" && (
                <div className="flex-1 flex flex-col justify-between space-y-3">
                  <div className="text-left">
                    <span className="text-[8px] text-cyan-400 font-mono uppercase block font-bold">Aerospace Engineering & Launch Dynamics</span>
                    <h4 className="text-[11px] font-bold text-white uppercase">Multi-Stage Orbital Launch Vehicle</h4>
                    <p className="text-[9.5px] text-zinc-400 font-sans mt-0.5 leading-relaxed">
                      Examine the stages of a heavy-lift rocket. Click parts to study payload deployment, propellant storage, and chemical thruster nozzles.
                    </p>
                  </div>

                  {/* Interactive Rocket SVG */}
                  <div className="flex items-center justify-center py-1">
                    <svg viewBox="0 0 100 200" className="w-24 h-44">
                      {/* Fairing (Payload Nosecone) */}
                      <path 
                        d="M 50 20 C 35 35, 35 55, 35 60 L 65 60 C 65 55, 65 35, 50 20 Z" 
                        fill="rgba(6,182,212,0.1)" 
                        stroke="#06b6d4" 
                        strokeWidth="2"
                        onClick={() => setActiveHotspot("payload")}
                        className="cursor-pointer hover:fill-cyan-500/20 transition-all"
                      />
                      
                      {/* Stage 2 (Upper Stage) */}
                      <rect 
                        x="35" 
                        y="62" 
                        width="30" 
                        height="35" 
                        fill="rgba(59,130,246,0.1)" 
                        stroke="#3b82f6" 
                        strokeWidth="2"
                        onClick={() => setActiveHotspot("stage2")}
                        className="cursor-pointer hover:fill-blue-500/20 transition-all"
                      />

                      {/* Stage 1 (Booster Stage) */}
                      <rect 
                        x="35" 
                        y="99" 
                        width="30" 
                        height="65" 
                        fill="rgba(249,115,22,0.1)" 
                        stroke="#f97316" 
                        strokeWidth="2"
                        onClick={() => setActiveHotspot("stage1")}
                        className="cursor-pointer hover:fill-orange-500/20 transition-all"
                      />

                      {/* Booster Engines */}
                      <path 
                        d="M 38 164 L 32 176 L 46 176 L 44 164 Z M 62 164 L 68 176 L 54 176 L 56 164 Z" 
                        fill="#ef4444" 
                        onClick={() => setActiveHotspot("engines")}
                        className="cursor-pointer hover:brightness-110 transition-all"
                      />
                    </svg>
                  </div>

                  {/* Rocket Stage Info */}
                  <div className="bg-zinc-900/40 p-3 rounded-xl border border-zinc-850 text-left min-h-[85px] shrink-0">
                    {activeHotspot === "payload" && (
                      <div className="space-y-1">
                        <span className="text-[9px] font-mono text-cyan-400 font-bold block uppercase">📦 Payload Fairing (Nosecone)</span>
                        <p className="text-[9.5px] text-zinc-300 font-sans leading-relaxed">
                          Shields the spacecraft, cargo, or satellite from aerodynamic friction and heating during supersonic atmosphere transit. Splices open and detaches once in space.
                        </p>
                      </div>
                    )}
                    {activeHotspot === "stage2" && (
                      <div className="space-y-1">
                        <span className="text-[9px] font-mono text-blue-400 font-bold block uppercase">🚀 Second Stage (Upper Stage Propulsion)</span>
                        <p className="text-[9.5px] text-zinc-300 font-sans leading-relaxed">
                          Equipped with vacuum-optimized engine nozzles (e.g. Merlin Vacuum). Fires after stage separation to insert payloads into circular parking orbits.
                        </p>
                      </div>
                    )}
                    {activeHotspot === "stage1" && (
                      <div className="space-y-1">
                        <span className="text-[9px] font-mono text-orange-400 font-bold block uppercase">🔥 First Stage Booster (Liftoff Main Stage)</span>
                        <p className="text-[9.5px] text-zinc-300 font-sans leading-relaxed">
                          Provides massive sea-level thrust to overcome gravity well resistance. Contains cryogenic liquid Oxygen (LOX) and refined Kerosene (RP-1) tanks.
                        </p>
                      </div>
                    )}
                    {activeHotspot === "engines" && (
                      <div className="space-y-1">
                        <span className="text-[9px] font-mono text-red-500 font-bold block uppercase">💥 Gimballed Booster Engines (Thrust Vectors)</span>
                        <p className="text-[9.5px] text-zinc-300 font-sans leading-relaxed">
                          High-chamber-pressure rockets (e.g. SpaceX Raptor or NASA RS-25) operating on regenerative cooling cycles. Gimbal rotation alters thrust vectors for navigation.
                        </p>
                      </div>
                    )}
                    {!activeHotspot && (
                      <div className="flex items-center gap-2 text-zinc-500 py-3 font-mono text-[9.5px]">
                        <Info className="w-4 h-4 text-cyan-500 shrink-0" />
                        <span>Click any segment of the launch vehicle (Nosecone, Upper Stage, Main Booster, Thruster Nozzles) to view detailed technical specifications.</span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* DIAGRAM 4: HOHMANN TRANSFER SCHEMATIC */}
              {selectedDiagram === "hohmann" && (
                <div className="flex-1 flex flex-col justify-between space-y-3">
                  <div className="text-left">
                    <span className="text-[8px] text-cyan-400 font-mono uppercase block font-bold">Orbital Mechanics & Astrodynamics Lab</span>
                    <h4 className="text-[11px] font-bold text-white uppercase">Hohmann Transfer Trajectory</h4>
                    <p className="text-[9.5px] text-zinc-400 font-sans mt-0.5 leading-relaxed">
                      A fuel-efficient double-burn orbital maneuver used to transfer a spacecraft between two circular orbits of differing radii.
                    </p>
                  </div>

                  {/* Hohmann Transfer Orbit SVG */}
                  <div className="flex items-center justify-center py-2">
                    <svg viewBox="0 0 200 200" className="w-40 h-40">
                      {/* Central Gravitational Body (Earth) */}
                      <circle cx="100" cy="100" r="16" fill="#0284c7" className="animate-pulse" />
                      
                      {/* Inner Orbit (Low Earth Orbit) */}
                      <circle cx="100" cy="100" r="42" fill="none" stroke="#52525b" strokeWidth="1" strokeDasharray="3 3" />
                      
                      {/* Outer Orbit (Geostationary / Higher) */}
                      <circle cx="100" cy="100" r="78" fill="none" stroke="#52525b" strokeWidth="1" strokeDasharray="3 3" />

                      {/* Hohmann Transfer Elliptical path */}
                      <ellipse 
                        cx="118" 
                        cy="100" 
                        rx="60" 
                        ry="48" 
                        fill="none" 
                        stroke="#e11d48" 
                        strokeWidth="1.8" 
                        strokeDasharray="4 2" 
                      />

                      {/* Hotspot: Burn 1 (LEO Departure) */}
                      <circle 
                        cx="58" 
                        cy="100" 
                        r="6" 
                        fill="#fbbf24" 
                        stroke="#f59e0b" 
                        strokeWidth="1" 
                        onClick={() => setActiveHotspot("burn1")}
                        className="cursor-pointer hover:scale-125 transition-all animate-bounce"
                        style={{ transformOrigin: "58px 100px" }}
                      />
                      <text x="44" y="93" fill="#f59e0b" fontSize="8" fontFamily="monospace" fontWeight="bold">🔥 ΔV1</text>

                      {/* Hotspot: Burn 2 (High Orbit Insertion) */}
                      <circle 
                        cx="178" 
                        cy="100" 
                        r="6" 
                        fill="#ef4444" 
                        stroke="#dc2626" 
                        strokeWidth="1" 
                        onClick={() => setActiveHotspot("burn2")}
                        className="cursor-pointer hover:scale-125 transition-all animate-bounce"
                        style={{ transformOrigin: "178px 100px" }}
                      />
                      <text x="184" y="93" fill="#dc2626" fontSize="8" fontFamily="monospace" fontWeight="bold">🔥 ΔV2</text>
                    </svg>
                  </div>

                  {/* Hohmann Info Board */}
                  <div className="bg-zinc-900/40 p-3 rounded-xl border border-zinc-850 text-left min-h-[85px] shrink-0 font-sans">
                    {activeHotspot === "burn1" && (
                      <div className="space-y-1">
                        <span className="text-[9px] font-mono text-amber-400 font-bold block uppercase">🚀 DEPARTURE BURN (ΔV1) - Perigee Ignition</span>
                        <p className="text-[9.5px] text-zinc-300 leading-relaxed">
                          Executed at the perigee (closest point) of the transfer ellipse. This instant burn raises the orbital energy, morphing the circular inner orbit into an elongated elliptical transfer orbit.
                        </p>
                      </div>
                    )}
                    {activeHotspot === "burn2" && (
                      <div className="space-y-1">
                        <span className="text-[9px] font-mono text-red-400 font-bold block uppercase">🛰️ CIRCULARIZATION BURN (ΔV2) - Apogee Ignition</span>
                        <p className="text-[9.5px] text-zinc-300 leading-relaxed">
                          Executed at the apogee (farthest point) of the transfer ellipse. Accelerates the spacecraft further to match the higher speed of the target outer orbit, securing a circular path.
                        </p>
                      </div>
                    )}
                    {!activeHotspot && (
                      <div className="flex items-center gap-2 text-zinc-500 py-3 font-mono text-[9.5px]">
                        <Info className="w-4 h-4 text-cyan-500 shrink-0" />
                        <span>Tap either burn marker (ΔV1 Departure Burn or ΔV2 Circularization Burn) on the orbit diagram to study its telemetry velocity equations.</span>
                      </div>
                    )}
                  </div>
                </div>
              )}

            </div>
          </div>
        )}

      </div>
    </div>
  );
}
