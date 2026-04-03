import React, { useState, useMemo } from 'react';
import { X, Server, Cpu, HardDrive, Globe, Zap, Tag, AlertTriangle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { User } from 'firebase/auth';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { collection, addDoc, serverTimestamp, doc, setDoc } from 'firebase/firestore';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  user: User | null;
}

const VERSION_WARNINGS: Record<string, { message: string, severity: 'warn' | 'error', details: string }> = {
  'Vanilla 1.20.1': {
    message: 'Performance Warning',
    severity: 'warn',
    details: 'Vanilla is less optimized than Paper. Expect higher resource usage and potential lag with more than 5 players.'
  },
  'Forge 1.19.2': {
    message: 'High Resource Usage',
    severity: 'warn',
    details: 'Forge modpacks can be very RAM-intensive. 4GB is the absolute minimum; 8GB+ is recommended for a smooth experience.'
  },
  'Spigot 1.20.1': {
    message: 'Outdated Optimization',
    severity: 'warn',
    details: 'Spigot is outdated compared to Paper. We recommend switching to Paper for significantly better performance.'
  },
  'Bungeecord': {
    message: 'Setup Required',
    severity: 'warn',
    details: 'Bungeecord requires at least 2 sub-servers to be useful. Ensure you have them set up before deploying.'
  },
  'Paper 1.8.8': {
    message: 'Critical Security Risk',
    severity: 'error',
    details: 'This version is extremely old and contains known security vulnerabilities (Log4j, etc.). Use only in isolated environments.'
  },
};

export default function CreateServerModal({ isOpen, onClose, user }: Props) {
  const [name, setName] = useState('');
  const [version, setVersion] = useState('Paper 1.20.1');
  const [location, setLocation] = useState('New York');
  const [tagInput, setTagInput] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [ram, setRam] = useState(4);
  const [cpu, setCpu] = useState(2);
  const [storage, setStorage] = useState(40);
  const [isDeploying, setIsDeploying] = useState(false);

  const versionWarning = useMemo(() => VERSION_WARNINGS[version], [version]);

  const handleAddTag = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && tagInput.trim()) {
      e.preventDefault();
      if (!tags.includes(tagInput.trim())) {
        setTags([...tags, tagInput.trim()]);
      }
      setTagInput('');
    }
  };

  const removeTag = (tagToRemove: string) => {
    setTags(tags.filter(t => t !== tagToRemove));
  };

  const handleDeploy = async () => {
    if (!user || !name.trim()) return;
    
    setIsDeploying(true);
    try {
      const serverRef = doc(collection(db, 'servers'));
      const serverData = {
        id: serverRef.id,
        ownerUid: user.uid,
        name: name.trim(),
        status: 'starting',
        ip: `${name.toLowerCase().replace(/\s+/g, '-')}.voxelhost.com:25565`,
        version,
        ram: { used: 0, total: ram },
        cpu: 0,
        storage,
        players: { current: 0, max: ram * 5 }, // Simple slot calculation
        createdAt: serverTimestamp(),
        location,
        tags,
        uptime: '0m'
      };

      await setDoc(serverRef, serverData);
      
      // Add initial log
      await addDoc(collection(db, 'servers', serverRef.id, 'logs'), {
        serverId: serverRef.id,
        timestamp: serverTimestamp(),
        type: 'info',
        message: `Provisioning server ${name} with ${ram}GB RAM and ${cpu} vCores...`
      });

      onClose();
      setName('');
      setTags([]);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'servers');
    } finally {
      setIsDeploying(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-bg/80 backdrop-blur-sm"
          />
          
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative w-full max-w-2xl bg-card border border-border rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
          >
            <div className="p-6 border-b border-border flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-accent rounded-lg flex items-center justify-center">
                  <Server className="text-bg w-5 h-5" />
                </div>
                <h2 className="text-xl font-bold">Create New Server</h2>
              </div>
              <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-lg transition-colors">
                <X className="w-5 h-5 text-text-secondary" />
              </button>
            </div>

            <div className="p-8 space-y-8 overflow-y-auto">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-text-secondary">Server Name</label>
                  <input 
                    type="text" 
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="My Awesome Server"
                    className="w-full bg-white/5 border border-border rounded-xl px-4 py-3 focus:outline-none focus:border-accent/50 transition-colors"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-text-secondary">Version</label>
                  <select 
                    value={version}
                    onChange={(e) => setVersion(e.target.value)}
                    className="w-full bg-white/5 border border-border rounded-xl px-4 py-3 focus:outline-none focus:border-accent/50 transition-colors appearance-none"
                  >
                    <option>Paper 1.20.1</option>
                    <option>Spigot 1.20.1</option>
                    <option>Vanilla 1.20.1</option>
                    <option>Forge 1.19.2</option>
                  </select>
                  {versionWarning && (
                    <div className={cn(
                      "p-3 rounded-xl border flex flex-col gap-1",
                      versionWarning.severity === 'error' 
                        ? "bg-red-500/10 border-red-500/20 text-red-400" 
                        : "bg-yellow-500/10 border-yellow-500/20 text-yellow-500"
                    )}>
                      <div className="flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4 shrink-0" />
                        <span className="font-bold text-xs uppercase tracking-wider">{versionWarning.message}</span>
                      </div>
                      <p className="text-[10px] leading-relaxed opacity-80">{versionWarning.details}</p>
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-text-secondary">Tags</label>
                <div className="flex flex-wrap gap-2 mb-2">
                  {tags.map(tag => (
                    <span key={tag} className="px-2 py-1 bg-accent/10 text-accent rounded-md text-xs flex items-center gap-1">
                      {tag}
                      <X className="w-3 h-3 cursor-pointer hover:text-white" onClick={() => removeTag(tag)} />
                    </span>
                  ))}
                </div>
                <div className="relative">
                  <Tag className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-secondary" />
                  <input 
                    type="text" 
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={handleAddTag}
                    placeholder="Add tags (press Enter)..."
                    className="w-full bg-white/5 border border-border rounded-xl pl-10 pr-4 py-3 focus:outline-none focus:border-accent/50 transition-colors"
                  />
                </div>
              </div>

              <div className="space-y-4">
                <label className="text-xs font-bold uppercase tracking-wider text-text-secondary">Select Node Location</label>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                  {['New York', 'London', 'Singapore', 'Frankfurt', 'Mumbai'].map((loc) => (
                    <button 
                      key={loc} 
                      onClick={() => setLocation(loc)}
                      className={`p-4 rounded-xl border transition-all text-center group ${
                        location === loc ? 'border-accent bg-accent/5' : 'border-border bg-white/5 hover:border-accent/50'
                      }`}
                    >
                      <Globe className={`w-6 h-6 mx-auto mb-2 transition-colors ${
                        location === loc ? 'text-accent' : 'text-text-secondary group-hover:text-accent'
                      }`} />
                      <span className="text-sm font-medium">{loc}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <label className="text-xs font-bold uppercase tracking-wider text-text-secondary">Resource Allocation (Ultimate Plan)</label>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold uppercase text-text-secondary">RAM</span>
                      <span className="text-accent font-bold text-xs">{ram}GB</span>
                    </div>
                    <input 
                      type="range" 
                      min="2" 
                      max="32" 
                      step="2"
                      value={ram}
                      onChange={(e) => setRam(parseInt(e.target.value))}
                      className="w-full accent-accent bg-white/5 rounded-lg h-1 appearance-none cursor-pointer"
                    />
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold uppercase text-text-secondary">CPU Cores</span>
                      <span className="text-accent font-bold text-xs">{cpu} vCores</span>
                    </div>
                    <input 
                      type="range" 
                      min="1" 
                      max="8" 
                      step="1"
                      value={cpu}
                      onChange={(e) => setCpu(parseInt(e.target.value))}
                      className="w-full accent-accent bg-white/5 rounded-lg h-1 appearance-none cursor-pointer"
                    />
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold uppercase text-text-secondary">Storage</span>
                      <span className="text-accent font-bold text-xs">{storage}GB</span>
                    </div>
                    <input 
                      type="range" 
                      min="10" 
                      max="200" 
                      step="10"
                      value={storage}
                      onChange={(e) => setStorage(parseInt(e.target.value))}
                      className="w-full accent-accent bg-white/5 rounded-lg h-1 appearance-none cursor-pointer"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="p-6 bg-white/5 border-t border-border flex items-center justify-between shrink-0">
              <div className="flex items-baseline gap-1">
                <span className="text-2xl font-bold">$0.00</span>
                <span className="text-accent text-xs font-bold uppercase ml-2">Ultimate Plan</span>
              </div>
              <div className="flex gap-3">
                <button 
                  onClick={onClose} 
                  disabled={isDeploying}
                  className="px-6 py-2.5 rounded-xl font-bold text-sm border border-border hover:bg-white/5 transition-colors disabled:opacity-50"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleDeploy}
                  disabled={isDeploying || !name.trim()}
                  className="px-6 py-2.5 rounded-xl font-bold text-sm bg-accent text-bg hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center gap-2"
                >
                  {isDeploying && <div className="w-4 h-4 border-2 border-bg border-t-transparent rounded-full animate-spin" />}
                  {isDeploying ? 'Deploying...' : 'Deploy Now'}
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

