import React from 'react';
import { Activity, Users, Server, Zap } from 'lucide-react';
import { motion } from 'motion/react';
import { MinecraftServer } from '../types';

interface Props {
  servers: MinecraftServer[];
}

export default function StatsGrid({ servers }: Props) {
  const totalPlayers = servers.reduce((acc, s) => acc + (s.players?.current || 0), 0);
  const avgCpu = servers.length > 0 
    ? Math.round(servers.reduce((acc, s) => acc + (s.cpu || 0), 0) / servers.length) 
    : 0;
  
  const hasAlerts = servers.some(s => (s.alerts?.length || 0) > 0 || (s.cpu || 0) > 80);

  const stats = [
    { label: 'Total Servers', value: servers.length.toString(), icon: Server, color: 'text-blue-400' },
    { label: 'Active Players', value: totalPlayers.toString(), icon: Users, color: 'text-accent' },
    { label: 'Avg CPU Usage', value: `${avgCpu}%`, icon: Activity, color: 'text-purple-400' },
    { label: 'Network Status', value: hasAlerts ? 'Alert' : 'Optimal', icon: Zap, color: hasAlerts ? 'text-red-400' : 'text-yellow-400' },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((stat, i) => (
        <motion.div
          key={stat.label}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.1 }}
          className="bg-card border border-border rounded-xl p-5"
        >
          <div className="flex justify-between items-start">
            <div>
              <p className="text-text-secondary text-xs font-bold uppercase tracking-wider mb-1">{stat.label}</p>
              <h4 className="text-2xl font-bold font-mono">{stat.value}</h4>
            </div>
            <div className={`p-2 rounded-lg bg-white/5 ${stat.color}`}>
              <stat.icon className="w-5 h-5" />
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );
}

