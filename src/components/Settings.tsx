import React, { useState } from 'react';
import { Shield, Key, Globe, Database, Save, AlertCircle } from 'lucide-react';
import { motion } from 'motion/react';
import { toast } from 'sonner';

export default function Settings() {
  const [apiKey, setApiKey] = useState('');
  const [panelUrl, setPanelUrl] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    setIsSaving(true);
    // In a real hosting, this would save to your backend or local storage
    await new Promise(resolve => setTimeout(resolve, 1000));
    setIsSaving(false);
    toast.success('Hosting API configuration saved successfully!');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="flex items-center gap-4 mb-8">
        <div className="w-12 h-12 bg-accent/10 rounded-2xl flex items-center justify-center">
          <Shield className="text-accent w-6 h-6" />
        </div>
        <div>
          <h1 className="text-3xl font-bold">Hosting Infrastructure</h1>
          <p className="text-text-secondary">Connect your real server nodes and management panels.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-card border border-border rounded-2xl p-6 space-y-6">
          <div className="flex items-center gap-3">
            <Key className="text-accent w-5 h-5" />
            <h2 className="text-lg font-bold">Pterodactyl API</h2>
          </div>
          
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-text-secondary">Panel URL</label>
              <input 
                type="text" 
                value={panelUrl}
                onChange={(e) => setPanelUrl(e.target.value)}
                placeholder="https://panel.yourhosting.com"
                className="w-full bg-white/5 border border-border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-accent/50 transition-colors"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-text-secondary">Application API Key</label>
              <input 
                type="password" 
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="ptla_xxxxxxxxxxxxxxxxxxxx"
                className="w-full bg-white/5 border border-border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-accent/50 transition-colors"
              />
            </div>
          </div>

          <div className="p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-xl flex gap-3">
            <AlertCircle className="text-yellow-500 w-5 h-5 shrink-0" />
            <p className="text-xs text-yellow-500 leading-relaxed">
              Connecting to a Pterodactyl panel allows you to provision real servers on your own hardware.
            </p>
          </div>
        </div>

        <div className="bg-card border border-border rounded-2xl p-6 space-y-6">
          <div className="flex items-center gap-3">
            <Globe className="text-accent w-5 h-5" />
            <h2 className="text-lg font-bold">Node Status</h2>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-white/5 rounded-xl border border-border">
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                <div>
                  <p className="text-sm font-bold">US-East-1 (Master)</p>
                  <p className="text-[10px] text-text-secondary">192.168.1.100</p>
                </div>
              </div>
              <span className="text-[10px] font-bold text-green-500 uppercase">Online</span>
            </div>
            <div className="flex items-center justify-between p-4 bg-white/5 rounded-xl border border-border">
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                <div>
                  <p className="text-sm font-bold">EU-West-1 (Slave)</p>
                  <p className="text-[10px] text-text-secondary">192.168.1.101</p>
                </div>
              </div>
              <span className="text-[10px] font-bold text-green-500 uppercase">Online</span>
            </div>
            <div className="flex items-center justify-between p-4 bg-white/5 rounded-xl border border-border">
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                <div>
                  <p className="text-sm font-bold">IN-South-1 (Slave)</p>
                  <p className="text-[10px] text-text-secondary">192.168.1.102</p>
                </div>
              </div>
              <span className="text-[10px] font-bold text-green-500 uppercase">Online</span>
            </div>
          </div>

          <button className="w-full py-2.5 rounded-xl border border-border hover:bg-white/5 transition-colors text-sm font-bold">
            Add New Node
          </button>
        </div>
      </div>

      <div className="flex justify-end">
        <button 
          onClick={handleSave}
          disabled={isSaving}
          className="px-8 py-3 bg-accent text-bg rounded-xl font-bold hover:opacity-90 transition-opacity flex items-center gap-2"
        >
          {isSaving ? <div className="w-4 h-4 border-2 border-bg border-t-transparent rounded-full animate-spin" /> : <Save className="w-4 h-4" />}
          Save Configuration
        </button>
      </div>
    </div>
  );
}
