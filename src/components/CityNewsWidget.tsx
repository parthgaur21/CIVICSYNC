import React, { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Globe, 
  RefreshCw, 
  ExternalLink, 
  Clock, 
  Search, 
  Newspaper, 
  AlertTriangle, 
  Check, 
  Sparkles,
  Layers,
  Flame,
  Activity
} from "lucide-react";

interface NewsArticle {
  title: string;
  description: string;
  url: string;
  image: string;
  publishedAt: string;
  source: {
    name: string;
    url?: string;
  };
}

export default function CityNewsWidget() {
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState<string>("Civic & Roads");
  const [searchQuery, setSearchQuery] = useState("");
  const [lastRefreshed, setLastRefreshed] = useState<Date>(new Date());
  const [secondsUntilRefresh, setSecondsUntilRefresh] = useState(3600); // 1 hour
  const [isFallback, setIsFallback] = useState(false);

  // Category search mapping
  const categories = [
    { name: "Civic & Roads", query: "civic municipal infrastructure India" },
    { name: "Public Safety", query: "public safety fire ward police India" },
    { name: "Sanitation", query: "garbage sanitation clean India" },
    { name: "Development", query: "smart city transit construction India" }
  ];

  const fetchNews = useCallback(async (customQuery?: string) => {
    setLoading(true);
    setError(null);
    try {
      const q = customQuery || categories.find(c => c.name === activeCategory)?.query || "civic India";
      const response = await fetch(`/api/city-news?q=${encodeURIComponent(q)}`);
      if (!response.ok) {
        throw new Error("Failed to load city news feeds.");
      }
      const data = await response.json();
      setIsFallback(!!data.isFallback);
      if (data.articles) {
        setArticles(data.articles);
      } else {
        setArticles([]);
      }
      setLastRefreshed(new Date());
      setSecondsUntilRefresh(3600); // Reset timer to 1 hour
    } catch (err: any) {
      console.error("Error loading news widget:", err);
      setError(err.message || "Unable to contact news server.");
    } finally {
      setLoading(false);
    }
  }, [activeCategory]);

  // Initial fetch and hourly reload trigger
  useEffect(() => {
    fetchNews();
  }, [activeCategory, fetchNews]);

  // Hourly countdown timer & auto-refresher
  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsUntilRefresh((prev) => {
        if (prev <= 1) {
          // Trigger refresh
          fetchNews();
          return 3600;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [fetchNews]);

  // Format countdown text
  const formatTimeRemaining = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  // Humanize time difference helper
  const formatPublishedTime = (isoString: string) => {
    try {
      const date = new Date(isoString);
      const diffMs = Date.now() - date.getTime();
      const diffMins = Math.floor(diffMs / (1000 * 60));
      const diffHours = Math.floor(diffMs / (1000 * 60 * 60));

      if (diffMins < 60) {
        return diffMins <= 1 ? "Just now" : `${diffMins} mins ago`;
      } else if (diffHours < 24) {
        return diffHours === 1 ? "1 hour ago" : `${diffHours} hours ago`;
      } else {
        return date.toLocaleDateString("en-IN", {
          day: "numeric",
          month: "short",
          year: "numeric"
        });
      }
    } catch (e) {
      return "Recently";
    }
  };

  const handleManualSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      fetchNews(searchQuery.trim() + " India");
    }
  };

  return (
    <div id="city-news-widget-container" className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-neutral-800 rounded-[2rem] p-6 sm:p-8 shadow-xl relative overflow-hidden transition-all duration-300">
      
      {/* Absolute Decorative Graphic */}
      <div className="absolute top-0 right-0 w-80 h-80 rounded-full bg-gradient-to-br from-indigo-500/5 to-purple-500/5 dark:from-indigo-500/10 dark:to-purple-500/10 blur-3xl pointer-events-none" />

      {/* Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 dark:border-neutral-800 pb-5 mb-6 relative z-10">
        <div className="text-left space-y-1">
          <div className="inline-flex items-center gap-1.5 bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-500/20 px-3 py-1 rounded-full text-indigo-700 dark:text-indigo-400 text-[10px] font-mono uppercase tracking-wider font-bold">
            <Globe className="w-3.5 h-3.5 animate-spin-slow text-indigo-500" />
            Civic Broadcast Intelligence
          </div>
          <h2 className="font-display text-2xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2 flex-wrap">
            City News Hub
            {isFallback ? (
              <span className="text-[10px] bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 px-2 py-0.5 rounded-md font-mono font-medium">Curated Regional Feed</span>
            ) : (
              <span className="text-[10px] bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20 px-2 py-0.5 rounded-md font-mono font-medium">Live Feed Connected</span>
            )}
          </h2>
          <p className="text-xs text-slate-500 dark:text-neutral-400">
            Real-time infrastructure updates, council orders, & localized public safety dispatches.
          </p>
        </div>

        {/* Sync Controls / Auto-Refresh Indicator */}
        <div className="flex items-center flex-wrap gap-3">
          <div className="flex flex-col items-end text-right">
            <span className="text-[10px] text-slate-400 font-mono uppercase tracking-wider">
              Auto-Refresh Hour countdown
            </span>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-xs font-bold text-slate-700 dark:text-neutral-300 font-mono">
                {formatTimeRemaining(secondsUntilRefresh)}
              </span>
            </div>
          </div>

          <button
            onClick={() => fetchNews()}
            disabled={loading}
            className="p-2.5 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-750 text-slate-600 dark:text-neutral-300 rounded-xl border border-slate-200/50 dark:border-neutral-800 transition shadow-sm hover:shadow active:scale-95 disabled:opacity-50 cursor-pointer"
            title="Refresh News Now"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      {/* Category Tabs & Filter Row */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 relative z-10">
        <div className="flex overflow-x-auto gap-1.5 pb-2 md:pb-0 scrollbar-none scroll-smooth">
          {categories.map((cat) => {
            const isSelected = activeCategory === cat.name;
            return (
              <button
                key={cat.name}
                onClick={() => {
                  setActiveCategory(cat.name);
                  setSearchQuery("");
                }}
                className={`px-4 py-2 text-xs font-bold rounded-xl transition duration-200 whitespace-nowrap cursor-pointer border ${
                  isSelected
                    ? "bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-500/10"
                    : "bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-neutral-400 border-slate-200/30 dark:border-neutral-800"
                }`}
              >
                {cat.name}
              </button>
            );
          })}
        </div>

        {/* Real-time custom keyword query search */}
        <form onSubmit={handleManualSearch} className="flex items-center w-full md:w-64 relative">
          <input
            type="text"
            placeholder="Search custom news topic..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full px-4 py-2 pr-10 text-xs rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200/60 dark:border-neutral-800 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition text-slate-800 dark:text-neutral-200"
          />
          <button
            type="submit"
            className="absolute right-2 p-1 text-slate-400 hover:text-indigo-500 transition cursor-pointer"
          >
            <Search className="w-3.5 h-3.5" />
          </button>
        </form>
      </div>

      {/* Main Articles Bento Display */}
      <div className="relative z-10">
        <AnimatePresence mode="wait">
          {loading ? (
            <motion.div
              key="loading-skeleton"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {[1, 2, 3].map((idx) => (
                <div key={idx} className="p-4 bg-slate-50/50 dark:bg-slate-800/30 border border-slate-100/50 dark:border-neutral-800/50 rounded-2xl space-y-4 animate-pulse">
                  <div className="aspect-video w-full rounded-xl bg-slate-200 dark:bg-neutral-800" />
                  <div className="space-y-2">
                    <div className="h-3 w-1/4 bg-slate-200 dark:bg-neutral-800 rounded" />
                    <div className="h-4 w-5/6 bg-slate-200 dark:bg-neutral-800 rounded" />
                    <div className="h-3 w-full bg-slate-200 dark:bg-neutral-800 rounded" />
                  </div>
                </div>
              ))}
            </motion.div>
          ) : error ? (
            <motion.div
              key="error-boundary"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="py-12 px-4 text-center rounded-2xl border border-rose-500/10 bg-rose-500/5 text-rose-800 dark:text-rose-400 max-w-md mx-auto space-y-3"
            >
              <AlertTriangle className="w-8 h-8 text-rose-500 mx-auto" />
              <p className="text-xs font-bold">{error}</p>
              <button
                onClick={() => fetchNews()}
                className="px-4 py-1.5 bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold rounded-lg shadow cursor-pointer transition"
              >
                Retry Request
              </button>
            </motion.div>
          ) : articles.length === 0 ? (
            <motion.div
              key="empty-state"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="py-16 text-center border border-dashed border-slate-200 dark:border-neutral-800 rounded-2xl"
            >
              <Newspaper className="w-10 h-10 text-slate-300 dark:text-neutral-700 mx-auto mb-3" />
              <h4 className="text-sm font-bold text-slate-700 dark:text-neutral-300">No Articles Indexed</h4>
              <p className="text-xs text-slate-400 mt-1 max-w-xs mx-auto">No current GNews articles match the query: "{searchQuery || activeCategory}"</p>
            </motion.div>
          ) : (
            <motion.div
              key="news-bento"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {articles.slice(0, 6).map((article, idx) => (
                <motion.article
                  key={`${article.url}-${idx}`}
                  whileHover={{ y: -4 }}
                  className="bg-slate-50/50 dark:bg-slate-900/40 hover:bg-slate-100/40 dark:hover:bg-slate-800/40 border border-slate-100/80 dark:border-neutral-800 rounded-2xl overflow-hidden flex flex-col justify-between shadow-sm transition-all duration-300"
                >
                  <div className="p-4 space-y-3 flex-1">
                    
                    {/* Cover Photo */}
                    <div className="relative aspect-[16/10] w-full bg-slate-200 dark:bg-neutral-800 rounded-xl overflow-hidden shadow-inner shrink-0">
                      {article.image ? (
                        <img
                          src={article.image}
                          alt={article.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                          onError={(e) => {
                            // Fallback image if source is blocked or broken
                            e.currentTarget.src = "https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&q=80&w=600";
                          }}
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gradient-to-tr from-indigo-500/10 to-purple-500/10">
                          <Newspaper className="w-8 h-8 text-indigo-400/50" />
                        </div>
                      )}
                      
                      {/* Floating Source tag */}
                      <span className="absolute bottom-2.5 left-2.5 px-2 py-0.5 rounded-md bg-black/70 text-white font-mono text-[9px] uppercase tracking-wider font-semibold">
                        {article.source.name}
                      </span>
                    </div>

                    {/* Metadata line */}
                    <div className="flex items-center gap-1.5 text-[10px] text-slate-400 dark:text-neutral-500 font-mono">
                      <Clock className="w-3 h-3 text-slate-400" />
                      <span>{formatPublishedTime(article.publishedAt)}</span>
                    </div>

                    {/* Headline */}
                    <h3 className="text-sm font-extrabold text-slate-900 dark:text-white leading-snug line-clamp-2 hover:text-indigo-600 dark:hover:text-indigo-400 transition">
                      {article.title}
                    </h3>

                    {/* Short excerpt description */}
                    {article.description && (
                      <p className="text-xs text-slate-500 dark:text-neutral-400 line-clamp-2 leading-relaxed font-normal">
                        {article.description}
                      </p>
                    )}
                  </div>

                  {/* Action Link Anchor */}
                  <div className="p-4 pt-0 border-t border-slate-100/50 dark:border-neutral-800/50 mt-3 shrink-0 flex items-center justify-between">
                    <span className="text-[10px] text-slate-400 dark:text-neutral-500 font-mono">
                      Feed Priority: High
                    </span>

                    <a
                      href={article.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3.5 py-1.5 bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-900/30 dark:hover:bg-indigo-900/50 text-indigo-700 dark:text-indigo-400 rounded-lg text-xs font-bold transition flex items-center gap-1 cursor-pointer"
                    >
                      <span>Open Article</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </motion.article>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

    </div>
  );
}
