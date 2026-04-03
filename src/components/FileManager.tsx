import React, { useState, useMemo, useEffect } from 'react';
import { File, Folder, MoreVertical, Download, Trash2, Edit2, ChevronRight, Search, Upload, Plus, ChevronUp, ChevronDown } from 'lucide-react';
import { cn } from '../lib/utils';
import { toast } from 'sonner';

const MOCK_FILES = [
  { name: 'world', type: 'folder', size: 0, sizeStr: '-', modified: '2026-04-02T10:30:00Z', modifiedStr: '2 mins ago' },
  { name: 'plugins', type: 'folder', size: 0, sizeStr: '-', modified: '2026-04-02T09:30:00Z', modifiedStr: '1 hour ago' },
  { name: 'logs', type: 'folder', size: 0, sizeStr: '-', modified: '2026-04-02T10:25:00Z', modifiedStr: '5 mins ago' },
  { name: 'server.properties', type: 'file', size: 1200, sizeStr: '1.2 KB', modified: '2026-04-01T22:30:00Z', modifiedStr: '12 hours ago' },
  { name: 'spigot.yml', type: 'file', size: 4500, sizeStr: '4.5 KB', modified: '2026-04-01T10:30:00Z', modifiedStr: '1 day ago' },
  { name: 'bukkit.yml', type: 'file', size: 2100, sizeStr: '2.1 KB', modified: '2026-04-01T10:30:00Z', modifiedStr: '1 day ago' },
  { name: 'whitelist.json', type: 'file', size: 128, sizeStr: '128 B', modified: '2026-03-30T10:30:00Z', modifiedStr: '3 days ago' },
  { name: 'ops.json', type: 'file', size: 64, sizeStr: '64 B', modified: '2026-03-30T10:30:00Z', modifiedStr: '3 days ago' },
];

type SortKey = 'name' | 'size' | 'modified';
type SortOrder = 'asc' | 'desc';

interface Props {
  serverId: string;
}

export default function FileManager({ serverId }: Props) {
  const [search, setSearch] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('name');
  const [sortOrder, setSortOrder] = useState<SortOrder>('asc');
  const [files, setFiles] = useState(MOCK_FILES);
  const [renaming, setRenaming] = useState<string | null>(null);
  const [newName, setNewName] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setIsLoading(true);
    // Simulate loading files for the specific server
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 800);
    return () => clearTimeout(timer);
  }, [serverId]);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortKey(key);
      setSortOrder('asc');
    }
  };

  const handleNewFolder = () => {
    const name = `new-folder-${files.length}`;
    const newFolder = {
      name,
      type: 'folder' as const,
      size: 0,
      sizeStr: '-',
      modified: new Date().toISOString(),
      modifiedStr: 'Just now'
    };
    setFiles([newFolder, ...files]);
    setRenaming(name);
    setNewName(name);
    toast.success('New folder created');
  };

  const handleRename = (oldName: string) => {
    if (!newName.trim()) return;
    setFiles(files.map(f => f.name === oldName ? { ...f, name: newName.trim() } : f));
    setRenaming(null);
    setNewName('');
    toast.success('Renamed successfully');
  };

  const sortedFiles = useMemo(() => {
    const filtered = files.filter(file => 
      file.name.toLowerCase().includes(search.toLowerCase())
    );

    return [...filtered].sort((a, b) => {
      let comparison = 0;
      if (sortKey === 'name') {
        comparison = a.name.localeCompare(b.name);
      } else if (sortKey === 'size') {
        comparison = a.size - b.size;
      } else if (sortKey === 'modified') {
        comparison = new Date(a.modified).getTime() - new Date(b.modified).getTime();
      }

      return sortOrder === 'asc' ? comparison : -comparison;
    });
  }, [search, sortKey, sortOrder]);

  const SortIcon = ({ column }: { column: SortKey }) => {
    if (sortKey !== column) return null;
    return sortOrder === 'asc' ? <ChevronUp className="w-3 h-3 ml-1" /> : <ChevronDown className="w-3 h-3 ml-1" />;
  };

  if (isLoading) {
    return (
      <div className="bg-card border border-border rounded-xl p-12 flex flex-col items-center justify-center gap-4">
        <div className="w-8 h-8 border-4 border-accent border-t-transparent rounded-full animate-spin" />
        <p className="text-text-secondary text-sm">Loading files for server...</p>
      </div>
    );
  }

  return (
    <div className="bg-card border border-border rounded-xl overflow-hidden">
      <div className="p-4 border-b border-border bg-white/5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-sm text-text-secondary overflow-x-auto whitespace-nowrap pb-2 md:pb-0">
          <span className="hover:text-white cursor-pointer">home</span>
          <ChevronRight className="w-3 h-3 shrink-0" />
          <span className="hover:text-white cursor-pointer">container</span>
          <ChevronRight className="w-3 h-3 shrink-0" />
          <span className="text-white font-medium">server</span>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-secondary" />
            <input 
              type="text" 
              placeholder="Search files..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="bg-black/20 border border-border rounded-lg pl-10 pr-4 py-1.5 text-xs focus:outline-none focus:border-accent/50 transition-colors w-full md:w-48"
            />
          </div>
          <div className="flex gap-2 shrink-0">
            <button 
              onClick={() => toast.info('File upload simulation started...')}
              className="text-xs font-bold uppercase tracking-wider px-3 py-1.5 rounded-lg bg-accent text-bg hover:opacity-90 transition-opacity flex items-center gap-2"
            >
              <Upload className="w-3 h-3" />
              Upload
            </button>
            <button 
              onClick={handleNewFolder}
              className="text-xs font-bold uppercase tracking-wider px-3 py-1.5 rounded-lg border border-border hover:bg-white/5 transition-colors flex items-center gap-2"
            >
              <Folder className="w-3 h-3" />
              New Folder
            </button>
            <button 
              onClick={() => toast.info('Creating new file...')}
              className="text-xs font-bold uppercase tracking-wider px-3 py-1.5 rounded-lg border border-border hover:bg-white/5 transition-colors flex items-center gap-2"
            >
              <Plus className="w-3 h-3" />
              New File
            </button>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-border text-text-secondary uppercase text-[10px] font-bold tracking-widest">
              <th className="px-6 py-3 cursor-pointer hover:text-white transition-colors" onClick={() => handleSort('name')}>
                <div className="flex items-center">
                  Name <SortIcon column="name" />
                </div>
              </th>
              <th className="px-6 py-3 cursor-pointer hover:text-white transition-colors" onClick={() => handleSort('size')}>
                <div className="flex items-center">
                  Size <SortIcon column="size" />
                </div>
              </th>
              <th className="px-6 py-3 cursor-pointer hover:text-white transition-colors" onClick={() => handleSort('modified')}>
                <div className="flex items-center">
                  Last Modified <SortIcon column="modified" />
                </div>
              </th>
              <th className="px-6 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/50">
            {sortedFiles.length > 0 ? sortedFiles.map((file) => (
              <tr key={file.name} className="hover:bg-white/5 transition-colors group">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    {file.type === 'folder' ? (
                      <Folder className="w-5 h-5 text-accent" />
                    ) : (
                      <File className="w-5 h-5 text-blue-400" />
                    )}
                    {renaming === file.name ? (
                      <input
                        autoFocus
                        value={newName}
                        onChange={(e) => setNewName(e.target.value)}
                        onBlur={() => handleRename(file.name)}
                        onKeyDown={(e) => e.key === 'Enter' && handleRename(file.name)}
                        className="bg-black/20 border border-accent rounded px-2 py-0.5 text-sm focus:outline-none"
                      />
                    ) : (
                      <span className="font-medium group-hover:text-accent transition-colors cursor-pointer">
                        {file.name}
                      </span>
                    )}
                  </div>
                </td>
                <td className="px-6 py-4 text-text-secondary font-mono">{file.sizeStr}</td>
                <td className="px-6 py-4 text-text-secondary">{file.modifiedStr}</td>
                <td className="px-6 py-4 text-right">
                  <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button className="p-1.5 hover:bg-white/10 rounded-lg text-text-secondary hover:text-white" title="Download">
                      <Download className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => { setRenaming(file.name); setNewName(file.name); }}
                      className="p-1.5 hover:bg-white/10 rounded-lg text-text-secondary hover:text-white" 
                      title="Rename"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => { setFiles(files.filter(f => f.name !== file.name)); toast.success('Deleted'); }}
                      className="p-1.5 hover:bg-red-400/10 rounded-lg text-red-400" 
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            )) : (
              <tr>
                <td colSpan={4} className="px-6 py-12 text-center text-text-secondary italic">
                  No files found matching your search.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
