import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import OptimizationReport from './components/OptimizationReport';
import { Activity, LayoutDashboard, BarChart3, Settings as SettingsIcon } from 'lucide-react';

export default function App() {
  return (
    <Router>
      <div className="min-h-screen bg-[#050505] text-zinc-100 font-sans selection:bg-emerald-500/30">
        {/* Sidebar / Nav */}
        <div className="fixed left-0 top-0 bottom-0 w-16 md:w-64 bg-zinc-950 border-r border-zinc-800 flex flex-col z-50">
          <div className="p-4 md:p-6 border-b border-zinc-800 flex items-center gap-3">
            <div className="w-8 h-8 bg-emerald-500 rounded flex items-center justify-center">
              <Activity className="text-black" size={20} />
            </div>
            <span className="hidden md:block font-black tracking-tighter text-xl">SMI PLATFORM</span>
          </div>
          
          <nav className="flex-1 p-2 md:p-4 space-y-2 mt-4">
            <NavLink to="/" icon={<LayoutDashboard size={20} />} label="Dashboard" />
            <NavLink to="/optimization" icon={<BarChart3 size={20} />} label="Optimization" active />
            <NavLink to="/settings" icon={<SettingsIcon size={20} />} label="Settings" />
          </nav>

          <div className="p-4 border-t border-zinc-800 hidden md:block">
            <div className="text-[10px] font-black text-zinc-600 uppercase tracking-widest mb-2">System Status</div>
            <div className="flex items-center gap-2 text-xs font-mono text-emerald-500">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
              V4.3 ONLINE
            </div>
          </div>
        </div>

        {/* Main Content */}
        <main className="pl-16 md:pl-64 min-h-screen">
          <div className="p-4 md:p-8">
            <Routes>
              <Route path="/" element={<OptimizationReport />} />
              <Route path="/optimization" element={<OptimizationReport />} />
              <Route path="/settings" element={<div className="p-8 text-center text-zinc-500 font-mono">SETTINGS MODULE PENDING</div>} />
            </Routes>
          </div>
        </main>
      </div>
    </Router>
  );
}

function NavLink({ to, icon, label, active = false }: any) {
  return (
    <Link 
      to={to} 
      className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-all ${active ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20' : 'text-zinc-500 hover:text-zinc-200 hover:bg-zinc-900'}`}
    >
      {icon}
      <span className="hidden md:block font-medium">{label}</span>
    </Link>
  );
}
