import { useState, useEffect } from "react";
import { History, Loader2, ChevronRight, X, MessageSquare } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { getChatHistory } from "@/api/history";

export default function ChatHistory() {
  const [isOpen, setIsOpen] = useState(false);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedChat, setSelectedChat] = useState(null);

  const loadHistory = async () => {
    setLoading(true);
    const data = await getChatHistory();
    setHistory(data || []);
    setLoading(false);
  };

  const handleOpen = () => {
    setIsOpen(true);
    loadHistory();
  };

  return (
    <>
      {/* Floating Button */}
      <button
        onClick={handleOpen}
        className="fixed bottom-24 right-5 z-40 h-12 px-4 rounded-full bg-secondary border border-border shadow-lg flex items-center gap-2 hover:bg-secondary/80 transition-all"
      >
        <History className="h-4 w-4 text-primary" />
        <span className="text-sm font-semibold">My History</span>
      </button>

      {/* History Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, x: 100 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 100 }}
            className="fixed top-0 right-0 h-full w-full sm:w-[400px] bg-card border-l border-border z-50 shadow-2xl flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-border">
              <div className="flex items-center gap-2">
                <History className="h-5 w-5 text-primary" />
                <h2 className="font-heading font-bold text-lg">Your Chat History</h2>
              </div>
              <button onClick={() => setIsOpen(false)} className="p-2 rounded-lg hover:bg-secondary">
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-4">
              {loading ? (
                <div className="flex items-center justify-center py-10">
                  <Loader2 className="h-6 w-6 animate-spin text-primary" />
                </div>
              ) : history.length === 0 ? (
                <div className="text-center py-10 text-muted-foreground">
                  <MessageSquare className="h-10 w-10 mx-auto mb-2 opacity-20" />
                  <p className="text-sm">No history yet.</p>
                  <p className="text-xs mt-1">Start exploring careers to build your history!</p>
                </div>
              ) : selectedChat ? (
                // Viewing a specific chat
                <div className="space-y-4">
                  <button
                    onClick={() => setSelectedChat(null)}
                    className="text-sm text-primary font-medium hover:underline flex items-center gap-1"
                  >
                    ← Back to history
                  </button>
                  <div className="bg-secondary rounded-xl p-4">
                    <p className="font-semibold text-sm mb-2">{selectedChat.title}</p>
                    <p className="text-xs text-muted-foreground mb-4">
                      {new Date(selectedChat.created_at).toLocaleDateString()}
                    </p>
                    <div className="space-y-2 text-sm">
                      <p className="font-medium text-primary">
                        Q: {selectedChat.messages.prompt || "View Results"}
                      </p>
                      <p className="text-muted-foreground whitespace-pre-wrap">
                        {typeof selectedChat.messages.response === 'string' 
                          ? selectedChat.messages.response 
                          : "JSON Data Saved (Cards/Results)"}
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                // List of chats
                <div className="space-y-3">
                  {history.map((chat) => (
                    <button
                      key={chat.id}
                      onClick={() => setSelectedChat(chat)}
                      className="w-full text-left bg-secondary border border-border rounded-xl p-4 hover:border-primary/50 transition-all group"
                    >
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <p className="font-semibold text-sm line-clamp-1 group-hover:text-primary transition-colors">
                          {chat.title}
                        </p>
                        <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-primary shrink-0" />
                      </div>
                      <p className="text-xs text-muted-foreground mb-2">
                        {new Date(chat.created_at).toLocaleDateString()}
                      </p>
                      <span className="text-[10px] bg-primary/10 text-primary px-2 py-0.5 rounded-md font-medium uppercase tracking-wider">
                        {chat.tool_name.replace("_", " ")}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}