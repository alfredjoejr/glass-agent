import { useState, useRef, useEffect } from 'react';
import { Search, Send, Sparkles, Globe, Loader2, Link as LinkIcon, ArrowLeft } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Markdown from 'react-markdown';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { askAgent } from '../services/ai';

interface Message {
  id: string;
  role: 'user' | 'agent';
  content: string;
  sources?: { uri: string; title: string }[];
  isSearching?: boolean;
}

export default function Chat() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const hasInitialized = useRef(false);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    const q = searchParams.get('q');
    if (q && !hasInitialized.current) {
      hasInitialized.current = true;
      sendMessage(q);
      // Clear the query param so it doesn't re-trigger on refresh
      setSearchParams({});
    }
  }, [searchParams, setSearchParams]);

  const sendMessage = async (text: string) => {
    if (!text.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: text.trim(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setIsLoading(true);

    const agentMessageId = (Date.now() + 1).toString();
    
    // Add a temporary loading message
    setMessages((prev) => [
      ...prev,
      {
        id: agentMessageId,
        role: 'agent',
        content: '',
        isSearching: true,
      },
    ]);

    try {
      const history = [...messages, userMessage].map(m => ({
        role: m.role,
        content: m.content
      }));
      
      const { text: responseText, sources } = await askAgent(history);
      
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === agentMessageId
            ? { ...msg, content: responseText || 'No response generated.', sources, isSearching: false }
            : msg
        )
      );
    } catch (error) {
      console.error('Error asking agent:', error);
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === agentMessageId
            ? { ...msg, content: 'Sorry, I encountered an error while searching for that information.', isSearching: false }
            : msg
        )
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
    setInput('');
  };

  return (
    <div className="min-h-screen flex flex-col items-center p-4 sm:p-8">
      {/* Header */}
      <motion.header 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-4xl flex items-center justify-between mb-8"
      >
        <div className="flex items-center gap-4">
          <button 
            onClick={() => navigate('/')}
            className="w-10 h-10 rounded-full glass-button flex items-center justify-center text-white/70 hover:text-white"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full glass-panel flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-blue-400" />
            </div>
            <h1 className="text-xl font-medium tracking-wide">Glass Agent</h1>
          </div>
        </div>
        <div className="text-xs font-medium tracking-widest uppercase opacity-50 flex items-center gap-2 hidden sm:flex">
          <Globe className="w-4 h-4" />
          Web Search Enabled
        </div>
      </motion.header>

      {/* Main Chat Area */}
      <main className="w-full max-w-4xl flex-1 flex flex-col glass-panel rounded-3xl overflow-hidden relative">
        
        {/* Messages List */}
        <div className="flex-1 overflow-y-auto p-6 sm:p-8 space-y-8 scroll-smooth">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center opacity-60 space-y-4">
              <div className="w-16 h-16 rounded-2xl glass-panel flex items-center justify-center mb-4">
                <Search className="w-8 h-8" />
              </div>
              <h2 className="text-2xl font-light">What would you like to know?</h2>
              <p className="max-w-md text-sm">
                I can search the web, synthesize information, and provide clear, sourced answers.
              </p>
            </div>
          ) : (
            <AnimatePresence initial={false}>
              {messages.map((message) => (
                <motion.div
                  key={message.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex flex-col ${message.role === 'user' ? 'items-end' : 'items-start'}`}
                >
                  <div 
                    className={`max-w-[85%] sm:max-w-[75%] rounded-2xl p-5 ${
                      message.role === 'user' 
                        ? 'bg-blue-500/20 border border-blue-400/30 text-white rounded-tr-sm' 
                        : 'glass-panel rounded-tl-sm'
                    }`}
                  >
                    {message.isSearching ? (
                      <div className="flex items-center gap-3 text-white/70">
                        <Loader2 className="w-5 h-5 animate-spin" />
                        <span className="text-sm font-medium animate-pulse">Searching the web...</span>
                      </div>
                    ) : (
                      <>
                        <div className="markdown-body">
                          <Markdown>{message.content}</Markdown>
                        </div>
                        
                        {message.sources && message.sources.length > 0 && (
                          <div className="mt-6 pt-4 border-t border-white/10">
                            <div className="flex items-center gap-2 text-xs font-medium text-white/50 mb-3 uppercase tracking-wider">
                              <LinkIcon className="w-3 h-3" />
                              Sources
                            </div>
                            <div className="flex flex-wrap gap-2">
                              {message.sources.map((source, idx) => (
                                <a 
                                  key={idx} 
                                  href={source.uri} 
                                  target="_blank" 
                                  rel="noopener noreferrer"
                                  className="text-xs px-3 py-1.5 rounded-full bg-black/20 hover:bg-black/40 border border-white/5 transition-colors flex items-center gap-1.5 max-w-full truncate"
                                  title={source.title}
                                >
                                  <span className="truncate">{source.title || new URL(source.uri).hostname}</span>
                                </a>
                              ))}
                            </div>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-4 sm:p-6 border-t border-white/10 bg-black/10 backdrop-blur-md">
          <form onSubmit={handleSubmit} className="relative flex items-center">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask anything..."
              className="w-full glass-input rounded-full py-4 pl-6 pr-14 text-base placeholder:text-white/40 transition-all"
              disabled={isLoading}
            />
            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              className="absolute right-2 w-10 h-10 rounded-full glass-button flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Send className="w-4 h-4 ml-0.5" />
            </button>
          </form>
          <div className="text-center mt-3 text-[10px] text-white/40 font-medium tracking-wide">
            AI can make mistakes. Consider verifying important information.
          </div>
        </div>
      </main>
    </div>
  );
}
