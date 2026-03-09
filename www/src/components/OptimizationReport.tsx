import React, { useState, useEffect } from 'react';
import { AlertCircle, CheckCircle2, Info, TrendingUp, TrendingDown, Clock, Settings, Activity } from 'lucide-react';
import axios from 'axios';

const API_BASE = '/api';

export default function OptimizationReport() {
  const [report, setReport] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchReport();
    const interval = setInterval(fetchReport, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchReport = async () => {
    try {
      const response = await axios.get(`${API_BASE}/analytics/optimization-report`);
      setReport(response.data);
      setError(null);
    } catch (err: any) {
      console.error('Failed to fetch optimization report:', err);
      setError('Failed to load optimization data');
    } finally {
      setLoading(false);
    }
  };

  if (loading && !report) return <div className="p-8 text-center text-zinc-400 animate-pulse font-mono">INITIALIZING V4.3 ENGINE...</div>;
  if (error && !report) return <div className="p-8 text-center text-red-500 font-mono">ERROR: {error}</div>;
  if (!report) return null;

  return (
    <div className="space-y-6 p-4 max-w-7xl mx-auto text-zinc-100">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-800 pb-6">
        <div>
          <h2 className="text-3xl font-black font-mono tracking-tighter flex items-center gap-3">
            <Activity className="text-emerald-500" />
            SMI V4.3 <span className="text-zinc-500 text-xl font-normal">ROBUSTNESS ENGINE</span>
          </h2>
          <p className="text-zinc-500 font-mono text-sm mt-1 uppercase tracking-widest">
            Expansion & Automation Active
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className={`px-3 py-1 rounded-full text-xs font-bold font-mono flex items-center gap-2 ${report.is_running ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 animate-pulse' : 'bg-zinc-800 text-zinc-400 border border-zinc-700'}`}>
            <div className={`w-2 h-2 rounded-full ${report.is_running ? 'bg-emerald-500' : 'bg-zinc-600'}`}></div>
            {report.is_running ? "OPTIMIZING..." : "ENGINE IDLE"}
          </div>
          <button 
            onClick={fetchReport}
            className="p-2 hover:bg-zinc-800 rounded-lg transition-colors text-zinc-400"
            title="Refresh Report"
          >
            <Clock size={18} />
          </button>
        </div>
      </div>

      {/* Global Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard 
          label="Last Optimization" 
          value={report.last_run ? new Date(report.last_run).toLocaleTimeString() : 'PENDING'} 
          subValue={report.last_run ? new Date(report.last_run).toLocaleDateString() : ''}
          icon={<Clock className="text-zinc-500" size={16} />}
        />
        <StatCard 
          label="Configs Tested" 
          value={report.configs_tested_per_symbol} 
          subValue="Per Symbol Grid"
          icon={<Settings className="text-zinc-500" size={16} />}
        />
        <StatCard 
          label="Robustness Rule" 
          value="3/3" 
          subValue={report.robustness_rule}
          icon={<CheckCircle2 className="text-emerald-500" size={16} />}
          highlight
        />
        <StatCard 
          label="Active Symbols" 
          value={report.symbols ? Object.keys(report.symbols).length : 0} 
          subValue={report.optimization_symbols ? report.optimization_symbols.join(', ') : ''}
          icon={<TrendingUp className="text-zinc-500" size={16} />}
        />
      </div>

      {/* Symbol Reports */}
      <div className="grid grid-cols-1 gap-6">
        {report.symbols && Object.entries(report.symbols).map(([symbol, data]: [string, any]) => (
          <div key={symbol} className="bg-zinc-900/50 border border-zinc-800 rounded-xl overflow-hidden">
            <div className="bg-zinc-900 p-4 border-b border-zinc-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <h3 className="text-xl font-bold font-mono tracking-tight">{symbol}</h3>
                {data.is_robust ? (
                  <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-500 text-[10px] font-black uppercase border border-emerald-500/20 tracking-tighter">
                    ROBUST CONFIG FOUND
                  </span>
                ) : (
                  <span className="px-2 py-0.5 rounded bg-zinc-800 text-zinc-500 text-[10px] font-bold uppercase border border-zinc-700 tracking-tighter">
                    NON-ROBUST
                  </span>
                )}
              </div>
              <div className="text-xs font-mono text-zinc-500 bg-black/40 px-3 py-1.5 rounded-lg border border-zinc-800/50">
                <span className="text-zinc-600 uppercase mr-2">Best Config:</span>
                <span className="text-emerald-400">{data.best_config_name}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-5 divide-x divide-zinc-800 border-b border-zinc-800 bg-black/20">
              <MetricBox label="Win Rate" value={`${data.win_rate}%`} color="text-emerald-400" />
              <MetricBox label="Profit Factor" value={data.profit_factor} color="text-emerald-400" />
              <MetricBox label="Total P/L" value={`$${data.total_pl}`} color="text-emerald-400" />
              <MetricBox label="Trades" value={data.total_trades} />
              <MetricBox label="Max Drawdown" value={`${data.max_drawdown}%`} color="text-red-400" />
            </div>

            <div className="p-5 space-y-4">
              {/* Failure Analysis */}
              <div>
                <h4 className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.2em] mb-3 flex items-center gap-2">
                  <AlertCircle size={12} />
                  Failure Analysis Log (Diagnostics)
                </h4>
                <div className="grid grid-cols-1 gap-2">
                  {data.failure_analysis_log && data.failure_analysis_log.length > 0 ? (
                    data.failure_analysis_log.slice(0, 5).map((fail: any, idx: number) => (
                      <div key={idx} className="group flex flex-col md:flex-row md:items-center justify-between gap-3 bg-black/40 p-3 rounded-lg border border-zinc-800/50 hover:border-zinc-700 transition-colors">
                        <div className="flex items-center gap-4 text-xs font-mono">
                          <span className={`font-black ${fail.dir === 'LONG' ? 'text-emerald-500' : 'text-red-500'}`}>{fail.dir}</span>
                          <span className="text-zinc-500">ENTRY <span className="text-zinc-300">${fail.entry}</span></span>
                          <span className="text-zinc-500">EXIT <span className="text-zinc-300">${fail.exit}</span></span>
                          <span className="text-red-400 font-bold">PNL ${fail.pnl}</span>
                        </div>
                        <div className="text-[10px] font-mono text-zinc-500 italic bg-zinc-800/50 px-2 py-1 rounded">
                          {fail.reason}
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-xs text-zinc-600 font-mono italic p-4 bg-black/20 rounded-lg border border-dashed border-zinc-800">
                      No failures detected in robust validation window.
                    </div>
                  )}
                </div>
              </div>

              {/* Window Results */}
              <div className="pt-2">
                <h4 className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.2em] mb-3 flex items-center gap-2">
                  <Info size={12} />
                  Rolling Window Robustness (60-Day Splits)
                </h4>
                <div className="flex flex-wrap gap-2">
                  {data.window_results && data.window_results.map((win: any, idx: number) => (
                    <div key={idx} className={`flex-1 min-w-[120px] p-2 rounded-lg border font-mono text-[10px] ${win.passed ? 'bg-emerald-500/5 border-emerald-500/20' : 'bg-red-500/5 border-red-500/20'}`}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-zinc-500">W{win.window}</span>
                        <span className={win.passed ? 'text-emerald-500' : 'text-red-500'}>{win.passed ? 'PASSED' : 'FAILED'}</span>
                      </div>
                      {win.metrics && (
                        <div className="flex justify-between text-zinc-400">
                          <span>{win.metrics.wr}% WR</span>
                          <span>{win.metrics.pf} PF</span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function StatCard({ label, value, subValue, icon, highlight = false }: any) {
  return (
    <div className={`p-4 rounded-xl border ${highlight ? 'bg-emerald-500/5 border-emerald-500/20' : 'bg-zinc-900/50 border-zinc-800'}`}>
      <div className="flex items-center justify-between mb-2">
        <span className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">{label}</span>
        {icon}
      </div>
      <div className="text-xl font-mono font-bold tracking-tighter">{value}</div>
      <div className="text-[10px] font-mono text-zinc-500 mt-1 truncate">{subValue}</div>
    </div>
  );
}

function MetricBox({ label, value, color = "text-zinc-100" }: any) {
  return (
    <div className="p-4 text-center">
      <div className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-1">{label}</div>
      <div className={`text-lg font-mono font-bold ${color}`}>{value}</div>
    </div>
  );
}
