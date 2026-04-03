import React from 'react';
import Sidebar from './Sidebar';
import { Bell, Search, User as UserIcon, LogOut } from 'lucide-react';
import { User } from 'firebase/auth';

interface Props {
  children: React.ReactNode;
  onTabChange: (tab: string) => void;
  activeTab: string;
  user: User | null;
  onLogout: () => void;
}

export default function Layout({ children, onTabChange, activeTab, user, onLogout }: Props) {
  return (
    <div className="flex bg-bg text-white min-h-screen font-sans selection:bg-accent selection:text-bg">
      <Sidebar onTabChange={onTabChange} activeTab={activeTab} onLogout={onLogout} />
      
      <div className="flex-1 flex flex-col">
        <header className="h-16 border-b border-border px-8 flex items-center justify-between bg-card/30 backdrop-blur-md sticky top-0 z-50">
          <div className="flex items-center gap-4 flex-1 max-w-xl">
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-secondary" />
              <input 
                type="text" 
                placeholder="Search servers, files, or settings..."
                className="w-full bg-white/5 border border-border rounded-lg pl-10 pr-4 py-1.5 text-sm focus:outline-none focus:border-accent/50 transition-colors"
              />
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button className="p-2 rounded-lg hover:bg-white/5 transition-colors relative">
              <Bell className="w-5 h-5 text-text-secondary" />
              <span className="absolute top-2 right-2 w-2 h-2 bg-accent rounded-full border-2 border-bg" />
            </button>
            <div className="h-8 w-[1px] bg-border mx-2" />
            <div className="flex items-center gap-3 pl-2">
              <div className="text-right">
                <p className="text-sm font-bold leading-none">{user?.displayName || 'User'}</p>
                <p className="text-[10px] text-accent uppercase font-bold tracking-wider mt-1">Ultimate Plan</p>
              </div>
              {user?.photoURL ? (
                <img 
                  src={user.photoURL} 
                  alt="Profile" 
                  className="w-10 h-10 rounded-xl border border-accent/30"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="w-10 h-10 rounded-xl bg-accent/20 border border-accent/30 flex items-center justify-center">
                  <UserIcon className="w-6 h-6 text-accent" />
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 p-8 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}

