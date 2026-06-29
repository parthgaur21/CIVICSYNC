import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Bot, X, Send, AlertTriangle, Sparkles, RefreshCw, ChevronRight, StopCircle, RotateCcw, ShieldAlert } from "lucide-react";
import CivicSyncLogo from "./CivicSyncLogo";

interface Message {
  id: string;
  sender: "user" | "assistant";
  text: string;
  timestamp: Date;
  isEmergencyAlert?: boolean;
}

const EMERGENCY_KEYWORDS = [
  "exposed electrical wires",
  "gas leakage",
  "fire",
  "collapsed road",
  "flooding",
  "open manhole"
];

const QUICK_ACTIONS = [
  { label: "Report an Issue", query: "How do I report a new civic issue using CivicSync?" },
  { label: "Explain My Report", query: "Can you explain how my reported issue is analyzed and classified?" },
  { label: "Which Department?", query: "How does CivicSync determine which municipal department should handle a complaint?" },
  { label: "Safety Advice", query: "What is the safety advice for dealing with dangerous public hazards?" },
  { label: "Improve Complaint", query: "Can you help me write or improve my complaint description to make it more professional?" },
  { label: "How CivicSync Works", query: "How does CivicSync work?" },
  { label: "Frequently Asked Questions", query: "What are the frequently asked questions about CivicSync?" }
];

export default function CivicSyncAIAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>(() => {
    const saved = sessionStorage.getItem("civic_sync_chat_history");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return parsed.map((m: any) => ({
          ...m,
          timestamp: new Date(m.timestamp)
        }));
      } catch (e) {
        return [];
      }
    }
    return [
      {
        id: "welcome",
        sender: "assistant",
        text: "Hello! I am **CivicSync AI**, your digital municipal companion. I am trained on local department rules and safety guidelines to help you report infrastructure failures, write complaints, and navigate city services.\n\nHow can I support you today?",
        timestamp: new Date()
      }
    ];
  });
  
  const [inputVal, setInputVal] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [emergencyActive, setEmergencyActive] = useState(false);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  // Save chat history to session storage
  useEffect(() => {
    sessionStorage.setItem("civic_sync_chat_history", JSON.stringify(messages));
  }, [messages]);

  // Handle external open trigger event
  useEffect(() => {
    const handleOpen = () => {
      setIsOpen(true);
    };
    window.addEventListener("open-civicsync-ai-assistant", handleOpen);
    return () => {
      window.removeEventListener("open-civicsync-ai-assistant", handleOpen);
    };
  }, []);

  // Handle Auto-Scroll
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen, messages, isTyping, isGenerating]);

  // Clean up any ongoing AbortController on unmount
  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  // Handle Esc to close
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        setIsOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  const handlePanelKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Tab" && panelRef.current) {
      const focusableEls = panelRef.current.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex="0"]'
      );
      const firstEl = focusableEls[0] as HTMLElement;
      const lastEl = focusableEls[focusableEls.length - 1] as HTMLElement;

      if (e.shiftKey) {
        if (document.activeElement === firstEl) {
          lastEl.focus();
          e.preventDefault();
        }
      } else {
        if (document.activeElement === lastEl) {
          firstEl.focus();
          e.preventDefault();
        }
      }
    }
  };

  const handleStopGenerating = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
  };

  const handleSend = async (textToSend: string, isRetry = false) => {
    if (!textToSend.trim() || isGenerating) return;

    setIsGenerating(true);
    setIsTyping(true);

    let currentMessages = [...messages];

    if (!isRetry) {
      const userMsg: Message = {
        id: "msg-" + Date.now(),
        sender: "user",
        text: textToSend.trim(),
        timestamp: new Date()
      };
      currentMessages.push(userMsg);
      setMessages(currentMessages);
      setInputVal("");

      // Emergency Detection
      const containsEmergency = EMERGENCY_KEYWORDS.some(k => 
        textToSend.toLowerCase().includes(k)
      );

      if (containsEmergency) {
        setEmergencyActive(true);
        const safetyAlert: Message = {
          id: "safety-alert-" + Date.now(),
          sender: "assistant",
          text: "⚠️ **CRITICAL HAZARD WARNING**: You mentioned an emergency public risk. Please keep a safe distance, do not approach, and immediately warn others! Contact standard local municipal responders if possible. Below is live safety counsel:",
          timestamp: new Date(),
          isEmergencyAlert: true
        };
        currentMessages.push(safetyAlert);
        setMessages([...currentMessages]);
      }
    } else {
      const lastUserIndex = currentMessages.map(m => m.sender).lastIndexOf("user");
      if (lastUserIndex !== -1) {
        currentMessages = currentMessages.slice(0, lastUserIndex + 1);
        setMessages(currentMessages);
      }
    }

    const reportContext = (window as any).__civicSyncActiveReport || null;

    const controller = new AbortController();
    abortControllerRef.current = controller;

    const streamingMessageId = "streaming-reply-" + Date.now();
    setMessages((prev) => [
      ...prev,
      {
        id: streamingMessageId,
        sender: "assistant",
        text: "",
        timestamp: new Date()
      }
    ]);

    setIsTyping(false);

    let accumulatedText = "";
    try {
      const chatHistoryForBackend = currentMessages
        .filter(m => !m.id.startsWith("err-"))
        .map(m => ({
          role: m.sender,
          text: m.text
        }));

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          messages: chatHistoryForBackend,
          reportContext
        })
      });

      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`);
      }

      const reader = res.body?.getReader();
      const decoder = new TextDecoder("utf-8");

      if (!reader) {
        throw new Error("Response body reader not available");
      }

      let done = false;

      while (!done) {
        const { value, done: readerDone } = await reader.read();
        done = readerDone;
        if (value) {
          const chunkText = decoder.decode(value, { stream: !done });
          accumulatedText += chunkText;
          
          setMessages((prev) =>
            prev.map((m) =>
              m.id === streamingMessageId ? { ...m, text: accumulatedText } : m
            )
          );
          
          scrollToBottom();
        }
      }

      setMessages((prev) =>
        prev.map((m) =>
          m.id === streamingMessageId ? { ...m, id: "reply-" + Date.now(), text: accumulatedText } : m
        )
      );

    } catch (err: any) {
      if (err.name === "AbortError") {
        console.log("Generation aborted by user.");
        setMessages((prev) =>
          prev.map((m) =>
            m.id === streamingMessageId ? { ...m, id: "reply-aborted-" + Date.now(), text: m.text + " *(Streaming stopped by citizen)*" } : m
          )
        );
      } else {
        console.error("Streaming chat failed: ", err);
        if (accumulatedText.trim().length > 0) {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === streamingMessageId 
                ? { ...m, id: "reply-interrupted-" + Date.now(), text: accumulatedText + "\n\n*(Connection interrupted due to temporary high model demand. Click **Retry Response** below if incomplete.)*" } 
                : m
            )
          );
        } else {
          setMessages((prev) => prev.filter((m) => m.id !== streamingMessageId));
          setMessages((prev) => [
            ...prev,
            {
              id: "err-" + Date.now(),
              sender: "assistant",
              text: "I was unable to stream the response due to temporary high model demand. Please click **Retry Response** below or submit your complaint to the dashboard!",
              timestamp: new Date()
            }
          ]);
        }
      }
    } finally {
      setIsGenerating(false);
      setIsTyping(false);
      abortControllerRef.current = null;
    }
  };

  const clearHistory = () => {
    if (confirm("Reset chat history with CivicSync AI?")) {
      setMessages([
        {
          id: "welcome",
          sender: "assistant",
          text: "Hello! I am **CivicSync AI**, your digital digital municipal companion. I am trained on local department rules and safety guidelines to help you report infrastructure failures, write complaints, and navigate city services.\n\nHow can I support you today?",
          timestamp: new Date()
        }
      ]);
      setEmergencyActive(false);
    }
  };

  const formatText = (text: string) => {
    let clean = text
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");

    clean = clean.replace(/\*\*(.*?)\*\*/g, "<strong class='text-slate-900 dark:text-white font-bold'>$1</strong>");
    clean = clean.replace(/^- (.*?)$/gm, "<li class='ml-4 list-disc pl-1 text-[11px] text-slate-700 dark:text-neutral-300'>$1</li>");
    clean = clean.replace(/\n/g, "<br />");
    
    return <span dangerouslySetInnerHTML={{ __html: clean }} />;
  };

  const canRetry = messages.length > 1 && !isGenerating;
  const lastMessage = messages[messages.length - 1];
  const showRetryButton = canRetry && (lastMessage.sender === "assistant" || lastMessage.id.startsWith("err-"));

  return (
    <>
      {/* Floating circular activator button */}
      <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3">
        {!isOpen && (
          <motion.div 
            className="hidden md:flex bg-white/95 dark:bg-slate-900/90 text-slate-800 dark:text-white border border-black/10 dark:border-white/10 px-4 py-2.5 rounded-2xl text-xs font-semibold shadow-[0_8px_32px_rgba(0,0,0,0.1)] dark:shadow-[0_8px_32px_rgba(0,0,0,0.5)] backdrop-blur-md select-none font-sans items-center gap-2"
            initial={{ opacity: 0, x: 20, scale: 0.95 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            transition={{ delay: 0.8 }}
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span className="bg-gradient-to-r from-emerald-600 to-teal-500 dark:from-emerald-300 dark:to-teal-200 bg-clip-text text-transparent font-semibold">Ask CivicSync AI</span>
          </motion.div>
        )}
        
        <motion.button
          onClick={() => setIsOpen(!isOpen)}
          aria-label={isOpen ? "Close CivicSync Assistant" : "Open CivicSync Assistant"}
          className={`w-14 h-14 rounded-full flex items-center justify-center text-white shadow-[0_8px_32px_rgba(16,185,129,0.2)] dark:shadow-[0_8px_32px_rgba(16,185,129,0.3)] cursor-pointer relative group overflow-hidden`}
          id="civicsync-floating-ai-button"
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.92 }}
        >
          {/* Breathing Neon Aura ring inside button */}
          <div className="absolute inset-0 bg-gradient-to-tr from-emerald-500 via-teal-500 to-blue-500 dark:from-emerald-600 dark:via-teal-600 dark:to-cyan-500 animate-[spin_8s_linear_infinite]" />
          
          {/* Glass Layer inside button */}
          <div className="absolute inset-[2px] bg-slate-950/95 rounded-full flex items-center justify-center group-hover:bg-slate-950/85 transition-colors" />
          
          <div className="relative z-10">
            {isOpen ? (
              <X className="w-5 h-5 text-emerald-300 transition-transform duration-300 rotate-90" />
            ) : (
              <div className="relative">
                <Bot className="w-5 h-5 text-teal-300 group-hover:scale-110 transition-transform" />
                <Sparkles className="w-3 h-3 text-emerald-400 absolute -top-2.5 -right-2.5 animate-pulse" />
              </div>
            )}
          </div>
        </motion.button>
      </div>

      {/* Floating Chat Drawer/Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            ref={panelRef}
            onKeyDown={handlePanelKeyDown}
            initial={{ opacity: 0, y: 40, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 40, scale: 0.94 }}
            transition={{ type: "spring", damping: 28, stiffness: 300 }}
            className="fixed bottom-24 right-4 left-4 sm:left-auto sm:right-6 w-auto sm:w-[420px] h-[600px] max-h-[calc(100vh-140px)] bg-white/95 dark:bg-slate-950/85 border border-black/10 dark:border-white/10 shadow-[0_32px_80px_rgba(0,0,0,0.12)] dark:shadow-[0_32px_80px_rgba(0,0,0,0.85)] flex flex-col overflow-hidden z-50 backdrop-blur-2xl text-left font-sans"
            id="civicsync-ai-chat-panel"
            role="dialog"
            aria-modal="true"
            aria-labelledby="civicsync-assistant-title"
          >
            {/* Dynamic Apple Vision Pro style animated background blur mesh */}
            <div className="absolute top-[-100px] right-[-100px] w-72 h-72 bg-emerald-500/10 dark:bg-emerald-500/10 rounded-full blur-[110px] pointer-events-none dark:mix-blend-screen" />
            <div className="absolute bottom-[-100px] left-[-100px] w-72 h-72 bg-blue-500/10 dark:bg-teal-500/10 rounded-full blur-[110px] pointer-events-none dark:mix-blend-screen" />

            {/* Header section with branding */}
            <div className="px-6 py-5 border-b border-black/5 dark:border-white/5 flex items-center justify-between relative z-10 bg-black/[0.02] dark:bg-black/25">
              <div className="flex items-center gap-3">
                <div className="relative w-10 h-10 shrink-0">
                  <CivicSyncLogo sizeClassName="w-10 h-10" circular glow="subtle" />
                  <span className="absolute bottom-0 right-0 block h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-slate-900" />
                </div>
                <div>
                  <h3 id="civicsync-assistant-title" className="text-sm font-bold text-slate-800 dark:text-white tracking-wide flex items-center gap-1.5 leading-none font-display">
                    CivicSync AI
                    <Sparkles className="w-3.5 h-3.5 text-emerald-500 dark:text-emerald-400" />
                  </h3>
                  <div className="flex items-center gap-1.5 mt-1.5">
                    <span className="relative flex h-1.5 w-1.5">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"></span>
                    </span>
                    <span className="text-[10px] text-slate-500 dark:text-neutral-400 font-mono tracking-wider">SECURE ASSISTANT CLIENT</span>
                  </div>
                </div>
              </div>
              
              <div className="flex items-center gap-1.5">
                <button
                  onClick={clearHistory}
                  disabled={isGenerating}
                  title="Reset Conversation"
                  className="p-2.5 text-slate-500 hover:text-slate-800 dark:text-neutral-400 dark:hover:text-white bg-black/[0.03] dark:bg-white/[0.03] hover:bg-black/[0.08] dark:hover:bg-white/[0.08] rounded-xl transition disabled:opacity-40 cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-2.5 text-slate-500 hover:text-rose-600 dark:text-neutral-400 dark:hover:text-rose-400 bg-black/[0.03] dark:bg-white/[0.03] hover:bg-black/[0.08] dark:hover:bg-white/[0.08] rounded-xl transition cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Emergency Alerts Banner */}
            {emergencyActive && (
              <div className="bg-rose-950/80 border-b border-rose-500/20 px-5 py-4 flex items-start gap-3 shrink-0 text-left relative z-10 backdrop-blur-md">
                <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5 animate-bounce" />
                <div className="text-xs">
                  <span className="font-black text-rose-400 block tracking-widest font-mono">⚠️ PRIORITY EMERGENCY PROTOCOL</span>
                  <p className="text-rose-200/90 mt-1 leading-relaxed">
                    Hazard threat identified and prioritized. Avoid contact and call disaster control authorities immediately on <strong>112 / 101</strong>.
                  </p>
                </div>
              </div>
            )}

            {/* Message Stream with JetBrains Mono for AI responses */}
            <div className="flex-1 overflow-y-auto px-6 py-6 space-y-5 relative z-10 scrollbar-thin scrollbar-thumb-white/5 bg-black/[0.01] dark:bg-black/10">
              {messages.map((msg) => {
                const isAI = msg.sender === "assistant";
                return (
                  <div
                    key={msg.id}
                    className={`flex ${!isAI ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-4 py-3.5 text-xs leading-relaxed shadow-lg ${
                        !isAI
                          ? "bg-gradient-to-tr from-emerald-500 to-teal-600 dark:from-emerald-500 dark:to-teal-600 text-white rounded-tr-none shadow-[0_8px_24px_rgba(16,185,129,0.12)]"
                          : msg.isEmergencyAlert
                          ? "bg-rose-950/30 border border-rose-500/20 text-rose-200 rounded-tl-none font-mono"
                          : "bg-slate-100 dark:bg-white/[0.03] text-slate-800 dark:text-neutral-300 border border-black/5 dark:border-white/5 rounded-tl-none font-mono hover:bg-slate-200/50 dark:hover:bg-white/[0.04] transition-colors"
                      }`}
                    >
                      <div className="text-left">{formatText(msg.text)}</div>
                      <span className="block text-[8px] text-slate-400 dark:text-neutral-500 mt-2 text-right select-none font-mono">
                        {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>
                );
              })}
              
              {isTyping && (
                <div className="flex justify-start">
                  <div className="bg-slate-100 dark:bg-white/[0.02] text-slate-600 dark:text-neutral-400 border border-black/5 dark:border-white/5 rounded-2xl rounded-tl-none px-4 py-3.5 flex items-center gap-2.5 font-mono">
                    {/* Siri style breathing thinking lines */}
                    <div className="flex items-center gap-1.5 h-3">
                      <span className="w-1 h-3 bg-emerald-500/80 rounded-full animate-pulse" />
                      <span className="w-1 h-2 bg-teal-500/80 rounded-full animate-pulse delay-75" />
                      <span className="w-1 h-4 bg-blue-500/80 rounded-full animate-pulse delay-150" />
                    </div>
                    <span className="text-[10px] text-slate-500 dark:text-neutral-500 tracking-wider">SYNTHESIZING ANSWER...</span>
                  </div>
                </div>
              )}
              
              <div ref={messagesEndRef} />
            </div>

            {/* Action Bar (Retry, Stop, Quick Actions) */}
            <div className="bg-black/[0.01] dark:bg-black/35 border-t border-black/5 dark:border-white/5 flex flex-col gap-1 shrink-0 relative z-10">
              {(isGenerating || showRetryButton) && (
                <div className="px-4 py-2 flex justify-center border-b border-black/5 dark:border-white/5">
                  {isGenerating ? (
                    <button
                      onClick={handleStopGenerating}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-rose-600/10 border border-rose-500/20 hover:bg-rose-600/20 text-rose-600 dark:text-rose-300 rounded-xl text-xs font-bold transition cursor-pointer"
                    >
                      <StopCircle className="w-3.5 h-3.5 text-rose-500 dark:text-rose-400" />
                      Interrupt Stream
                    </button>
                  ) : showRetryButton ? (
                    <button
                      onClick={() => {
                        const lastUserMsg = [...messages].reverse().find(m => m.sender === "user");
                        if (lastUserMsg) {
                           handleSend(lastUserMsg.text, true);
                        }
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-emerald-500/10 border border-emerald-500/20 hover:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 rounded-xl text-xs font-bold transition cursor-pointer animate-pulse"
                    >
                      <RotateCcw className="w-3.5 h-3.5 text-emerald-500 dark:text-emerald-400" />
                      Regenerate Response
                    </button>
                  ) : null}
                </div>
              )}

              {/* Suggested Quick Actions */}
              {!isGenerating && (
                <div className="px-4 py-3 overflow-x-auto whitespace-nowrap scrollbar-none flex gap-2">
                  {QUICK_ACTIONS.map((action, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSend(action.query)}
                      className="inline-flex items-center gap-1.5 bg-slate-100 dark:bg-white/[0.02] hover:bg-emerald-50 dark:hover:bg-emerald-500/10 border border-black/5 dark:border-white/5 hover:border-emerald-500/20 text-slate-600 dark:text-neutral-400 hover:text-emerald-700 dark:hover:text-emerald-300 rounded-full px-3.5 py-2 text-[10px] font-bold transition-all duration-200 cursor-pointer font-mono uppercase tracking-wider"
                    >
                      <ChevronRight className="w-3 h-3 text-emerald-500 dark:text-emerald-400" />
                      {action.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Input Bar */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend(inputVal);
              }}
              className="bg-slate-50 dark:bg-slate-950/80 p-4 border-t border-black/5 dark:border-white/5 flex gap-2.5 items-center shrink-0 relative z-10"
            >
              <input
                ref={inputRef}
                type="text"
                value={inputVal}
                onChange={(e) => setInputVal(e.target.value)}
                disabled={isGenerating}
                placeholder={isGenerating ? "Synthesizing answer..." : "Ask standard ward guidelines..."}
                className="flex-1 bg-slate-100 dark:bg-white/[0.02] text-xs text-slate-800 dark:text-white border border-black/10 dark:border-white/10 hover:border-black/20 dark:hover:border-white/15 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500/40 dark:focus:ring-emerald-500/40 rounded-xl px-4 py-3.5 transition disabled:opacity-50 font-sans"
              />
              <button
                type="submit"
                disabled={!inputVal.trim() || isGenerating}
                className="p-3.5 bg-gradient-to-tr from-emerald-500 to-teal-600 dark:from-emerald-500 dark:to-teal-600 disabled:from-neutral-300 disabled:to-neutral-300 dark:disabled:from-neutral-800 dark:disabled:to-neutral-800 text-white rounded-xl hover:from-emerald-400 hover:to-teal-500 dark:hover:from-emerald-400 dark:hover:to-teal-500 transition cursor-pointer shrink-0"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
