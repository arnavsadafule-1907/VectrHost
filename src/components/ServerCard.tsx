import React, { useState, useEffect } from 'react';
import { Play, Square, RefreshCcw, ExternalLink, Users, Cpu, HardDrive, Tag, ChevronDown, ChevronUp, Terminal, Clock, AlertTriangle, History, Image as ImageIcon, Upload } from 'lucide-react';
import { MinecraftServer, ConsoleLine } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { LineChart, Line, ResponsiveContainer, YAxis } from 'recharts';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { collection, query, orderBy, limit, onSnapshot, doc, updateDoc, serverTimestamp, addDoc } from 'firebase/firestore';
import CommandModal from './CommandModal';
import { toast } from 'sonner';
import { cn } from '../lib/utils';

interface ServerCardProps {
  server: MinecraftServer;
}

const ServerCard: React.FC<ServerCardProps> = ({ server }) => {
  const [showLogs, setShowLogs] = useState(false);
  const [showVersions, setShowVersions] = useState(false);
  const [logs, setLogs] = useState<ConsoleLine[]>([]);
  const [isCommandModalOpen, setIsCommandModalOpen] = useState(false);
  const [isActionLoading, setIsActionLoading] = useState(false);

  useEffect(() => {
    if (server.status === 'starting') {
      const timer = setTimeout(async () => {
        try {
          await updateDoc(doc(db, 'servers', server.id), { status: 'online' });
          await addDoc(collection(db, 'servers', server.id, 'logs'), {
            serverId: server.id,
            timestamp: serverTimestamp(),
            type: 'info',
            message: 'Server started successfully. Ready for players!'
          });
        } catch (error) {
          console.error('Error starting server:', error);
        }
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [server.status, server.id]);

  useEffect(() => {
    if (server.status !== 'online') return;

    const interval = setInterval(async () => {
      try {
        const newCpu = Math.floor(Math.random() * 40) + 10; // 10-50%
        const newRamUsed = (Math.random() * (server.ram?.total || 4) * 0.8).toFixed(1);
        
        const newHistoryPoint = {
          timestamp: new Date().toLocaleTimeString(),
          cpu: newCpu,
          ram: parseFloat(newRamUsed)
        };

        const updatedHistory = [...(server.history || []), newHistoryPoint].slice(-10);

        await updateDoc(doc(db, 'servers', server.id), {
          cpu: newCpu,
          'ram.used': parseFloat(newRamUsed),
          history: updatedHistory
        });
      } catch (error) {
        // Silently fail simulation updates
      }
    }, 10000);

    return () => clearInterval(interval);
  }, [server.status, server.id, server.ram?.total, server.history]);

  useEffect(() => {
    if (!showLogs) return;

    const q = query(
      collection(db, 'servers', server.id, 'logs'),
      orderBy('timestamp', 'desc'),
      limit(5)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const newLogs = snapshot.docs.map(doc => {
        const data = doc.data();
        let timestamp = 'Just now';
        try {
          if (data.timestamp) {
            timestamp = data.timestamp.toDate().toLocaleTimeString();
          }
        } catch (e) {}
        return {
          id: doc.id,
          ...data,
          timestamp
        };
      }) as ConsoleLine[];
      setLogs(newLogs);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, `servers/${server.id}/logs`);
    });

    return () => unsubscribe();
  }, [showLogs, server.id]);

  const statusConfig = {
    online: { color: 'bg-accent', label: 'Online' },
    offline: { color: 'bg-red-500', label: 'Offline' },
    starting: { color: 'bg-yellow-500 animate-pulse', label: 'Starting' },
    stopping: { color: 'bg-orange-500 animate-pulse', label: 'Stopping' },
  };

  const currentStatus = statusConfig[server.status] || statusConfig.offline;
  const isOnline = server.status === 'online';
  const isTransitioning = server.status === 'starting' || server.status === 'stopping';

  const handleStatusChange = async (newStatus: 'starting' | 'stopping' | 'offline') => {
    if (isActionLoading || isTransitioning) return;
    
    setIsActionLoading(true);
    const serverRef = doc(db, 'servers', server.id);
    
    try {
      await updateDoc(serverRef, { 
        status: newStatus,
        // Reset usage if stopping
        ...(newStatus === 'stopping' || newStatus === 'offline' ? { cpu: 0, 'ram.used': 0, 'players.current': 0 } : {})
      });

      // Add log
      await addDoc(collection(db, 'servers', server.id, 'logs'), {
        serverId: server.id,
        timestamp: serverTimestamp(),
        type: 'info',
        message: `Server ${newStatus === 'starting' ? 'start' : 'stop'} command issued.`
      });

      toast.success(`Server ${newStatus === 'starting' ? 'starting' : 'stopping'}...`);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `servers/${server.id}`);
      toast.error('Failed to update server status');
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleRestart = async () => {
    if (isActionLoading || isTransitioning) return;
    
    setIsActionLoading(true);
    const serverRef = doc(db, 'servers', server.id);
    
    try {
      await updateDoc(serverRef, { 
        status: 'stopping',
        cpu: 0, 
        'ram.used': 0, 
        'players.current': 0 
      });

      await addDoc(collection(db, 'servers', server.id, 'logs'), {
        serverId: server.id,
        timestamp: serverTimestamp(),
        type: 'info',
        message: 'Server restart command issued.'
      });

      toast.success('Server restarting...');
      
      // Simulation: After 2 seconds, set to starting
      setTimeout(async () => {
        await updateDoc(serverRef, { status: 'starting' });
      }, 2000);

    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `servers/${server.id}`);
      toast.error('Failed to restart server');
    } finally {
      setIsActionLoading(false);
    }
  };

  const handleIconUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64String = reader.result as string;
      try {
        await updateDoc(doc(db, 'servers', server.id), { icon: base64String });
        toast.success('Server icon updated');
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `servers/${server.id}`);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-card border border-border rounded-xl p-6 hover:border-accent/30 transition-colors group relative overflow-hidden"
    >
      <div className="flex justify-between items-start mb-6">
        <div className="flex gap-4">
          <div className="relative group/icon shrink-0">
            <div className="w-12 h-12 rounded-xl bg-white/5 border border-border flex items-center justify-center overflow-hidden">
              {server.icon ? (
                <img src={server.icon} alt={server.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              ) : (
                <ImageIcon className="w-6 h-6 text-text-secondary" />
              )}
            </div>
            <label className="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 group-hover/icon:opacity-100 transition-opacity cursor-pointer rounded-xl">
              <Upload className="w-4 h-4 text-white" />
              <input type="file" className="hidden" accept="image/*" onChange={handleIconUpload} />
            </label>
          </div>
          <div>
          <div className="flex items-center gap-3 mb-1">
            <h3 className="font-bold text-lg">{server.name}</h3>
            <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-white/5 border border-border">
              <span className={`w-2 h-2 rounded-full ${currentStatus.color}`} />
              <span className="text-[10px] font-bold uppercase tracking-wider text-text-secondary">
                {currentStatus.label}
              </span>
            </div>
          </div>
          <p className="text-text-secondary text-sm font-mono flex items-center gap-2">
            {server.ip}
            <ExternalLink className="w-3 h-3 cursor-pointer hover:text-accent" />
          </p>
          <div className="flex items-center gap-2 mt-2">
            <span className="text-[10px] text-text-secondary uppercase font-bold tracking-wider">Version: {server.version}</span>
            {server.versionHistory && server.versionHistory.length > 0 && (
              <button 
                onClick={() => setShowVersions(!showVersions)}
                className="p-1 rounded hover:bg-white/5 text-text-secondary hover:text-accent transition-colors"
                title="Version History"
              >
                <History className="w-3 h-3" />
              </button>
            )}
            {server.alerts && server.alerts.length > 0 && (
              <div className="flex items-center gap-1 text-red-400 animate-pulse">
                <AlertTriangle className="w-3 h-3" />
                <span className="text-[8px] font-bold uppercase">Alert</span>
              </div>
            )}
          </div>
          <AnimatePresence>
            {showVersions && server.versionHistory && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden"
              >
                <div className="mt-2 p-2 bg-black/20 rounded border border-border/50 space-y-1">
                  <p className="text-[8px] text-text-secondary uppercase font-bold mb-1">Previous Versions</p>
                  {server.versionHistory.map(v => (
                    <p key={v} className="text-[10px] text-text-secondary font-mono">{v}</p>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          {server.tags && server.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-3">
              {server.tags.map(tag => (
                <span key={tag} className="px-2 py-0.5 bg-white/5 border border-border rounded text-[10px] text-text-secondary flex items-center gap-1">
                  <Tag className="w-2.5 h-2.5" />
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
      <div className="flex gap-2">
          <button 
            onClick={() => setIsCommandModalOpen(true)}
            disabled={!isOnline}
            className={`p-2 rounded-lg border border-border hover:bg-white/5 transition-colors ${!isOnline ? 'text-text-secondary cursor-not-allowed opacity-50' : 'text-accent'}`}
            title="Execute Command"
          >
            <Terminal className="w-4 h-4" />
          </button>
          <button 
            onClick={() => handleStatusChange('starting')}
            disabled={isOnline || isTransitioning || isActionLoading}
            className={`p-2 rounded-lg border border-border hover:bg-white/5 transition-colors ${isOnline || isTransitioning ? 'text-text-secondary cursor-not-allowed opacity-50' : 'text-accent'}`}
            title="Start Server"
          >
            <Play className="w-4 h-4" />
          </button>
          <button 
            onClick={() => handleStatusChange('stopping')}
            disabled={!isOnline || isTransitioning || isActionLoading}
            className={`p-2 rounded-lg border border-border hover:bg-white/5 transition-colors ${!isOnline || isTransitioning ? 'text-text-secondary cursor-not-allowed opacity-50' : 'text-red-400'}`}
            title="Stop Server"
          >
            <Square className="w-4 h-4" />
          </button>
          <button 
            onClick={handleRestart}
            disabled={server.status === 'offline' || isTransitioning || isActionLoading}
            className={`p-2 rounded-lg border border-border hover:bg-white/5 transition-colors ${server.status === 'offline' || isTransitioning ? 'text-text-secondary cursor-not-allowed opacity-50' : 'text-blue-400'}`}
            title="Restart Server"
          >
            <RefreshCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-text-secondary">
            <Users className="w-3 h-3" />
            <span className="text-[10px] uppercase font-bold tracking-wider">Players</span>
          </div>
          <p className="font-mono text-sm">{server.players?.current || 0} / {server.players?.max || 20}</p>
        </div>
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-text-secondary">
            <HardDrive className="w-3 h-3" />
            <span className="text-[10px] uppercase font-bold tracking-wider">RAM</span>
          </div>
          <p className="font-mono text-sm">{server.ram?.used || 0}GB / {server.ram?.total || 4}GB</p>
          {server.history && server.history.length > 0 && (
            <div className="h-8 w-full mt-1">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={server.history}>
                  <Line type="monotone" dataKey="ram" stroke="#A855F7" strokeWidth={2} dot={false} isAnimationActive={false} />
                  <YAxis hide domain={[0, server.ram?.total || 4]} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-text-secondary">
            <Cpu className="w-3 h-3" />
            <span className="text-[10px] uppercase font-bold tracking-wider">CPU</span>
          </div>
          <p className="font-mono text-sm">{server.cpu || 0}%</p>
          {server.history && server.history.length > 0 && (
            <div className="h-8 w-full mt-1">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={server.history}>
                  <Line type="monotone" dataKey="cpu" stroke="#00A3FF" strokeWidth={2} dot={false} isAnimationActive={false} />
                  <YAxis hide domain={[0, 100]} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      <div className="space-y-4">
        {server.alerts && server.alerts.length > 0 && (
          <div className="p-3 bg-red-400/10 border border-red-400/20 rounded-lg space-y-1">
            {server.alerts.map((alert, idx) => (
              <div key={idx} className="flex items-start gap-2 text-[10px] text-red-400">
                <AlertTriangle className="w-3 h-3 mt-0.5 shrink-0" />
                <p>{alert.message}</p>
              </div>
            ))}
          </div>
        )}
        <div className="w-full bg-white/5 h-1 rounded-full overflow-hidden">
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: `${((server.ram?.used || 0) / (server.ram?.total || 4)) * 100}%` }}
            className="h-full bg-accent"
          />
        </div>

        <div className="pt-2 border-t border-border/50">
          <button 
            onClick={() => setShowLogs(!showLogs)}
            className="w-full flex items-center justify-between text-[10px] uppercase font-bold tracking-wider text-text-secondary hover:text-white transition-colors"
          >
            <span className="flex items-center gap-2">
              <Clock className="w-3 h-3" />
              Recent Logs
            </span>
            {showLogs ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
          </button>

          <AnimatePresence>
            {showLogs && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden"
              >
                <div className="mt-3 p-3 bg-black/30 rounded-lg border border-border font-mono text-[10px] space-y-1.5">
                  {logs.length > 0 ? logs.map(log => (
                    <div key={log.id} className="flex gap-2">
                      <span className="text-text-secondary">[{log.timestamp}]</span>
                      <span className={log.type === 'error' ? 'text-red-400' : log.type === 'warn' ? 'text-yellow-400' : 'text-white/80'}>
                        {log.message}
                      </span>
                    </div>
                  )) : (
                    <p className="text-text-secondary italic">No recent logs available.</p>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <CommandModal 
        isOpen={isCommandModalOpen}
        onClose={() => setIsCommandModalOpen(false)}
        serverId={server.id}
        serverName={server.name}
      />
    </motion.div>
  );
};

export default ServerCard;

