import { useEffect, useRef, useState, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Send, Plus, Mic, MicOff, Volume2, VolumeX, FileText,
  AlertTriangle, Brain, MapPin, Shield, BookOpen, Phone,
  Trash2, ChevronDown, Activity
} from 'lucide-react';
import { orchestrateAgents } from '../services/agents';
import {
  createChat, getChatMessages, saveMessage, getChats,
  updateChat, createHealthReport
} from '../services/database';
import type { Chat, ChatMessage, SymptomAnalysis } from '../types';
import { format, parseMarkdown } from '../utils/format';
import { generateHealthReportPDF } from '../services/pdfGenerator';
import { useAuth } from '../context/AuthContext';

const agentIcons: Record<string, React.ElementType> = {
  citizen_assistant: Brain,
  symptom_analysis: Activity,
  hospital_finder: MapPin,
  government_scheme: Shield,
  health_education: BookOpen,
  emergency: AlertTriangle,
  report_generator: FileText,
  planning: Brain,
};

const agentLabels: Record<string, string> = {
  citizen_assistant: 'AI Guardian',
  symptom_analysis: 'Symptom Analysis',
  hospital_finder: 'Hospital Finder',
  government_scheme: 'Scheme Advisor',
  health_education: 'Health Education',
  emergency: 'Emergency Agent',
  planning: 'Planning Agent',
};

const WELCOME_MESSAGE = `Hello! I'm your **AI Rural Healthcare Guardian**. I'm here to help you with:

- **Symptom Analysis** — Describe what you're feeling and I'll provide guidance
- **Hospital Finder** — Locate nearby hospitals and clinics
- **Government Schemes** — Find healthcare benefits you qualify for  
- **Health Education** — Learn about diseases, prevention and healthy living
- **Emergency Help** — Immediate guidance for emergencies

**How are you feeling today? Describe your symptoms or ask me anything.**

*Remember: I provide AI-powered guidance, not medical diagnosis. Always consult a doctor for treatment.*`;

interface LocalMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  agentType?: string;
  isEmergency?: boolean;
  timestamp: Date;
}

function TypingIndicator() {
  return (
    <div className="flex gap-1 items-center px-4 py-3">
      {[0, 1, 2].map((i) => (
        <span key={i} className="typing-dot" />
      ))}
    </div>
  );
}

function MessageBubble({ msg, onTTS }: { msg: LocalMessage; onTTS: (text: string) => void }) {
  const isUser = msg.role === 'user';
  const AgentIcon = msg.agentType ? agentIcons[msg.agentType] ?? Brain : Brain;
  const agentLabel = msg.agentType ? agentLabels[msg.agentType] ?? 'AI Guardian' : 'AI Guardian';

  return (
    <motion.div
      initial={{ opacity: 0, y: 8, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.25 }}
      className={`flex gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'} items-end mb-4`}
    >
      {/* Avatar */}
      {!isUser && (
        <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mb-1 ${
          msg.isEmergency
            ? 'bg-red-100 dark:bg-red-900/50 ring-2 ring-red-400 animate-pulse'
            : 'bg-gradient-to-br from-primary-500 to-teal-500'
        }`}>
          <AgentIcon className={`w-4 h-4 ${msg.isEmergency ? 'text-red-500' : 'text-white'}`} />
        </div>
      )}

      <div className={`max-w-[75%] sm:max-w-[65%] ${isUser ? 'items-end' : 'items-start'} flex flex-col gap-1`}>
        {!isUser && (
          <span className="text-xs text-slate-400 dark:text-slate-500 px-1">{agentLabel}</span>
        )}

        <div
          className={`px-4 py-3 rounded-2xl text-sm leading-relaxed relative ${
            isUser
              ? 'bg-gradient-to-br from-primary-600 to-primary-700 text-white rounded-br-md'
              : msg.isEmergency
                ? 'bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700 text-red-800 dark:text-red-200 rounded-bl-md'
                : 'bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 text-slate-700 dark:text-slate-200 rounded-bl-md shadow-sm'
          }`}
        >
          {isUser ? (
            <p className="whitespace-pre-wrap">{msg.content}</p>
          ) : (
            <div
              className="prose-sm max-w-none"
              dangerouslySetInnerHTML={{ __html: parseMarkdown(msg.content) }}
            />
          )}
        </div>

        <div className={`flex items-center gap-2 px-1 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
          <span className="text-xs text-slate-400">
            {msg.timestamp.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
          </span>
          {!isUser && (
            <button
              onClick={() => onTTS(msg.content.replace(/\*\*(.*?)\*\*/g, '$1').replace(/\*(.*?)\*/g, '$1'))}
              className="text-slate-300 hover:text-primary-500 transition-colors"
              title="Read aloud"
            >
              <Volume2 className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>

      {isUser && (
        <div className="w-8 h-8 bg-slate-200 dark:bg-slate-700 rounded-full flex items-center justify-center flex-shrink-0 mb-1">
          <span className="text-xs font-bold text-slate-600 dark:text-slate-300">U</span>
        </div>
      )}
    </motion.div>
  );
}

export default function ChatPage() {
  const { profile } = useAuth();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const chatIdParam = searchParams.get('id');

  const [activeChatId, setActiveChatId] = useState<string | null>(chatIdParam);
  const [chats, setChats] = useState<Chat[]>([]);
  const [messages, setMessages] = useState<LocalMessage[]>([]);
  const [dbMessages, setDbMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [lastAnalysis, setLastAnalysis] = useState<SymptomAnalysis | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Voice
  const [isRecording, setIsRecording] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = useCallback(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  // Load chats list
  useEffect(() => {
    getChats().then(setChats).catch(console.error);
  }, []);

  // Load messages when chat changes
  useEffect(() => {
    if (activeChatId) {
      getChatMessages(activeChatId).then((msgs) => {
        setDbMessages(msgs);
        const local: LocalMessage[] = msgs.map((m) => ({
          id: m.id,
          role: m.role as 'user' | 'assistant',
          content: m.content,
          agentType: m.agent_type ?? undefined,
          timestamp: new Date(m.created_at),
        }));
        setMessages(local);
      }).catch(console.error);
    } else {
      setMessages([{
        id: 'welcome',
        role: 'assistant',
        content: WELCOME_MESSAGE,
        agentType: 'citizen_assistant',
        timestamp: new Date(),
      }]);
    }
  }, [activeChatId]);

  useEffect(() => { scrollToBottom(); }, [messages, scrollToBottom]);

  async function startNewChat() {
    const chat = await createChat();
    setChats((prev) => [chat, ...prev]);
    setActiveChatId(chat.id);
    navigate(`/dashboard/chat?id=${chat.id}`, { replace: true });
    setMessages([{
      id: 'welcome',
      role: 'assistant',
      content: WELCOME_MESSAGE,
      agentType: 'citizen_assistant',
      timestamp: new Date(),
    }]);
    setDbMessages([]);
  }

  async function sendMessage() {
    if (!input.trim() || isTyping) return;
    const userText = input.trim();
    setInput('');

    // Create chat if none exists
    let chatId = activeChatId;
    if (!chatId) {
      const chat = await createChat(userText.slice(0, 50));
      setChats((prev) => [chat, ...prev]);
      chatId = chat.id;
      setActiveChatId(chatId);
      navigate(`/dashboard/chat?id=${chatId}`, { replace: true });
    }

    // Add user message locally
    const userMsg: LocalMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: userText,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMsg]);

    // Save to DB
    const savedUserMsg = await saveMessage(chatId, 'user', userText);
    const updatedDbMsgs = [...dbMessages, savedUserMsg];
    setDbMessages(updatedDbMsgs);

    setIsTyping(true);

    try {
      const result = await orchestrateAgents(userText, updatedDbMsgs);

      const aiMsg: LocalMessage = {
        id: `ai-${Date.now()}`,
        role: 'assistant',
        content: result.response,
        agentType: result.agentType,
        isEmergency: result.isEmergency,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, aiMsg]);

      // Save AI response to DB
      const savedAiMsg = await saveMessage(
        chatId,
        'assistant',
        result.response,
        result.agentType,
        { severity: result.severity, isEmergency: result.isEmergency }
      );
      setDbMessages((prev) => [...prev, savedAiMsg]);

      if (result.symptomAnalysis) {
        setLastAnalysis(result.symptomAnalysis);
      }

      // Update chat title/severity
      await updateChat(chatId, {
        title: userText.slice(0, 60),
        severity_level: result.severity,
        updated_at: new Date().toISOString(),
      });

      getChats().then(setChats).catch(console.error);
    } catch (err) {
      console.error(err);
      setMessages((prev) => [...prev, {
        id: `err-${Date.now()}`,
        role: 'assistant',
        content: 'I encountered an error. Please try again or call 112 if this is an emergency.',
        agentType: 'citizen_assistant',
        timestamp: new Date(),
      }]);
    } finally {
      setIsTyping(false);
    }
  }

  async function generateReport() {
    if (!lastAnalysis || !activeChatId) return;

    const report = await createHealthReport({
      chat_id: activeChatId,
      title: `Health Report - ${format.date(new Date().toISOString())}`,
      symptoms: lastAnalysis.symptoms,
      ai_summary: lastAnalysis.summary,
      probable_conditions: lastAnalysis.probable_conditions,
      severity_level: lastAnalysis.severity_level,
      confidence_score: lastAnalysis.confidence_score,
      recommended_specialist: lastAnalysis.recommended_specialist,
      recommendations: lastAnalysis.recommendations,
      risk_factors: lastAnalysis.risk_factors,
      is_emergency: lastAnalysis.is_emergency,
    });

    await generateHealthReportPDF(report, profile?.full_name ?? 'Patient');
    navigate(`/dashboard/reports/${report.id}`);
  }

  // Text to speech
  function speak(text: string) {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text.slice(0, 300));
    utterance.lang = 'en-IN';
    utterance.rate = 0.9;
    utterance.onend = () => setIsSpeaking(false);
    window.speechSynthesis.speak(utterance);
    setIsSpeaking(true);
  }

  function stopSpeaking() {
    window.speechSynthesis?.cancel();
    setIsSpeaking(false);
  }

  // Voice input
  function toggleRecording() {
    if (!('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
      alert('Voice input not supported in this browser. Try Chrome.');
      return;
    }

    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
      return;
    }

    const SpeechRecognition = (window as unknown as { webkitSpeechRecognition: typeof window.SpeechRecognition }).webkitSpeechRecognition || window.SpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.lang = 'en-IN';
    recognition.interimResults = false;
    recognition.onresult = (e) => {
      setInput((prev) => prev + e.results[0][0].transcript);
    };
    recognition.onend = () => setIsRecording(false);
    recognition.start();
    recognitionRef.current = recognition;
    setIsRecording(true);
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const suggestedQuestions = [
    'I have a fever and headache since 2 days',
    'Find hospitals near me',
    'What is Ayushman Bharat?',
    'I have chest pain right now',
    'How to prevent diabetes?',
  ];

  return (
    <div className="flex h-full">
      {/* Chat Sidebar */}
      <div className={`${sidebarOpen ? 'flex' : 'hidden'} lg:flex flex-col w-64 bg-white dark:bg-slate-900 border-r border-slate-100 dark:border-slate-800 flex-shrink-0`}>
        <div className="p-4 border-b border-slate-100 dark:border-slate-800">
          <button
            onClick={startNewChat}
            className="w-full flex items-center gap-2 px-4 py-2.5 bg-primary-600 hover:bg-primary-700 text-white rounded-xl text-sm font-semibold transition-colors"
          >
            <Plus className="w-4 h-4" />
            New Consultation
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {chats.map((c) => (
            <button
              key={c.id}
              onClick={() => {
                setActiveChatId(c.id);
                navigate(`/dashboard/chat?id=${c.id}`, { replace: true });
                setSidebarOpen(false);
              }}
              className={`w-full text-left px-3 py-2.5 rounded-xl text-sm transition-colors ${
                activeChatId === c.id
                  ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <div className="font-medium truncate">{c.title}</div>
              <div className="text-xs text-slate-400 mt-0.5">{format.relativeTime(c.updated_at)}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Main chat area */}
      <div className="flex-1 flex flex-col min-w-0 h-full">
        {/* Chat header */}
        <div className="bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 px-4 py-3 flex items-center gap-3">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="lg:hidden text-slate-400 hover:text-slate-700 dark:hover:text-white"
          >
            <ChevronDown className="w-5 h-5 rotate-90" />
          </button>

          <div className="w-8 h-8 bg-gradient-to-br from-primary-500 to-teal-500 rounded-full flex items-center justify-center">
            <Brain className="w-4 h-4 text-white" />
          </div>
          <div>
            <div className="font-semibold text-slate-800 dark:text-white text-sm">AI Healthcare Guardian</div>
            <div className="text-xs text-emerald-500 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              8 agents active
            </div>
          </div>

          <div className="flex items-center gap-2 ml-auto">
            {lastAnalysis && (
              <button
                onClick={generateReport}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-teal-50 dark:bg-teal-900/30 text-teal-700 dark:text-teal-300 rounded-xl text-xs font-semibold hover:bg-teal-100 dark:hover:bg-teal-900/50 transition-colors border border-teal-200 dark:border-teal-700"
              >
                <FileText className="w-3.5 h-3.5" />
                Generate Report
              </button>
            )}
            {isSpeaking && (
              <button onClick={stopSpeaking} className="text-primary-500 hover:text-primary-700 p-1">
                <VolumeX className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Messages area */}
        <div className="flex-1 overflow-y-auto px-4 py-6">
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full gap-6">
              <div className="w-16 h-16 bg-gradient-to-br from-primary-500 to-teal-500 rounded-3xl flex items-center justify-center shadow-glow-blue animate-float">
                <Brain className="w-8 h-8 text-white" />
              </div>
              <div className="text-center">
                <h3 className="text-lg font-semibold text-slate-800 dark:text-white mb-2">AI Healthcare Guardian</h3>
                <p className="text-slate-400 text-sm">Ask me anything about your health</p>
              </div>
            </div>
          ) : (
            <>
              {messages.map((msg) => (
                <MessageBubble key={msg.id} msg={msg} onTTS={speak} />
              ))}
              {isTyping && (
                <div className="flex gap-3 items-end mb-4">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-500 to-teal-500 flex items-center justify-center">
                    <Brain className="w-4 h-4 text-white" />
                  </div>
                  <div className="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-2xl rounded-bl-md shadow-sm">
                    <TypingIndicator />
                  </div>
                </div>
              )}
              <div ref={bottomRef} />
            </>
          )}
        </div>

        {/* Suggested questions */}
        {messages.length <= 1 && (
          <div className="px-4 pb-2">
            <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
              {suggestedQuestions.map((q) => (
                <button
                  key={q}
                  onClick={() => { setInput(q); inputRef.current?.focus(); }}
                  className="flex-shrink-0 px-3 py-1.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-full text-xs font-medium hover:bg-primary-50 dark:hover:bg-primary-900/30 hover:text-primary-700 dark:hover:text-primary-300 transition-colors border border-slate-200 dark:border-slate-700"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Input area */}
        <div className="bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 p-4">
          <div className="flex gap-3 items-end">
            <div className="flex-1 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl px-4 py-3 focus-within:ring-2 focus-within:ring-primary-500 focus-within:border-transparent transition-all">
              <textarea
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Describe your symptoms or ask anything..."
                rows={1}
                className="w-full bg-transparent text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none text-sm resize-none max-h-32 overflow-y-auto"
                style={{ lineHeight: '1.5' }}
              />
            </div>

            <button
              onClick={toggleRecording}
              className={`w-11 h-11 rounded-2xl flex items-center justify-center flex-shrink-0 transition-all ${
                isRecording
                  ? 'bg-red-500 text-white animate-pulse'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
              title="Voice input"
            >
              {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </button>

            <button
              onClick={sendMessage}
              disabled={!input.trim() || isTyping}
              className="w-11 h-11 rounded-2xl bg-gradient-to-br from-primary-600 to-primary-700 hover:from-primary-500 hover:to-primary-600 disabled:opacity-50 disabled:cursor-not-allowed text-white flex items-center justify-center flex-shrink-0 transition-all shadow-md"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>

          <p className="text-xs text-slate-400 text-center mt-2">
            AI guidance only — not medical diagnosis. Call 112 for emergencies.
          </p>
        </div>
      </div>
    </div>
  );
}
