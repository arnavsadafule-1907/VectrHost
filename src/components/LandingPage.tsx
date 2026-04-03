import React from 'react';
import { motion } from 'motion/react';
import { Server, Shield, Zap, Cpu, ArrowRight, Check } from 'lucide-react';

const features = [
  { icon: Zap, title: 'Instant Setup', desc: 'Your server is ready in less than 60 seconds.' },
  { icon: Shield, title: 'DDoS Protection', desc: 'Enterprise-grade mitigation up to 12Tbps.' },
  { icon: Cpu, title: 'NVMe Storage', desc: 'Blazing fast read/write speeds for no lag.' },
  { icon: Server, title: 'Global Nodes', desc: 'Low latency servers in 12 locations worldwide.' },
];

const plans = [
  { name: 'Grass', price: '2.99', ram: '2GB', cpu: '1 Core', storage: '20GB' },
  { name: 'Stone', price: '6.99', ram: '4GB', cpu: '2 Cores', storage: '40GB', popular: true },
  { name: 'Diamond', price: '14.99', ram: '12GB', cpu: '4 Cores', storage: '100GB' },
  { name: 'Obsidian', price: '22.99', ram: '16GB', cpu: '6 Cores', storage: '200GB' },
];

export default function LandingPage({ onLogin }: { onLogin: () => void }) {
  return (
    <div className="bg-bg text-white min-h-screen font-sans">
      <nav className="h-20 border-b border-border/50 px-8 flex items-center justify-between max-w-7xl mx-auto">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-accent rounded-lg flex items-center justify-center shadow-[0_0_15px_rgba(0,163,255,0.4)]">
            <Zap className="text-bg w-5 h-5 fill-bg" />
          </div>
          <span className="font-bold text-xl tracking-tight">VECTRHOST</span>
        </div>
        <div className="hidden md:flex items-center gap-8 text-sm font-medium text-text-secondary">
          <a href="#" className="hover:text-white transition-colors">Features</a>
          <a href="#" className="hover:text-white transition-colors">Pricing</a>
          <a href="#" className="hover:text-white transition-colors">Locations</a>
          <a href="#" className="hover:text-white transition-colors">Support</a>
        </div>
        <button 
          onClick={onLogin}
          className="bg-accent text-bg px-6 py-2 rounded-lg font-bold text-sm hover:opacity-90 transition-opacity"
        >
          Client Area
        </button>
      </nav>

      <section className="pt-32 pb-20 px-8 max-w-7xl mx-auto text-center relative overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-accent/10 blur-[120px] rounded-full -z-10" />
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <span className="inline-block px-4 py-1 rounded-full border border-accent/30 bg-accent/5 text-accent text-[10px] font-bold uppercase tracking-widest mb-6">
            Next-Gen Minecraft Hosting
          </span>
          <h1 className="text-6xl md:text-8xl font-bold tracking-tighter mb-8 leading-[0.9]">
            UNLEASH YOUR <br />
            <span className="text-accent">ADVENTURE.</span>
          </h1>
          <p className="text-text-secondary text-lg md:text-xl max-w-2xl mx-auto mb-12">
            High-performance servers with Ryzen 9 processors, NVMe storage, and 
            our custom-built panel for the ultimate gaming experience.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button 
              onClick={onLogin}
              className="w-full sm:w-auto bg-accent text-bg px-8 py-4 rounded-xl font-bold text-lg hover:scale-105 transition-transform flex items-center justify-center gap-2"
            >
              Deploy Server <ArrowRight className="w-5 h-5" />
            </button>
            <button className="w-full sm:w-auto border border-border bg-white/5 px-8 py-4 rounded-xl font-bold text-lg hover:bg-white/10 transition-colors">
              View Pricing
            </button>
          </div>

        </motion.div>
      </section>

      <section className="py-20 px-8 max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {features.map((f, i) => (
          <motion.div
            key={f.title}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1 }}
            className="p-8 rounded-2xl bg-card border border-border hover:border-accent/30 transition-colors"
          >
            <f.icon className="w-10 h-10 text-accent mb-6" />
            <h3 className="text-xl font-bold mb-3">{f.title}</h3>
            <p className="text-text-secondary text-sm leading-relaxed">{f.desc}</p>
          </motion.div>
        ))}
      </section>

      <section className="py-20 px-8 max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold mb-4">Simple, Transparent Pricing</h2>
          <p className="text-text-secondary">Choose the perfect plan for your community.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {plans.map((p, i) => (
            <div 
              key={p.name}
              className={`p-8 rounded-3xl border ${p.popular ? 'border-accent bg-accent/5 relative' : 'border-border bg-card'}`}
            >
              {p.popular && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-accent text-bg px-4 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider">
                  Most Popular
                </span>
              )}
              <h3 className="text-2xl font-bold mb-2">{p.name}</h3>
              <div className="flex items-baseline gap-1 mb-8">
                <span className="text-4xl font-bold">${p.price}</span>
                <span className="text-text-secondary text-sm">/mo</span>
              </div>
              <ul className="space-y-4 mb-8">
                {[p.ram + ' RAM', p.cpu + ' CPU', p.storage + ' NVMe', 'Unlimited Slots', 'Daily Backups'].map((item) => (
                  <li key={item} className="flex items-center gap-3 text-sm text-text-secondary">
                    <Check className="w-4 h-4 text-accent" />
                    {item}
                  </li>
                ))}
              </ul>
              <button className={`w-full py-4 rounded-xl font-bold transition-all ${p.popular ? 'bg-accent text-bg hover:scale-105' : 'bg-white/5 hover:bg-white/10'}`}>
                Select Plan
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
