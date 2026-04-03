import React, { useState } from 'react';
import { X, Terminal, Send, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  serverId: string;
  serverName: string;
}

const PRESET_COMMANDS = ['save-all', 'stop', 'restart', 'list', 'help'];

export default function CommandModal({ isOpen, onClose, serverId, serverName }: Props) {
  const [command, setCommand] = useState('');
  const [isExecuting, setIsExecuting] = useState(false);

  const handleExecute = async (cmdToExecute?: string) => {
    const finalCommand = cmdToExecute || command;
    if (!finalCommand.trim()) return;

    setIsExecuting(true);
    try {
      await addDoc(collection(db, 'servers', serverId, 'logs'), {
        serverId,
        timestamp: serverTimestamp(),
        type: 'info',
        message: `> Executing command: ${finalCommand}`
      });
      
      setCommand('');
      if (!cmdToExecute) onClose();
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `servers/${serverId}/logs`);
    } finally {
      setIsExecuting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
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
            className="relative w-full max-w-md bg-card border border-border rounded-2xl shadow-2xl overflow-hidden"
          >
            <div className="p-6 border-b border-border flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-accent rounded-lg flex items-center justify-center">
                  <Terminal className="text-bg w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-lg font-bold">Execute Command</h2>
                  <p className="text-[10px] text-text-secondary uppercase font-bold tracking-wider">{serverName}</p>
                </div>
              </div>
              <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-lg transition-colors">
                <X className="w-5 h-5 text-text-secondary" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-text-secondary">Quick Commands</label>
                <div className="flex flex-wrap gap-2">
                  {PRESET_COMMANDS.map(cmd => (
                    <button
                      key={cmd}
                      onClick={() => handleExecute(cmd)}
                      disabled={isExecuting}
                      className="px-3 py-1.5 rounded-lg bg-white/5 border border-border text-xs font-medium hover:border-accent/50 hover:text-accent transition-all disabled:opacity-50"
                    >
                      /{cmd}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-text-secondary">Custom Command</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary font-mono">/</span>
                  <input 
                    type="text" 
                    value={command}
                    onChange={(e) => setCommand(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleExecute()}
                    placeholder="Enter command..."
                    className="w-full bg-white/5 border border-border rounded-xl pl-6 pr-4 py-3 focus:outline-none focus:border-accent/50 transition-colors font-mono text-sm"
                  />
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <p>Commands are sent directly to the server console. Results will appear in the log feed.</p>
              </div>
            </div>

            <div className="p-6 bg-white/5 border-t border-border flex justify-end gap-3">
              <button 
                onClick={onClose}
                className="px-6 py-2.5 rounded-xl font-bold text-sm border border-border hover:bg-white/5 transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={() => handleExecute()}
                disabled={isExecuting || !command.trim()}
                className="px-6 py-2.5 rounded-xl font-bold text-sm bg-accent text-bg hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center gap-2"
              >
                {isExecuting ? (
                  <div className="w-4 h-4 border-2 border-bg border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
                Execute
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
