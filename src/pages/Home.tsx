import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';

export default function Home() {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      navigate(`/chat?q=${encodeURIComponent(query.trim())}`);
    } else {
      navigate('/chat');
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Navbar */}
      <nav className="glass-panel border-x-0 border-t-0 rounded-none px-6 py-4 sticky top-0 z-50 bg-black/10">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate('/')}>
            <div className="w-8 h-8 rounded-full glass-panel flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-blue-400" />
            </div>
            <span className="font-medium tracking-wide">Glass Agent</span>
          </div>
          
          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-white/70">
            <a href="#" className="hover:text-white transition-colors">Features</a>
            <a href="#" className="hover:text-white transition-colors">Use Cases</a>
            <a href="#" className="hover:text-white transition-colors">Pricing</a>
            <a href="#" className="hover:text-white transition-colors">About</a>
          </div>

          <div className="hidden md:flex items-center gap-4">
            <button className="text-sm font-medium text-white/70 hover:text-white transition-colors">Log in</button>
            <button className="text-sm font-medium glass-button px-4 py-2 rounded-full">Sign up</button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="flex-1 flex flex-col items-center justify-center p-6 text-center">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="max-w-3xl w-full space-y-8"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full glass-panel text-xs font-medium text-blue-300 mb-4">
            <Sparkles className="w-3 h-3" />
            <span>Introducing Agentic Search 2.0</span>
          </div>
          
          <h1 className="text-5xl md:text-7xl font-semibold tracking-tight leading-tight">
            Find answers, <br className="hidden md:block" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">
              not just links.
            </span>
          </h1>
          
          <p className="text-lg text-white/60 max-w-xl mx-auto">
            Experience the next generation of search. Ask any question, and our AI will scour the web to synthesize a comprehensive, sourced answer.
          </p>

          <form onSubmit={handleSearch} className="relative max-w-2xl mx-auto mt-8 group">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-full blur-xl group-hover:blur-2xl transition-all opacity-50"></div>
            <div className="relative flex items-center">
              <div className="absolute left-3 flex items-center gap-1.5 bg-gradient-to-r from-blue-500 to-purple-500 px-3 py-1.5 rounded-full shadow-lg pointer-events-none z-10">
                <Sparkles className="w-4 h-4 text-white" />
                <span className="text-sm font-bold text-white tracking-wide">AI</span>
              </div>
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Ask anything..."
                className="w-full glass-panel rounded-full py-5 pl-24 pr-32 text-lg placeholder:text-white/40 transition-all focus:bg-white/10 focus:border-white/30 outline-none"
              />
              <button
                type="submit"
                className="absolute right-2 glass-button px-6 py-3 rounded-full font-medium hover:bg-white/20 transition-colors"
              >
                Search
              </button>
            </div>
          </form>
          
          <div className="flex flex-wrap justify-center gap-3 mt-8 text-sm text-white/50">
            <span className="px-3 py-1.5 rounded-full glass-panel cursor-pointer hover:bg-white/10 transition-colors" onClick={() => navigate('/chat?q=What are the latest advancements in quantum computing?')}>Quantum computing</span>
            <span className="px-3 py-1.5 rounded-full glass-panel cursor-pointer hover:bg-white/10 transition-colors" onClick={() => navigate('/chat?q=How to make a perfect sourdough starter')}>Sourdough starter</span>
            <span className="px-3 py-1.5 rounded-full glass-panel cursor-pointer hover:bg-white/10 transition-colors" onClick={() => navigate('/chat?q=Explain string theory to a 5 year old')}>String theory</span>
          </div>
        </motion.div>
      </main>

      {/* Footer */}
      <footer className="w-full border-t border-white/10 mt-auto py-8 glass-panel border-x-0 border-b-0 rounded-none bg-black/10">
        <div className="max-w-6xl mx-auto px-6 flex flex-col items-center justify-center gap-4 text-sm text-white/50">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-blue-400" />
            <span className="font-medium text-white/70">Glass Agent AI</span>
            <span>&copy; {new Date().getFullYear()}</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
