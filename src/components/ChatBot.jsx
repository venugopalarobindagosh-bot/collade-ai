import { useState, useRef, useEffect } from "react";
import { useCredits } from "@/hooks/useCredits";
import { MessageCircle, X, Send, Loader2, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { invokeLLMStream, getFriendlyErrorMessage } from "@/api/llm";
import ReactMarkdown from "react-markdown";
import { useSessionState } from "@/hooks/useSessionState";
import { saveChatToHistory } from "@/api/history"; // <-- NEW IMPORT

export default function ChatBot({ onUpgrade }) {
  const [open, setOpen] = useState(false);
  const { credits_remaining, plan, deductCredit, _loaded } = useCredits();
  const isPremium = plan === "premium";
  const hasCredits = !_loaded || isPremium || credits_remaining > 0;
  
  const [messages, setMessages] = useSessionState("chatbot_messages", [
    {
      role: "assistant",
      content: "Hey! 👋 I'm your AI career guide. Ask me anything about degrees, careers, universities, salaries, locations, or anything else. I'm here to help you find your perfect path!",
    },
  ]);
  const [input, setInput] = useSessionState("chatbot_input", "");
  
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  const sendMessage = async () => {
    if (!input.trim() || loading) return;
    if (_loaded && !hasCredits) { onUpgrade?.(); return; }

    const userMsg = input.trim();
    setInput("");
    setMessages((prev) => [...prev, { role: "user", content: userMsg }]);
    setLoading(true);

    try {
      const spent = await deductCredit();
      if (!spent) { setLoading(false); onUpgrade?.(); return; }

      const conversationHistory = messages.slice(-6).map(m => `${m.role}: ${m.content}`).join("\n");

      const prompt = `You are Collade AI — a friendly, knowledgeable career guidance chatbot for high school students and young adults. You know everything about degrees, courses, diplomas, certifications, universities, careers, salaries, entrance exams, skills, AI impact, future trends, and locations worldwide.

Be conversational, encouraging, teen-friendly. Use emojis sparingly. Format with markdown for readability.

Previous conversation:
${conversationHistory}

User's question: ${userMsg}

Provide a helpful, comprehensive, and accurate answer. Keep it under 250 words. Use markdown headings (##), bullets, and bold for key terms.`;

      setMessages((prev) => [...prev, { role: "assistant", content: "" }]);

      let fullAnswer = "";
      await invokeLLMStream({
        prompt,
        onToken: (text) => {
          fullAnswer += text;
          setMessages((prev) => {
            const updated = [...prev];
            updated[updated.length - 1] = { role: "assistant", content: fullAnswer };
            return updated;
          });
        },
        onDone: async (finalText) => {
          const answerText = finalText || fullAnswer;
          setMessages((prev) => {
            const updated = [...prev];
            updated[updated.length - 1] = { role: "assistant", content: answerText };
            return updated;
          });
          setLoading(false);
          
          // SAVE TO SUPABASE
          await saveChatToHistory({
            tool_name: "chatbot",
            title: userMsg.substring(0, 50),
            messages: { prompt: userMsg, response: answerText }
          });
        },
        onError: (e) => {
          console.error("ChatBot error:", e?.message || e);
          setMessages((prev) => {
            const updated = [...prev];
            updated[updated.length - 1] = {
              role: "assistant",
              content: getFriendlyErrorMessage(e),
            };
            return updated;
          });
          setLoading(false);
        },
      });
    } catch (e) {
      console.error("ChatBot catch error:", e?.message || e);
      setMessages((prev) => [...prev, { role: "assistant", content: getFriendlyErrorMessage(e) }]);
      setLoading(false);
    }
  };

  return (
    <>
      <AnimatePresence>
        {!open && (
          <motion.button
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0 }}
            onClick={() => setOpen(true)}
            className="fixed bottom-5 right-5 z-50 h-14 w-14 rounded-full bg-primary text-primary-foreground shadow-lg shadow-primary/30 flex items-center justify-center hover:scale-105 transition-transform"
          >
            <MessageCircle className="h-6 w-6" />
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-4 right-4 z-50 w-[360px] sm:w-[400px] h-[520px] bg-card rounded-2xl border border-border shadow-2xl flex flex-col overflow-hidden"
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-gradient-to-r from-primary/5 to-accent/5">
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
                  <Sparkles className="h-4 w-4 text-primary-foreground" />
                </div>
                <div>
                  <p className="text-sm font-semibold">Collade AI</p>
                  <p className="text-[10px] text-muted-foreground">{hasCredits ? "Ask me anything about careers" : "Out of credits"}</p>
                </div>
              </div>
              <button onClick={() => setOpen(false)} className="p-1.5 rounded-lg hover:bg-secondary">
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
              {messages.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                    msg.role === "user"
                      ? "bg-primary text-primary-foreground rounded-br-md"
                      : "bg-secondary text-secondary-foreground rounded-bl-md"
                  }`}>
                    {msg.role === "assistant" ? (
                      msg.content ? (
                        <ReactMarkdown className="prose prose-sm max-w-none [&>*:first-child]:mt-0 [&>*:last-child]:mb-0 prose-p:my-1 prose-ul:my-1 prose-li:my-0.5 prose-headings:my-1.5">
                          {msg.content}
                        </ReactMarkdown>
                      ) : (
                        <div className="flex gap-1.5">
                          <div className="h-2 w-2 rounded-full bg-muted-foreground/40 animate-bounce" style={{ animationDelay: "0ms" }} />
                          <div className="h-2 w-2 rounded-full bg-muted-foreground/40 animate-bounce" style={{ animationDelay: "150ms" }} />
                          <div className="h-2 w-2 rounded-full bg-muted-foreground/40 animate-bounce" style={{ animationDelay: "300ms" }} />
                        </div>
                      )
                    ) : (
                      <p>{msg.content}</p>
                    )}
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            <div className="px-3 py-3 border-t border-border">
              <form onSubmit={(e) => { e.preventDefault(); sendMessage(); }} className="flex items-center gap-2">
                <input
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  disabled={!hasCredits || loading}
                  placeholder={hasCredits ? "Ask about any career, degree, or skill..." : "Upgrade to send messages"}
                  className="flex-1 bg-secondary rounded-xl px-3.5 py-2.5 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 disabled:opacity-50"
                />
                <button
                  type="submit"
                  disabled={!input.trim() || loading}
                  className="h-10 w-10 rounded-xl bg-primary text-primary-foreground flex items-center justify-center disabled:opacity-40 hover:opacity-90 transition-opacity"
                >
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                </button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}