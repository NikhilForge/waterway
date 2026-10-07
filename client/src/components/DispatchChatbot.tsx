import React, { useState, useRef, useEffect } from "react";
import {
  MessageSquare,
  X,
  Send,
  Sparkles,
  Bot,
  Truck,
  Ship,
  ArrowRight,
  TrendingDown,
  Leaf,
  Clock,
  RotateCcw,
  Compass,
  CheckCircle2,
  ChevronDown,
  Minimize2,
  HelpCircle,
  IndianRupee,
  MapPin,
  ExternalLink,
} from "lucide-react";
import { toast } from "sonner";

export interface DispatchRouteData {
  pickup: string;
  destination: string;
  cargoType?: string;
  weightTonnes?: number;
  shortestDistanceKm?: number;
  shortestMode?: "Road" | "Waterway" | "Multimodal" | string;
  roadDistanceKm?: number;
  waterwayDistanceKm?: number;
  roadCost?: number;
  waterwayCost?: number;
  costSavings?: number;
  co2SavedKg?: number;
  recommendation?: "Road" | "Waterway" | "Multimodal" | string;
  verdictReason?: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  timestamp: string;
  routeData?: DispatchRouteData | null;
}

interface DispatchChatbotProps {
  onApplyDispatch?: (route: {
    pickup: string;
    destination: string;
    cargoType?: string;
    weightTonnes?: number;
  }) => void;
}

const QUICK_PROMPTS = [
  {
    label: "🚢 Kochi to Kollam (100T)",
    query: "I need to dispatch 100 tonnes of steel from Kochi to Kollam. Find the shortest distance and recommend whether waterway or road is better.",
  },
  {
    label: "🚛 Alappuzha to Kottayam (15T)",
    query: "Dispatch 15 tonnes of agricultural produce from Alappuzha to Kottayam. What is the shortest distance and the better approach?",
  },
  {
    label: "🛣️ Thrissur to Trivandrum (50T)",
    query: "Need to dispatch 50 tonnes of tiles from Thrissur to Thiruvananthapuram. Shortest distance and road vs waterway comparison please.",
  },
  {
    label: "⚖️ Road vs Waterway Viability",
    query: "When is Kerala Inland Waterway (NW-3) better than road transport, and when should I choose road directly?",
  },
];

const GEMINI_CLIENT_API_KEY = (import.meta as any).env?.VITE_GEMINI_API_KEY || "";

export const DispatchChatbot: React.FC<DispatchChatbotProps> = ({ onApplyDispatch }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [hasUnreadNotice, setHasUnreadNotice] = useState(true);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome-1",
      role: "assistant",
      text: `👋 **Welcome to Kerala Waterway OS Dispatch AI!**\n\nI am your intelligent freight dispatch advisor powered by **Google Gemini 3.5 Flash**.\n\nTell me where you need to dispatch load from Point A to Point B (e.g., *"Need to dispatch 60T cement from Kochi to Kollam"*), and I will:\n- 📏 **Calculate the shortest distance** (Road vs NW-3 Waterway)\n- ⚖️ **Compare transit time, freight tariffs & CO2**\n- 🏆 **Recommend the better approach** (Waterway barge vs Highway truck)\n- ⚡ Let you apply the route directly to your booking with one click!`,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    },
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
      setHasUnreadNotice(false);
      setTimeout(() => inputRef.current?.focus(), 150);
    }
  }, [isOpen, messages]);

  // Client-side fallback if backend API is unreachable
  const callGeminiDirectFallback = async (userPrompt: string) => {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash:generateContent?key=${GEMINI_CLIENT_API_KEY}`;
    const systemPrompt = `You are the AI Dispatch Logistics Advisor for Kerala Waterway OS operating along NW-3 (Kottapuram-Kollam) and Kerala highways.
Calculate shortest distance between origin and destination, compare Road vs Waterway, and recommend the better approach based on cargo weight, transit time, cost tariffs (Waterway ~₹2.85/t-km vs Road ~₹5.85/t-km), and CO2 savings.
Conclude with a JSON block tagged \`\`\`json containing:
{
  "pickup": "Origin",
  "destination": "Destination",
  "cargoType": "Cargo",
  "weightTonnes": 20,
  "shortestDistanceKm": 110,
  "shortestMode": "Road" | "Waterway",
  "roadDistanceKm": 110,
  "waterwayDistanceKm": 105,
  "roadCost": 15000,
  "waterwayCost": 12000,
  "costSavings": 3000,
  "co2SavedKg": 350,
  "recommendation": "Waterway" | "Road",
  "verdictReason": "Reason"
}`;

    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents: [{ parts: [{ text: userPrompt }] }],
        generationConfig: { temperature: 0.4 },
      }),
    });

    if (!res.ok) {
      throw new Error(`Direct Gemini API failed with status ${res.status}`);
    }

    const data = await res.json();
    const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text || "No response received";
    let routeData = null;
    const jsonMatch = rawText.match(/```(?:json)?\s*(\{[\s\S]*?"pickup"[\s\S]*?\})\s*```/i);
    if (jsonMatch) {
      try {
        const parsed = JSON.parse(jsonMatch[1]);
        routeData = (parsed as any)?.DISPATCH_ROUTE_DATA || parsed;
      } catch (e) {
        console.warn("Parse error:", e);
      }
    }
    const cleanedText = rawText.replace(/```(?:json)?\s*\{[\s\S]*?"pickup"[\s\S]*?\}\s*```/gi, "").trim();

    return {
      text: cleanedText || rawText,
      routeData,
    };
  };

  const handleSendMessage = async (textToSend?: string) => {
    const messageContent = (textToSend || input).trim();
    if (!messageContent || isLoading) return;

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      text: messageContent,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      // 1. Try server endpoint /api/chat
      let responseData: { text: string; routeData?: DispatchRouteData | null } | null = null;
      try {
        const historyPayload = messages.slice(-6).map((m) => ({
          role: m.role,
          text: m.text,
        }));

        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message: messageContent,
            history: historyPayload,
          }),
        });

        if (res.ok) {
          responseData = await res.json();
        }
      } catch (err) {
        console.warn("[Chatbot] Server /api/chat call failed, falling back to direct client API:", err);
      }

      // 2. If server failed, fallback to direct client call
      if (!responseData || !responseData.text) {
        responseData = await callGeminiDirectFallback(messageContent);
      }

      const unwrappedRouteData =
        (responseData.routeData as any)?.DISPATCH_ROUTE_DATA || responseData.routeData;

      const botMessage: ChatMessage = {
        id: `bot-${Date.now()}`,
        role: "assistant",
        text: responseData.text,
        routeData: unwrappedRouteData,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };

      setMessages((prev) => [...prev, botMessage]);
    } catch (error: any) {
      console.error("[Chatbot Error]", error);
      const errorMessage: ChatMessage = {
        id: `err-${Date.now()}`,
        role: "assistant",
        text: `⚠️ **Unable to complete dispatch calculation.**\n\n${error?.message || "Network issue connecting to Gemini."}\nPlease check your network connection or try again.`,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };
      setMessages((prev) => [...prev, errorMessage]);
      toast.error("Failed to get response from AI Dispatcher");
    } finally {
      setIsLoading(false);
    }
  };

  const handleApplyRoute = (data: DispatchRouteData) => {
    if (onApplyDispatch) {
      onApplyDispatch({
        pickup: data.pickup,
        destination: data.destination,
        cargoType: data.cargoType || "General Cargo",
        weightTonnes: data.weightTonnes || 25,
      });
      toast.success(`Dispatch route applied: ${data.pickup} ➔ ${data.destination}!`, {
        description: `Form updated with ${data.weightTonnes || 25}T load. Ready to broadcast.`,
      });
    }
  };

  const handleClearChat = () => {
    setMessages([
      {
        id: "welcome-reset",
        role: "assistant",
        text: `Chat cleared. Ask me about any freight dispatch route across Kerala!`,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      },
    ]);
    toast.info("Conversation reset");
  };

  // Simple and safe markdown formatter for bold, code, lists, and tables
  const formatMarkdown = (content: string) => {
    const lines = content.split("\n");
    const elements: React.ReactNode[] = [];
    let inTable = false;
    let tableRows: string[][] = [];

    const flushTable = (keyIndex: number) => {
      if (tableRows.length > 0) {
        const header = tableRows[0];
        const body = tableRows.slice(1).filter((r) => !r.every((c) => c.match(/^[:\-\s]+$/)));
        elements.push(
          <div key={`table-${keyIndex}`} className="my-3 overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-700">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-100 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700">
                  {header.map((col, cIdx) => (
                    <th key={cIdx} className="p-2 font-semibold text-slate-800 dark:text-slate-200">
                      {col.trim()}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {body.map((row, rIdx) => (
                  <tr key={rIdx} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                    {row.map((col, cIdx) => (
                      <td key={cIdx} className="p-2 text-slate-700 dark:text-slate-300">
                        {renderInlineFormatting(col.trim())}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
        tableRows = [];
        inTable = false;
      }
    };

    const renderInlineFormatting = (text: string) => {
      const parts = text.split(/(\*\*.*?\*\*|\*.*?\*|`.*?`)/g);
      return parts.map((part, idx) => {
        if (part.startsWith("**") && part.endsWith("**")) {
          return <strong key={idx} className="font-semibold text-slate-900 dark:text-white">{part.slice(2, -2)}</strong>;
        }
        if (part.startsWith("*") && part.endsWith("*")) {
          return <em key={idx} className="italic">{part.slice(1, -1)}</em>;
        }
        if (part.startsWith("`") && part.endsWith("`")) {
          return (
            <code key={idx} className="px-1 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-teal-600 dark:text-teal-400 font-mono text-[11px]">
              {part.slice(1, -1)}
            </code>
          );
        }
        return part;
      });
    };

    lines.forEach((line, index) => {
      // Check if table row
      if (line.trim().startsWith("|") && line.trim().endsWith("|")) {
        inTable = true;
        const cols = line
          .trim()
          .slice(1, -1)
          .split("|");
        tableRows.push(cols);
        return;
      } else if (inTable) {
        flushTable(index);
      }

      // Headers
      if (line.startsWith("### ")) {
        elements.push(
          <h4 key={index} className="text-sm font-bold text-slate-900 dark:text-white mt-3 mb-1">
            {line.replace("### ", "")}
          </h4>
        );
      } else if (line.startsWith("## ")) {
        elements.push(
          <h3 key={index} className="text-base font-bold text-slate-900 dark:text-white mt-4 mb-1">
            {line.replace("## ", "")}
          </h3>
        );
      } else if (line.startsWith("# ")) {
        elements.push(
          <h2 key={index} className="text-lg font-bold text-slate-900 dark:text-white mt-4 mb-2">
            {line.replace("# ", "")}
          </h2>
        );
      } else if (line.trim().startsWith("- ") || line.trim().startsWith("* ")) {
        const itemText = line.trim().replace(/^[-*]\s+/, "");
        elements.push(
          <div key={index} className="flex items-start gap-2 my-1 pl-1 text-xs text-slate-700 dark:text-slate-300">
            <span className="text-teal-600 dark:text-teal-400 font-bold mt-0.5">•</span>
            <div className="flex-1">{renderInlineFormatting(itemText)}</div>
          </div>
        );
      } else if (line.trim() === "---") {
        elements.push(<hr key={index} className="my-2.5 border-slate-200 dark:border-slate-800" />);
      } else if (line.trim().length > 0) {
        elements.push(
          <p key={index} className="my-1.5 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
            {renderInlineFormatting(line)}
          </p>
        );
      }
    });

    if (inTable) {
      flushTable(lines.length);
    }

    return elements;
  };

  return (
    <>
      {/* ─── Bottom-Right Floating Launcher Button ─── */}
      <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3">
        {/* Subtle Hint Tooltip Bubble */}
        {!isOpen && hasUnreadNotice && (
          <div
            onClick={() => setIsOpen(true)}
            className="hidden sm:flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-900/95 text-white text-xs shadow-xl border border-slate-700 cursor-pointer animate-bounce hover:bg-slate-800 transition-all"
            style={{ animationDuration: "3s" }}
          >
            <span className="flex h-2 w-2 rounded-full bg-emerald-400 animate-ping" />
            <span className="font-medium">Need to dispatch cargo?</span>
            <span className="text-slate-300 text-[11px]">Ask AI for shortest route ➔</span>
          </div>
        )}

        <button
          id="dispatch-chatbot-launcher"
          type="button"
          aria-label="Open AI Dispatch Assistant"
          onClick={() => setIsOpen(!isOpen)}
          className={`relative group flex items-center justify-center w-14 h-14 rounded-full shadow-2xl transition-all duration-300 ${
            isOpen
              ? "bg-slate-800 text-white rotate-90 scale-95"
              : "bg-gradient-to-tr from-teal-600 via-cyan-600 to-blue-600 text-white hover:scale-105 active:scale-95 shadow-cyan-500/25 ring-4 ring-teal-500/20"
          }`}
        >
          {isOpen ? (
            <X size={24} className="transition-transform duration-200" />
          ) : (
            <>
              <div className="relative">
                <Sparkles size={24} className="text-white animate-pulse" />
                <span className="absolute -top-1 -right-1 flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
                </span>
              </div>
            </>
          )}

          {/* Badge Label */}
          {!isOpen && (
            <span className="absolute -top-2 -left-2 bg-emerald-500 text-slate-950 text-[10px] font-bold px-1.5 py-0.5 rounded-full shadow-md border border-white/40">
              AI 3.5
            </span>
          )}
        </button>
      </div>

      {/* ─── Chatbot Modal Window (Bottom-Right Docked) ─── */}
      {isOpen && (
        <div
          id="dispatch-chatbot-window"
          className="fixed bottom-24 right-4 sm:right-6 w-[94vw] sm:w-[440px] max-w-[450px] h-[640px] max-h-[calc(100vh-120px)] rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 bg-white/98 dark:bg-slate-900/98 backdrop-blur-2xl flex flex-col z-50 overflow-hidden animate-in fade-in slide-in-from-bottom-6 duration-300"
          style={{
            boxShadow: "0 25px 60px -15px rgba(0, 0, 0, 0.3), 0 0 0 1px rgba(0,0,0,0.06)",
          }}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-teal-700 via-cyan-700 to-blue-800 text-white border-b border-teal-600/40">
            <div className="flex items-center gap-3">
              <div className="relative flex items-center justify-center w-9 h-9 rounded-xl bg-white/10 backdrop-blur-md border border-white/20 shadow-inner">
                <Ship size={18} className="text-teal-200" />
                <Sparkles size={11} className="absolute -top-1 -right-1 text-amber-300" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-sm tracking-tight leading-tight">Kerala Dispatch AI</h3>
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/20 text-emerald-200 border border-emerald-400/30">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                    Flash 3.5
                  </span>
                </div>
                <p className="text-[11px] text-teal-100/90 font-medium leading-none mt-0.5">
                  Shortest Distance & Multimodal Advisor
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handleClearChat}
                title="Reset conversation"
                className="p-1.5 text-teal-100 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
              >
                <RotateCcw size={15} />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                title="Minimize chatbot"
                className="p-1.5 text-teal-100 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
              >
                <Minimize2 size={16} />
              </button>
            </div>
          </div>

          {/* Messages Container */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/70 dark:bg-slate-950/70 scroll-smooth">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.role === "user" ? "items-end" : "items-start"}`}
              >
                <div
                  className={`flex items-start gap-2 max-w-[92%] ${
                    msg.role === "user" ? "flex-row-reverse" : "flex-row"
                  }`}
                >
                  {/* Avatar */}
                  <div
                    className={`flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold shadow-sm ${
                      msg.role === "user"
                        ? "bg-slate-800 text-white"
                        : "bg-teal-600 text-white"
                    }`}
                  >
                    {msg.role === "user" ? "You" : <Bot size={15} />}
                  </div>

                  {/* Bubble Content */}
                  <div
                    className={`rounded-2xl p-3 shadow-sm ${
                      msg.role === "user"
                        ? "bg-teal-600 text-white rounded-tr-none text-xs"
                        : "bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-tl-none text-xs"
                    }`}
                  >
                    {msg.role === "user" ? (
                      <p className="whitespace-pre-wrap leading-relaxed">{msg.text}</p>
                    ) : (
                      <div className="space-y-1">
                        {formatMarkdown(msg.text)}

                        {/* Interactive Route Recommendation Card */}
                        {msg.routeData && (
                          <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-800">
                            <div className="rounded-xl p-3 bg-gradient-to-br from-slate-50 via-teal-50/40 to-cyan-50/40 dark:from-slate-800/80 dark:via-slate-800 dark:to-teal-950/30 border border-teal-200/60 dark:border-teal-800/60 shadow-sm space-y-2.5">
                              {/* Route Corridor Badge */}
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-1.5 font-bold text-xs text-slate-900 dark:text-white">
                                  <MapPin size={13} className="text-teal-600" />
                                  <span>{msg.routeData.pickup}</span>
                                  <ArrowRight size={12} className="text-slate-400" />
                                  <span>{msg.routeData.destination}</span>
                                </div>
                                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300">
                                  {msg.routeData.weightTonnes || 20}T {msg.routeData.cargoType || "Cargo"}
                                </span>
                              </div>

                              {/* Shortest Distance Banner */}
                              <div className="flex items-center justify-between p-2 rounded-lg bg-white/90 dark:bg-slate-900/90 border border-slate-200/60 dark:border-slate-800">
                                <div className="text-[11px]">
                                  <span className="text-slate-500 dark:text-slate-400">Shortest Distance: </span>
                                  <strong className="text-teal-700 dark:text-teal-300 font-bold">
                                    {msg.routeData.shortestDistanceKm || msg.routeData.roadDistanceKm} km
                                  </strong>
                                  <span className="text-[10px] text-slate-500 ml-1">
                                    ({msg.routeData.shortestMode || "Road"} path)
                                  </span>
                                </div>
                                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border border-amber-300/40">
                                  ⚡ Shortest
                                </span>
                              </div>

                              {/* Distance & Cost Comparison Grid */}
                              <div className="grid grid-cols-2 gap-2 text-[11px]">
                                {/* Road Box */}
                                <div className="p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 space-y-1">
                                  <div className="flex items-center gap-1 font-semibold text-slate-800 dark:text-slate-200">
                                    <Truck size={12} className="text-blue-500" />
                                    <span>Road (NH-66)</span>
                                  </div>
                                  <div className="text-slate-500 dark:text-slate-400 text-[10px]">
                                    Distance: <strong>{msg.routeData.roadDistanceKm || 120} km</strong>
                                  </div>
                                  {msg.routeData.roadCost && (
                                    <div className="text-slate-700 dark:text-slate-300 font-medium text-[10px]">
                                      Freight: ₹{msg.routeData.roadCost.toLocaleString()}
                                    </div>
                                  )}
                                </div>

                                {/* Waterway Box */}
                                <div className="p-2 rounded-lg bg-white dark:bg-slate-900 border border-teal-200/60 dark:border-teal-800 space-y-1">
                                  <div className="flex items-center gap-1 font-semibold text-teal-700 dark:text-teal-300">
                                    <Ship size={12} className="text-teal-600" />
                                    <span>NW-3 Waterway</span>
                                  </div>
                                  <div className="text-slate-500 dark:text-slate-400 text-[10px]">
                                    Distance: <strong>{msg.routeData.waterwayDistanceKm || 115} km</strong>
                                  </div>
                                  {msg.routeData.waterwayCost && (
                                    <div className="text-teal-700 dark:text-teal-300 font-medium text-[10px]">
                                      Freight: ₹{msg.routeData.waterwayCost.toLocaleString()}
                                    </div>
                                  )}
                                </div>
                              </div>

                              {/* Recommendation Banner */}
                              <div
                                className={`p-2 rounded-lg flex items-center justify-between text-[11px] ${
                                  msg.routeData.recommendation?.toLowerCase().includes("water") ||
                                  msg.routeData.recommendation?.toLowerCase().includes("multi")
                                    ? "bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200"
                                    : "bg-blue-50 dark:bg-blue-950/40 border border-blue-300 dark:border-blue-800 text-blue-900 dark:text-blue-200"
                                }`}
                              >
                                <div className="flex items-center gap-1.5 font-semibold">
                                  {msg.routeData.recommendation?.toLowerCase().includes("water") ? (
                                    <>
                                      <Leaf size={14} className="text-emerald-600" />
                                      <span>Recommended: Waterway Barge</span>
                                    </>
                                  ) : (
                                    <>
                                      <Truck size={14} className="text-blue-600" />
                                      <span>Recommended: Direct Road Truck</span>
                                    </>
                                  )}
                                </div>

                                {msg.routeData.costSavings && msg.routeData.costSavings > 0 ? (
                                  <span className="font-bold text-emerald-700 dark:text-emerald-300">
                                    Saves ₹{msg.routeData.costSavings.toLocaleString()}
                                  </span>
                                ) : null}
                              </div>

                              {/* Apply to Dispatch Booking CTA */}
                              <button
                                type="button"
                                onClick={() => handleApplyRoute(msg.routeData!)}
                                className="w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg font-semibold text-xs bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700 text-white shadow-sm transition-all active:scale-[0.98]"
                              >
                                <CheckCircle2 size={13} />
                                <span>Apply Route to Dispatch Booking</span>
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                <span className="text-[9px] text-slate-400 mt-1 px-1">
                  {msg.timestamp}
                </span>
              </div>
            ))}

            {/* Thinking / Loading Indicator */}
            {isLoading && (
              <div className="flex items-start gap-2">
                <div className="w-7 h-7 rounded-full bg-teal-600 text-white flex items-center justify-center text-xs shadow-sm">
                  <Bot size={15} />
                </div>
                <div className="p-3 rounded-2xl rounded-tl-none bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm flex items-center gap-2">
                  <div className="flex space-x-1">
                    <div className="w-2 h-2 rounded-full bg-teal-500 animate-bounce" style={{ animationDelay: "0ms" }} />
                    <div className="w-2 h-2 rounded-full bg-teal-500 animate-bounce" style={{ animationDelay: "150ms" }} />
                    <div className="w-2 h-2 rounded-full bg-teal-500 animate-bounce" style={{ animationDelay: "300ms" }} />
                  </div>
                  <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                    Gemini 3.5 Flash is analyzing shortest distance & waterway viability...
                  </span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Quick Suggestions Chips */}
          <div className="px-3 py-2 bg-slate-100/70 dark:bg-slate-900/70 border-t border-slate-200/80 dark:border-slate-800 overflow-x-auto">
            <div className="flex items-center gap-1.5 no-scrollbar whitespace-nowrap">
              {QUICK_PROMPTS.map((prompt, idx) => (
                <button
                  key={idx}
                  type="button"
                  disabled={isLoading}
                  onClick={() => handleSendMessage(prompt.query)}
                  className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-teal-500 hover:text-teal-600 dark:hover:text-teal-400 transition-colors shadow-2xs"
                >
                  {prompt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="p-3 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2"
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="e.g. Dispatch 40T steel from Kochi to Kollam..."
              disabled={isLoading}
              className="flex-1 bg-slate-100 dark:bg-slate-800 border-0 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500 transition-all"
            />
            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              className="flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-r from-teal-600 to-cyan-600 text-white font-medium disabled:opacity-40 disabled:cursor-not-allowed hover:from-teal-700 hover:to-cyan-700 transition-all shadow-md active:scale-95 flex-shrink-0"
            >
              <Send size={15} />
            </button>
          </form>
        </div>
      )}
    </>
  );
};
