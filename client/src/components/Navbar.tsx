import React from 'react';
import { Activity, Shield, Cpu, Award } from 'lucide-react';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ activeTab, setActiveTab }) => {
  const navItems = [
    { id: 'home', label: 'Home', icon: Cpu },
    { id: 'scanner', label: 'Posture Scanner', icon: Activity },
    { id: 'video', label: 'Video Timeline', icon: Shield },
    { id: 'analytics', label: 'Compliance', icon: Award },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-black-900/80 backdrop-blur-2xl">
      <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="relative group">
            <div className="h-11 w-11 rounded-2xl bg-orange-500 flex items-center justify-center font-black text-black-900 text-xl shadow-orange-glow">
              EA
            </div>
            <div className="absolute -top-1 -right-1 h-2 w-2 rounded-full bg-orange-500 animate-pulse-orange" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-lg tracking-tight text-white">ErgoSense</span>
              <span className="bg-orange-500/10 text-orange-400 text-[10px] font-black px-2.5 py-0.5 rounded-full border border-orange-500/30 uppercase tracking-widest">Pro</span>
            </div>
            <p className="text-[10px] text-white/60 leading-tight">Biomechanical Risk Intelligence</p>
          </div>
        </div>

        <nav className="hidden md:flex items-center space-x-1 px-2 py-1 bg-white/5 rounded-2xl border border-white/10">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`px-4 py-2 rounded-xl text-[11px] font-extrabold transition-all flex items-center gap-2 ${
                  activeTab === item.id
                    ? 'bg-orange-500 text-black-900 shadow-md shadow-orange-glow font-bold'
                    : 'text-white/50 hover:text-white hover:bg-white/10'
                }`}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </button>
            );
          })}
        </nav>

      </div>
    </header>
  );
};
