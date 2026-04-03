import React, { useState, useEffect, useMemo } from 'react';
import Layout from './components/Layout';
import LandingPage from './components/LandingPage';
import StatsGrid from './components/StatsGrid';
import ServerCard from './components/ServerCard';
import Console from './components/Console';
import FileManager from './components/FileManager';
import Billing from './components/Billing';
import PluginManager from './components/PluginManager';
import Settings from './components/Settings';
import CreateServerModal from './components/CreateServerModal';
import NodeStatus from './components/NodeStatus';
import ActivityLog from './components/ActivityLog';
import { Plus, Database } from 'lucide-react';
import { auth, db, signInWithGoogle, logout, handleFirestoreError, OperationType } from './firebase';
import { onAuthStateChanged, User } from 'firebase/auth';
import { collection, query, where, onSnapshot, doc, setDoc, serverTimestamp, getDocFromServer } from 'firebase/firestore';
import { MinecraftServer } from './types';

import { Toaster } from 'sonner';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [servers, setServers] = useState<MinecraftServer[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [selectedConsoleServerId, setSelectedConsoleServerId] = useState<string | null>(null);

  const filteredServers = useMemo(() => servers.filter(server => {
    const matchesSearch = server.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         server.ip.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesTag = !selectedTag || (server.tags && server.tags.includes(selectedTag));
    return matchesSearch && matchesTag;
  }), [servers, searchQuery, selectedTag]);

  const allTags = useMemo(() => Array.from(new Set(servers.flatMap(s => s.tags || []))), [servers]);

  useEffect(() => {
    if (servers.length > 0 && !selectedConsoleServerId) {
      setSelectedConsoleServerId(servers[0].id);
    }
  }, [servers, selectedConsoleServerId]);

  // Test connection to Firestore
  useEffect(() => {
    async function testConnection() {
      try {
        await getDocFromServer(doc(db, 'test', 'connection'));
      } catch (error) {
        if(error instanceof Error && error.message.includes('the client is offline')) {
          console.error("Please check your Firebase configuration. ");
        }
      }
    }
    testConnection();
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      setIsAuthReady(true);
      
      if (currentUser) {
        // Ensure user profile exists in Firestore
        const userRef = doc(db, 'users', currentUser.uid);
        try {
          const userSnap = await getDocFromServer(userRef);
          if (!userSnap.exists()) {
            await setDoc(userRef, {
              uid: currentUser.uid,
              displayName: currentUser.displayName,
              email: currentUser.email,
              plan: 'Grass',
              createdAt: serverTimestamp()
            });
          }
        } catch (error) {
          console.error('Error creating user profile:', error);
        }
      }
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) {
      setServers([]);
      setLoading(false);
      return;
    }

    const q = query(collection(db, 'servers'), where('ownerUid', '==', user.uid));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const serverList = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as MinecraftServer[];
      setServers(serverList);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'servers');
    });

    return () => unsubscribe();
  }, [user]);

  if (!isAuthReady) {
    return (
      <div className="bg-bg text-white min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-accent border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return <LandingPage onLogin={signInWithGoogle} />;
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'overview':
        return (
          <div className="space-y-8">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
              <div>
                <h1 className="text-3xl font-bold tracking-tight mb-2">Dashboard</h1>
                <p className="text-text-secondary">Welcome back, manage your active servers and nodes.</p>
              </div>
              <button 
                onClick={() => setIsCreateModalOpen(true)}
                className="bg-accent text-bg px-6 py-2.5 rounded-xl font-bold text-sm hover:opacity-90 transition-opacity flex items-center gap-2 shrink-0"
              >
                <Plus className="w-4 h-4" />
                Create Server
              </button>
            </div>

            <StatsGrid servers={servers} />

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <h2 className="text-xl font-bold">Active Servers</h2>
                  <div className="flex items-center gap-3 w-full md:w-auto">
                    <div className="relative flex-1 md:w-64">
                      <input 
                        type="text"
                        placeholder="Search servers..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full bg-card border border-border rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-accent/50 transition-colors"
                      />
                    </div>
                    {allTags.length > 0 && (
                      <select 
                        value={selectedTag || ''} 
                        onChange={(e) => setSelectedTag(e.target.value || null)}
                        className="bg-card border border-border rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-accent/50 transition-colors"
                      >
                        <option value="">All Tags</option>
                        {allTags.map(tag => (
                          <option key={tag} value={tag}>{tag}</option>
                        ))}
                      </select>
                    )}
                  </div>
                </div>
                {loading ? (
                  <div className="flex items-center justify-center h-32">
                    <div className="w-6 h-6 border-2 border-accent border-t-transparent rounded-full animate-spin" />
                  </div>
                ) : filteredServers.length === 0 ? (
                  <div className="bg-card border border-border rounded-xl p-12 text-center">
                    <p className="text-text-secondary mb-4">
                      {searchQuery || selectedTag ? 'No servers match your filters.' : "You don't have any servers yet."}
                    </p>
                    {!(searchQuery || selectedTag) ? (
                      <button 
                        onClick={() => setIsCreateModalOpen(true)}
                        className="text-accent font-bold hover:underline"
                      >
                        Create your first server
                      </button>
                    ) : (
                      <button 
                        onClick={() => { setSearchQuery(''); setSelectedTag(null); }}
                        className="text-accent font-bold hover:underline"
                      >
                        Clear filters
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {filteredServers.map((server) => (
                      <ServerCard key={server.id} server={server} />
                    ))}
                  </div>
                )}
              </div>

              <div className="space-y-8">
                <NodeStatus />
                <ActivityLog />
              </div>
            </div>
          </div>
        );
      case 'console':
        return (
          <div className="h-[calc(100vh-12rem)] flex flex-col">
            <div className="flex items-center justify-between mb-6">
              <h1 className="text-3xl font-bold tracking-tight">Server Console</h1>
              {servers.length > 1 && (
                <select 
                  value={selectedConsoleServerId || ''} 
                  onChange={(e) => setSelectedConsoleServerId(e.target.value)}
                  className="bg-card border border-border rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-accent/50 transition-colors"
                >
                  {servers.map(s => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              )}
            </div>
            <div className="flex-1 min-h-0">
              {servers.length > 0 && selectedConsoleServerId ? (
                <Console serverId={selectedConsoleServerId} />
              ) : (
                <div className="bg-card border border-border rounded-xl h-full flex items-center justify-center text-text-secondary text-sm">
                  {loading ? 'Loading servers...' : 'No active servers found.'}
                </div>
              )}
            </div>
          </div>
        );
      case 'files':
        return (
          <div className="space-y-6">
            <h1 className="text-3xl font-bold tracking-tight">File Manager</h1>
            {selectedConsoleServerId ? (
              <FileManager serverId={selectedConsoleServerId} />
            ) : (
              <div className="bg-card border border-border rounded-xl p-12 text-center text-text-secondary">
                Please select a server from the Console tab first.
              </div>
            )}
          </div>
        );
      case 'plugins':
        return (
          <div className="space-y-6">
            <h1 className="text-3xl font-bold tracking-tight">Plugin Manager</h1>
            {selectedConsoleServerId ? (
              <PluginManager serverId={selectedConsoleServerId} />
            ) : (
              <div className="bg-card border border-border rounded-xl p-12 text-center text-text-secondary">
                Please select a server from the Console tab first.
              </div>
            )}
          </div>
        );
      case 'billing':
        return (
          <div className="space-y-6">
            <h1 className="text-3xl font-bold tracking-tight">Billing & Subscription</h1>
            <Billing />
          </div>
        );
      case 'settings':
        return <Settings />;
      case 'nodes':
        return (
          <div className="space-y-6">
            <h1 className="text-3xl font-bold tracking-tight">Infrastructure Nodes</h1>
            <NodeStatus />
            <div className="bg-card border border-border rounded-2xl p-8 text-center space-y-4">
              <div className="w-16 h-16 bg-accent/10 rounded-full flex items-center justify-center mx-auto">
                <Database className="text-accent w-8 h-8" />
              </div>
              <h2 className="text-xl font-bold">Connect Your Own Hardware</h2>
              <p className="text-text-secondary max-w-md mx-auto">
                To start a real hosting service, you need to connect a VPS or Dedicated server running our Daemon.
              </p>
              <button className="bg-accent text-bg px-6 py-2.5 rounded-xl font-bold text-sm hover:opacity-90 transition-opacity">
                Download Daemon
              </button>
            </div>
          </div>
        );
      default:
        return (
          <div className="flex flex-col items-center justify-center h-64 text-text-secondary">
            <p>This section is under construction.</p>
          </div>
        );
    }
  };

  return (
    <Layout onTabChange={setActiveTab} activeTab={activeTab} user={user} onLogout={logout}>
      <Toaster position="top-right" theme="dark" richColors />
      <div className="max-w-7xl mx-auto">
        {renderContent()}
      </div>
      <CreateServerModal 
        isOpen={isCreateModalOpen} 
        onClose={() => setIsCreateModalOpen(false)} 
        user={user}
      />
    </Layout>
  );
}



