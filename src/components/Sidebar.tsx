import React from 'react';
import { 
  LayoutDashboard, 
  Terminal, 
  Files, 
  Settings, 
  Database, 
  Shield, 
  CreditCard,
  LogOut,
  Server,
  Zap,
  Puzzle
} from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';

const navItems = [
  { icon: LayoutDashboard, label: 'Overview', id: 'overview' },
  { icon: Terminal, label: 'Console', id: 'console' },
  { icon: Files, label: 'File Manager', id: 'files' },
  { icon: Puzzle, label: 'Plugins', id: 'plugins' },
  { icon: Database, label: 'Databases', id: 'db' },
  { icon: Server, label: 'Backups', id: 'backups' },
  { icon: Shield, label: 'Security', id: 'security' },
  { icon: CreditCard, label: 'Billing', id: 'billing' },
  { icon: Database, label: 'Nodes', id: 'nodes' },
  { icon: Settings, label: 'Settings', id: 'settings' },
];

interface Props {
  onTabChange: (tab: string) => void;
  activeTab: string;
  onLogout: () => void;
}

export default function Sidebar({ onTabChange, activeTab, onLogout }: Props) {
  return (
    <div className="w-64 h-screen border-r border-border bg-card/50 flex flex-col sticky top-0">
      <div className="p-6 flex items-center gap-3">
        <div className="w-8 h-8 bg-accent rounded-lg flex items-center justify-center shadow-[0_0_15px_rgba(0,163,255,0.4)]">
          <Zap className="text-bg w-5 h-5 fill-bg" />
        </div>
        <span className="font-bold text-xl tracking-tight">VECTRHOST</span>
      </div>

      <nav className="flex-1 px-4 py-4 space-y-1">
        {navItems.map((item) => (
          <motion.button
            key={item.id}
            whileHover={{ x: 4 }}
            onClick={() => onTabChange(item.id)}
            className={cn(
              "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all group",
              activeTab === item.id 
                ? "bg-accent/10 text-accent" 
                : "text-text-secondary hover:text-white hover:bg-white/5"
            )}
          >
            <item.icon className={cn(
              "w-5 h-5 transition-colors",
              activeTab === item.id ? "text-accent" : "group-hover:text-accent"
            )} />
            <span className="font-medium text-sm">{item.label}</span>
            {activeTab === item.id && (
              <motion.div 
                layoutId="activeTab"
                className="ml-auto w-1 h-4 bg-accent rounded-full"
              />
            )}
          </motion.button>
        ))}
      </nav>

      <div className="p-4 border-t border-border">
        <div className="mb-6 p-4 rounded-xl bg-accent/5 border border-accent/20">
          <div className="flex items-center gap-2 mb-2">
            <Shield className="w-4 h-4 text-accent" />
            <span className="text-xs font-bold uppercase tracking-wider text-accent">Ultimate Plan</span>
          </div>
          <p className="text-[10px] text-text-secondary uppercase mb-3">Unlimited Servers • Max Resources</p>
          <div className="w-full bg-white/5 h-1 rounded-full overflow-hidden">
            <div className="h-full bg-accent w-full shadow-[0_0_8px_rgba(0,163,255,0.5)]" />
          </div>
        </div>
        <button 
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-red-400 hover:bg-red-400/10 transition-colors group"
        >
          <LogOut className="w-5 h-5 group-hover:rotate-12 transition-transform" />
          <span className="font-medium text-sm">Logout</span>
        </button>
      </div>
    </div>
  );
}


