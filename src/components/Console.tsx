import React, { useState, useEffect, useRef } from 'react';
import { Terminal as TerminalIcon, Send } from 'lucide-react';
import { ConsoleLine } from '../types';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { collection, query, orderBy, limit, onSnapshot, addDoc, serverTimestamp } from 'firebase/firestore';

interface Props {
  serverId: string;
}

export default function Console({ serverId }: Props) {
  const [command, setCommand] = useState('');
  const [logs, setLogs] = useState<ConsoleLine[]>([]);
  const [autoScroll, setAutoScroll] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const q = query(
      collection(db, 'servers', serverId, 'logs'),
      orderBy('timestamp', 'asc'),
      limit(100)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const logList = snapshot.docs.map(doc => {
        const data = doc.data();
        let timestamp = 'Just now';
        try {
          if (data.timestamp) {
            timestamp = data.timestamp.toDate().toLocaleTimeString();
          }
        } catch (e) {
          // Fallback if toDate() fails
        }
        return {
          id: doc.id,
          timestamp,
          type: data.type,
          message: data.message
        };
      }) as ConsoleLine[];
      setLogs(logList);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, `servers/${serverId}/logs`);
    });

    return () => unsubscribe();
  }, [serverId]);

  useEffect(() => {
    if (autoScroll && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs, autoScroll]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!command.trim()) return;

    try {
      await addDoc(collection(db, 'servers', serverId, 'logs'), {
        serverId,
        timestamp: serverTimestamp(),
        type: 'info',
        message: `> ${command}`
      });
      setCommand('');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `servers/${serverId}/logs`);
    }
  };

  const clearConsole = () => {
    setLogs([]);
  };

  return (
    <div className="flex flex-col h-full bg-black/40 rounded-xl border border-border overflow-hidden">
      <div className="px-4 py-2 border-b border-border bg-white/5 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <TerminalIcon className="w-4 h-4 text-accent" />
          <span className="text-xs font-mono font-medium uppercase tracking-wider text-text-secondary">Server Console</span>
        </div>
        <div className="flex items-center gap-4">
          <button 
            onClick={() => setAutoScroll(!autoScroll)}
            className={`text-[10px] font-bold uppercase tracking-wider transition-colors ${autoScroll ? 'text-accent' : 'text-text-secondary hover:text-white'}`}
          >
            Auto-scroll: {autoScroll ? 'ON' : 'OFF'}
          </button>
          <button 
            onClick={clearConsole}
            className="text-[10px] font-bold uppercase tracking-wider text-text-secondary hover:text-white transition-colors"
          >
            Clear
          </button>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-accent animate-pulse" />
            <span className="text-[10px] font-mono text-accent uppercase">Live</span>
          </div>
        </div>
      </div>

      <div 
        ref={scrollRef}
        className="flex-1 p-4 font-mono text-sm space-y-1 overflow-y-auto console-scrollbar"
      >
        {logs.length === 0 ? (
          <div className="text-text-secondary opacity-50 italic">Waiting for logs...</div>
        ) : (
          logs.map((log) => (
            <div key={log.id} className="flex gap-3 leading-relaxed">
              <span className="text-muted shrink-0">[{log.timestamp}]</span>
              <span className={`shrink-0 uppercase font-bold text-[10px] mt-0.5 ${
                log.type === 'error' ? 'text-red-500' : 
                log.type === 'warn' ? 'text-yellow-500' : 
                log.type === 'chat' ? 'text-blue-400' : 'text-accent'
              }`}>
                [{log.type}]
              </span>
              <span className="text-gray-300 break-all">{log.message}</span>
            </div>
          ))
        )}
      </div>

      <form onSubmit={handleSubmit} className="p-3 border-t border-border bg-white/5 flex gap-3">
        <div className="flex-1 relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-accent font-mono text-sm">{'>'}</span>
          <input
            type="text"
            value={command}
            onChange={(e) => setCommand(e.target.value)}
            placeholder="Type a command..."
            className="w-full bg-black/40 border border-border rounded-lg pl-8 pr-4 py-2 text-sm font-mono focus:outline-none focus:border-accent/50 transition-colors"
          />
        </div>
        <button 
          type="submit"
          className="bg-accent text-bg px-4 py-2 rounded-lg font-bold text-sm hover:opacity-90 transition-opacity flex items-center gap-2"
        >
          <Send className="w-4 h-4" />
          Execute
        </button>
      </form>
    </div>
  );
}

