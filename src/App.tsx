/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, FormEvent } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Scale, 
  Plus, 
  Minus, 
  Target, 
  Lightbulb, 
  ArrowRight, 
  Loader2, 
  CheckCircle2, 
  XCircle,
  Table as TableIcon,
  LayoutDashboard
} from "lucide-react";

interface AnalysisResult {
  pros: string[];
  cons: string[];
  swot: {
    strengths: string[];
    weaknesses: string[];
    opportunities: string[];
    threats: string[];
  };
  comparison: {
    headers: string[];
    rows: string[][];
  };
  conclusion: string;
}

export default function App() {
  const [decision, setDecision] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState("");

  const handleAnalyze = async (e: FormEvent) => {
    e.preventDefault();
    if (!decision.trim()) return;

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await fetch("/api/analyze-decision", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ decision }),
      });

      if (!response.ok) {
        throw new Error("Failed to get analysis. Please try again.");
      }

      const data = await response.json();
      setResult(data);
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setResult(null);
    setDecision("");
    setError("");
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-indigo-100">
      {/* Header */}
      <header className="border-b border-slate-200 bg-white/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={reset}>
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-200">
              <Scale size={20} strokeWidth={2.5} />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900">The Tie Breaker</h1>
          </div>
          {result && (
            <button 
              onClick={reset}
              className="text-sm font-medium text-slate-500 hover:text-indigo-600 transition-colors"
            >
              New Decision
            </button>
          )}
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-12 md:py-20">
        <AnimatePresence mode="wait">
          {!result ? (
            <motion.div
              key="input"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="max-w-2xl mx-auto text-center space-y-8"
            >
              <div className="space-y-4">
                <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight text-slate-900 leading-tight">
                  Stuck on a decision? <br/>
                  <span className="text-indigo-600">Let AI break the tie.</span>
                </h2>
                <p className="text-lg text-slate-600 max-w-lg mx-auto">
                  Describe your dilemma, and we'll analyze the pros, cons, SWOT, and more to give you clarity.
                </p>
              </div>

              <form onSubmit={handleAnalyze} className="relative group">
                <textarea
                  value={decision}
                  onChange={(e) => setDecision(e.target.value)}
                  placeholder="Should I move to a new city for a job? or Should we launch a new product line now?"
                  className="w-full bg-white border-2 border-slate-200 rounded-3xl p-8 text-xl focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50 outline-none transition-all min-h-[200px] shadow-sm group-hover:shadow-md resize-none"
                  disabled={loading}
                />
                <button
                  type="submit"
                  disabled={loading || !decision.trim()}
                  className="absolute bottom-6 right-6 bg-indigo-600 text-white px-8 py-3 rounded-2xl font-bold shadow-xl shadow-indigo-200 hover:bg-indigo-700 disabled:opacity-50 disabled:shadow-none transition-all flex items-center gap-2 active:scale-95"
                >
                  {loading ? (
                    <>
                      <Loader2 className="animate-spin" size={20} />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      Analyze
                      <ArrowRight size={20} />
                    </>
                  )}
                </button>
              </form>

              <div className="flex flex-wrap items-center justify-center gap-3">
                <span className="text-sm font-medium text-slate-400">Try an example:</span>
                {[
                  "Electric vs. Gas Car",
                  "Remote vs. Office Work",
                  "Subscription vs. Buy",
                  "Learn Python vs. JS"
                ].map((ex) => (
                  <button
                    key={ex}
                    onClick={() => setDecision(ex)}
                    className="text-sm px-4 py-2 bg-white border border-slate-200 rounded-full text-slate-600 hover:border-indigo-400 hover:text-indigo-600 transition-all font-medium"
                  >
                    {ex}
                  </button>
                ))}
              </div>

              {error && (
                <motion.div 
                  initial={{ opacity: 0 }} 
                  animate={{ opacity: 1 }}
                  className="p-4 bg-red-50 text-red-600 rounded-2xl flex items-center gap-2 justify-center"
                >
                  <XCircle size={18} />
                  <span className="font-medium">{error}</span>
                </motion.div>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="result"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-12"
            >
              {/* Decision Summary */}
              <div className="bg-indigo-600 rounded-[2rem] p-8 md:p-12 text-white shadow-2xl shadow-indigo-200 relative overflow-hidden">
                <div className="relative z-10 max-w-3xl">
                  <span className="inline-block px-4 py-1 bg-white/20 rounded-full text-xs font-bold tracking-widest uppercase mb-4">
                    The Verdict
                  </span>
                  <h2 className="text-3xl md:text-4xl font-bold mb-6">
                    "{decision}"
                  </h2>
                  <p className="text-xl md:text-2xl font-medium text-indigo-50 leading-relaxed italic">
                    {result.conclusion}
                  </p>
                </div>
                <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
                  <Scale size={200} />
                </div>
              </div>

              {/* Grid Content */}
              <div className="grid md:grid-cols-2 gap-8">
                {/* Pros & Cons */}
                <div className="space-y-6">
                  <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm">
                    <div className="flex items-center gap-2 mb-6 text-emerald-600">
                      <CheckCircle2 size={24} />
                      <h3 className="text-xl font-bold">Pros</h3>
                    </div>
                    <ul className="space-y-4">
                      {result.pros.map((pro, i) => (
                        <motion.li 
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: i * 0.1 }}
                          key={i} 
                          className="flex gap-3 text-slate-700"
                        >
                          <Plus className="shrink-0 text-emerald-400 mt-1" size={18} />
                          <span className="leading-snug">{pro}</span>
                        </motion.li>
                      ))}
                    </ul>
                  </div>

                  <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm">
                    <div className="flex items-center gap-2 mb-6 text-rose-600">
                      <XCircle size={24} />
                      <h3 className="text-xl font-bold">Cons</h3>
                    </div>
                    <ul className="space-y-4">
                      {result.cons.map((con, i) => (
                        <motion.li 
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: i * 0.1 }}
                          key={i} 
                          className="flex gap-3 text-slate-700"
                        >
                          <Minus className="shrink-0 text-rose-400 mt-1" size={18} />
                          <span className="leading-snug">{con}</span>
                        </motion.li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* SWOT Analysis */}
                <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
                  <div className="p-8 border-b border-slate-100 flex items-center gap-2">
                    <LayoutDashboard className="text-indigo-600" size={24} />
                    <h3 className="text-xl font-bold">SWOT Matrix</h3>
                  </div>
                  <div className="grid grid-cols-2 flex-grow">
                    <div className="p-6 border-r border-b border-slate-100 hover:bg-slate-50 transition-colors">
                      <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">Strengths</div>
                      <div className="space-y-2">
                        {result.swot.strengths.slice(0, 3).map((s, i) => (
                          <div key={i} className="text-sm text-slate-600 leading-tight">· {s}</div>
                        ))}
                      </div>
                    </div>
                    <div className="p-6 border-b border-slate-100 hover:bg-slate-50 transition-colors">
                      <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">Weaknesses</div>
                      <div className="space-y-2">
                        {result.swot.weaknesses.slice(0, 3).map((w, i) => (
                          <div key={i} className="text-sm text-slate-600 leading-tight">· {w}</div>
                        ))}
                      </div>
                    </div>
                    <div className="p-6 border-r border-slate-100 hover:bg-slate-50 transition-colors">
                      <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">Opportunities</div>
                      <div className="space-y-2">
                        {result.swot.opportunities.slice(0, 3).map((o, i) => (
                          <div key={i} className="text-sm text-slate-600 leading-tight">· {o}</div>
                        ))}
                      </div>
                    </div>
                    <div className="p-6 hover:bg-slate-50 transition-colors">
                      <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">Threats</div>
                      <div className="space-y-2">
                        {result.swot.threats.slice(0, 3).map((t, i) => (
                          <div key={i} className="text-sm text-slate-600 leading-tight">· {t}</div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Comparison Table */}
              <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="p-8 border-b border-slate-100 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <TableIcon className="text-indigo-600" size={24} />
                    <h3 className="text-xl font-bold">Comparison Analysis</h3>
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50/50">
                        {result.comparison.headers.map((header, i) => (
                          <th key={i} className="px-8 py-5 text-sm font-bold text-slate-500 uppercase tracking-wider border-b border-slate-100">
                            {header}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {result.comparison.rows.map((row, i) => (
                        <tr key={i} className="hover:bg-slate-50/50 transition-colors">
                          {row.map((cell, j) => (
                            <td key={j} className="px-8 py-5 text-slate-600 align-top">
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Action */}
              <div className="text-center py-12 border-t border-slate-200">
                <button 
                  onClick={reset}
                  className="bg-white border-2 border-slate-200 text-slate-900 px-10 py-4 rounded-2xl font-bold hover:border-indigo-600 hover:text-indigo-600 transition-all active:scale-95 shadow-sm"
                >
                  Start Another Comparison
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="py-12 mt-20 border-t border-slate-200 text-slate-400 text-sm italic text-center">
        Powered by Google Gemini · Perspective for better decisions.
      </footer>
    </div>
  );
}

