import React from 'react';
import { History, Terminal, Server, Shield, CreditCard } from 'lucide-react';
import { motion } from 'motion/react';

const ACTIVITIES = [
  { id: 1, type: 'server', icon: Server, message: 'Server "Survival World" started successfully.', time: '2m ago', color: 'text-accent' },
  { id: 2, type: 'console', icon: Terminal, message: 'Command "/save-all" executed on "Survival World".', time: '15m ago', color: 'text-blue-400' },
  { id: 3, type: 'security', icon: Shield, message: 'New login from New York, US.', time: '1h ago', color: 'text-purple-400' },
  { id: 4, type: 'billing', icon: CreditCard, message: 'Ultimate Plan subscription renewed.', time: '3h ago', color: 'text-yellow-400' },
  { id: 5, type: 'server', icon: Server, message: 'Server "Creative Build" stopped.', time: '5h ago', color: 'text-red-400' },
];

export default function ActivityLog() {
  return (
    <div className="bg-card border border-border rounded-xl p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="font-bold text-lg flex items-center gap-2">
          <History className="w-5 h-5 text-accent" />
          Global Activity
        </h3>
        <button className="text-[10px] font-bold uppercase tracking-wider text-text-secondary hover:text-white transition-colors">
          View All
        </button>
      </div>

      <div className="space-y-6">
        {ACTIVITIES.map((activity, i) => (
          <motion.div
            key={activity.id}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.1 }}
            className="flex items-start gap-4 group"
          >
            <div className={`p-2 rounded-lg bg-white/5 ${activity.color} group-hover:bg-white/10 transition-colors`}>
              <activity.icon className="w-4 h-4" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium leading-tight mb-1">{activity.message}</p>
              <p className="text-[10px] text-text-secondary uppercase tracking-wider">{activity.time}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
