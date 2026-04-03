import React, { useState, useMemo, useEffect } from 'react';
import { Search, Download, Check, Puzzle, Info, ExternalLink, Star } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { toast } from 'sonner';

const MOCK_PLUGINS = [
  { id: '1', name: 'EssentialsX', version: '2.20.1', downloads: '5.2M', rating: 4.9, description: 'The essential suite for Minecraft servers, providing over 100 commands.', category: 'General' },
  { id: '2', name: 'WorldEdit', version: '7.2.15', downloads: '8.1M', rating: 5.0, description: 'In-game map editor with powerful mathematical expressions.', category: 'Tools' },
  { id: '3', name: 'LuckPerms', version: '5.4.102', downloads: '3.4M', rating: 4.9, description: 'An advanced permissions plugin with a web-based editor.', category: 'Permissions' },
  { id: '4', name: 'Vault', version: '1.7.3', downloads: '12M', rating: 4.8, description: 'Economy API for other plugins to hook into.', category: 'API' },
  { id: '5', name: 'Multiverse-Core', version: '4.3.1', downloads: '2.1M', rating: 4.7, description: 'The original multi-world management plugin.', category: 'World' },
  { id: '6', name: 'GeyserMC', version: '2.2.0', downloads: '1.5M', rating: 4.9, description: 'Allows Bedrock Edition players to join Java Edition servers.', category: 'Connectivity' },
];

interface Props {
  serverId: string;
}

export default function PluginManager({ serverId }: Props) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [sortBy, setSortBy] = useState('Popularity');
  const [installing, setInstalling] = useState<string | null>(null);
  const [installed, setInstalled] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setIsLoading(true);
    // Simulate loading plugins for the specific server
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 800);
    return () => clearTimeout(timer);
  }, [serverId]);

  const categories = ['All', ...Array.from(new Set(MOCK_PLUGINS.map(p => p.category)))];

  const filteredPlugins = useMemo(() => {
    let filtered = MOCK_PLUGINS.filter(p => 
      (p.name.toLowerCase().includes(search.toLowerCase()) || 
       p.category.toLowerCase().includes(search.toLowerCase())) &&
      (category === 'All' || p.category === category)
    );

    if (sortBy === 'Popularity') {
      filtered.sort((a, b) => {
        const aVal = parseFloat(a.downloads.replace('M', ''));
        const bVal = parseFloat(b.downloads.replace('M', ''));
        return bVal - aVal;
      });
    } else if (sortBy === 'Rating') {
      filtered.sort((a, b) => b.rating - a.rating);
    }

    return filtered;
  }, [search, category, sortBy]);

  const handleInstall = (pluginId: string, name: string) => {
    setInstalling(pluginId);
    setTimeout(() => {
      setInstalling(null);
      setInstalled([...installed, pluginId]);
      toast.success(`${name} has been installed successfully!`);
    }, 2000);
  };

  if (isLoading) {
    return (
      <div className="bg-card border border-border rounded-xl p-12 flex flex-col items-center justify-center gap-4">
        <div className="w-8 h-8 border-4 border-accent border-t-transparent rounded-full animate-spin" />
        <p className="text-text-secondary text-sm">Loading plugins for server...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-col md:flex-row gap-4 flex-1">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-secondary" />
            <input 
              type="text" 
              placeholder="Search plugins..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-card border border-border rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:border-accent/50 transition-colors"
            />
          </div>
          <div className="flex gap-2">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="bg-card border border-border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-accent/50 transition-colors"
            >
              {categories.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-card border border-border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-accent/50 transition-colors"
            >
              <option value="Popularity">Most Popular</option>
              <option value="Rating">Highest Rated</option>
            </select>
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs text-text-secondary bg-white/5 px-3 py-1.5 rounded-lg border border-border">
          <Info className="w-3.5 h-3.5 text-accent" />
          <span>Plugins are installed to the /plugins directory automatically.</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredPlugins.map((plugin) => (
          <motion.div 
            key={plugin.id}
            layout
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-card border border-border rounded-xl p-5 hover:border-accent/30 transition-all group flex flex-col"
          >
            <div className="flex justify-between items-start mb-4">
              <div className="p-2.5 bg-accent/10 rounded-lg text-accent">
                <Puzzle className="w-6 h-6" />
              </div>
              <div className="flex items-center gap-1 text-yellow-400 text-xs font-bold">
                <Star className="w-3 h-3 fill-current" />
                {plugin.rating}
              </div>
            </div>

            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <h3 className="font-bold text-lg">{plugin.name}</h3>
                <span className="text-[10px] bg-white/5 border border-border px-1.5 py-0.5 rounded text-text-secondary">
                  v{plugin.version}
                </span>
              </div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-accent mb-3 block">
                {plugin.category}
              </span>
              <p className="text-text-secondary text-sm line-clamp-2 mb-4">
                {plugin.description}
              </p>
            </div>

            <div className="pt-4 border-t border-border/50 flex items-center justify-between">
              <div className="text-[10px] text-text-secondary">
                <span className="font-bold text-white">{plugin.downloads}</span> downloads
              </div>
              <button 
                onClick={() => handleInstall(plugin.id, plugin.name)}
                disabled={installing === plugin.id || installed.includes(plugin.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                  installed.includes(plugin.id)
                    ? 'bg-green-500/10 text-green-500 border border-green-500/20'
                    : 'bg-accent text-bg hover:opacity-90'
                } disabled:opacity-50`}
              >
                {installing === plugin.id ? (
                  <div className="w-3 h-3 border-2 border-bg border-t-transparent rounded-full animate-spin" />
                ) : installed.includes(plugin.id) ? (
                  <Check className="w-3 h-3" />
                ) : (
                  <Download className="w-3 h-3" />
                )}
                {installing === plugin.id ? 'Installing...' : installed.includes(plugin.id) ? 'Installed' : 'Install'}
              </button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
