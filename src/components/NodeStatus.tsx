import React from 'react';
import { Globe, CheckCircle2, AlertCircle } from 'lucide-react';
import { motion } from 'motion/react';

const NODES = [
  { name: 'New York (US-EAST)', status: 'online', latency: '12ms', load: 42 },
  { name: 'London (EU-WEST)', status: 'online', latency: '24ms', load: 38 },
  { name: 'Singapore (AS-SOUTH)', status: 'online', latency: '45ms', load: 56 },
  { name: 'Mumbai (IN-SOUTH)', status: 'online', latency: '18ms', load: 22 },
  { name: 'Frankfurt (EU-CENTRAL)', status: 'maintenance', latency: 'N/A', load: 0 },
];

export default function NodeStatus() {
  return (
    <div className="bg-card border border-border rounded-xl p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="font-bold text-lg flex items-center gap-2">
          <Globe className="w-5 h-5 text-accent" />
          Node Status
        </h3>
        <span className="text-[10px] font-bold uppercase tracking-wider text-accent bg-accent/10 px-2 py-1 rounded">
          All Systems Operational
        </span>
      </div>

      <div className="space-y-4">
        {NODES.map((node, i) => (
          <motion.div
            key={node.name}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.1 }}
            className="flex items-center justify-between p-3 rounded-lg bg-white/5 border border-border/50 hover:border-accent/30 transition-colors group"
          >
            <div className="flex items-center gap-3">
              <div className={`w-2 h-2 rounded-full ${node.status === 'online' ? 'bg-accent shadow-[0_0_8px_rgba(0,163,255,0.5)]' : 'bg-yellow-500 shadow-[0_0_8px_rgba(234,179,8,0.5)]'}`} />
              <div>
                <p className="text-sm font-bold">{node.name}</p>
                <p className="text-[10px] text-text-secondary uppercase tracking-wider">
                  Latency: {node.latency} • Load: {node.load}%
                </p>
              </div>
            </div>
            {node.status === 'online' ? (
              <CheckCircle2 className="w-4 h-4 text-accent opacity-50 group-hover:opacity-100 transition-opacity" />
            ) : (
              <AlertCircle className="w-4 h-4 text-yellow-500 opacity-50 group-hover:opacity-100 transition-opacity" />
            )}
          </motion.div>
        ))}
      </div>
    </div>
  );
}
