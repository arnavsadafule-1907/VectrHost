import React from 'react';
import { CreditCard, History, Package, ArrowUpRight, Check } from 'lucide-react';
import { motion } from 'motion/react';

export default function Billing() {
  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-card border border-border rounded-2xl p-8 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-accent/5 blur-[80px] rounded-full -mr-32 -mt-32" />
            
            <div className="flex justify-between items-start mb-8">
              <div>
                <h3 className="text-xl font-bold mb-2">Current Subscription</h3>
                <p className="text-text-secondary text-sm">You are currently on the <span className="text-accent font-bold">Pro Plan</span>.</p>
              </div>
              <button className="bg-white/5 border border-border px-4 py-2 rounded-lg text-sm font-bold hover:bg-white/10 transition-colors">
                Change Plan
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="space-y-1">
                <p className="text-[10px] uppercase font-bold text-text-secondary tracking-widest">Next Payment</p>
                <p className="text-xl font-bold">April 12, 2026</p>
              </div>
              <div className="space-y-1">
                <p className="text-[10px] uppercase font-bold text-text-secondary tracking-widest">Amount Due</p>
                <p className="text-xl font-bold">$19.99</p>
              </div>
              <div className="space-y-1">
                <p className="text-[10px] uppercase font-bold text-text-secondary tracking-widest">Payment Method</p>
                <div className="flex items-center gap-2">
                  <div className="w-8 h-5 bg-white/10 rounded flex items-center justify-center">
                    <CreditCard className="w-3 h-3" />
                  </div>
                  <p className="text-sm font-bold">•••• 4242</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-card border border-border rounded-2xl overflow-hidden">
            <div className="p-6 border-b border-border flex items-center justify-between">
              <h3 className="font-bold flex items-center gap-2">
                <History className="w-5 h-5 text-accent" />
                Billing History
              </h3>
              <button className="text-accent text-sm font-bold hover:underline">Download All</button>
            </div>
            <table className="w-full text-left text-sm">
              <thead className="bg-white/5 text-text-secondary text-[10px] font-bold uppercase tracking-widest">
                <tr>
                  <th className="px-6 py-3">Invoice</th>
                  <th className="px-6 py-3">Date</th>
                  <th className="px-6 py-3">Amount</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/50">
                {[
                  { id: '#INV-8821', date: 'Mar 12, 2026', amount: '$19.99', status: 'Paid' },
                  { id: '#INV-8712', date: 'Feb 12, 2026', amount: '$19.99', status: 'Paid' },
                  { id: '#INV-8601', date: 'Jan 12, 2026', amount: '$19.99', status: 'Paid' },
                ].map((inv) => (
                  <tr key={inv.id} className="hover:bg-white/5 transition-colors">
                    <td className="px-6 py-4 font-bold">{inv.id}</td>
                    <td className="px-6 py-4 text-text-secondary">{inv.date}</td>
                    <td className="px-6 py-4 font-mono">{inv.amount}</td>
                    <td className="px-6 py-4">
                      <span className="px-2 py-1 rounded-full bg-accent/10 text-accent text-[10px] font-bold uppercase">
                        {inv.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button className="text-text-secondary hover:text-white transition-colors">
                        <ArrowUpRight className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-card border border-border rounded-2xl p-6">
            <h3 className="font-bold mb-6 flex items-center gap-2">
              <Package className="w-5 h-5 text-accent" />
              Plan Features
            </h3>
            <ul className="space-y-4">
              {[
                '8GB Dedicated RAM',
                '4 vCores CPU',
                '80GB NVMe Storage',
                'Unlimited Slots',
                'Priority Support',
                'Daily Backups',
                'Advanced DDoS Protection'
              ].map((feature) => (
                <li key={feature} className="flex items-center gap-3 text-sm text-text-secondary">
                  <Check className="w-4 h-4 text-accent" />
                  {feature}
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-accent/10 border border-accent/20 rounded-2xl p-6">
            <h4 className="font-bold text-accent mb-2">Need more power?</h4>
            <p className="text-sm text-text-secondary mb-4">Upgrade to our Enterprise nodes for dedicated Ryzen 9 threads and 10Gbps networking.</p>
            <button className="w-full py-3 bg-accent text-bg rounded-xl font-bold text-sm hover:opacity-90 transition-opacity">
              Contact Sales
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
