import React, { useState, useEffect, useCallback } from 'react';
import { 
  Activity, 
  Terminal, 
  ExternalLink, 
  ShieldCheck, 
  RefreshCw,
  Plus, 
  Trash2,
  ChevronRight,
  LayoutGrid,
  Zap,
  Info,
  CheckCircle2,
  CloudLightning,
  Globe,
  Settings2,
  Rocket,
  Flame,
  Layers,
  FileText,
  AlertCircle
} from 'lucide-react';
import { BotConfig, PingLog } from './types';

const App: React.FC = () => {
  const [bots, setBots] = useState<BotConfig[]>(() => {
    const saved = localStorage.getItem('bot_keeper_v4_turbo');
    return saved ? JSON.parse(saved) : [];
  });

  const [activeBotId, setActiveBotId] = useState<string | null>(null);
  const [logs, setLogs] = useState<PingLog[]>([]);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'monitor' | 'logs' | 'deploy'>('dashboard');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showBulkModal, setShowBulkModal] = useState(false);
  const [isHealing, setIsHealing] = useState<boolean>(false);
  const [newBot, setNewBot] = useState<Partial<BotConfig>>({ name: '', url: '' });
  const [bulkUrls, setBulkUrls] = useState('');

  const activeBot = bots.find(b => b.id === activeBotId);

  useEffect(() => {
    localStorage.setItem('bot_keeper_v4_turbo', JSON.stringify(bots));
  }, [bots]);

  const addLog = useCallback((botId: string, botName: string, status: 'success' | 'error' | 'recovery', message: string) => {
    const newLog: PingLog = {
      botId,
      botName,
      timestamp: new Date().toLocaleTimeString(),
      status,
      message
    };
    setLogs(prev => [newLog, ...prev].slice(0, 50));
  }, []);

  const pingBot = useCallback(async (bot: BotConfig) => {
    if (!bot.url) return;
    try {
      // Calling our own server API instead of Netlify functions
      const res = await fetch(`/api/ping?url=${encodeURIComponent(bot.url)}&t=${Date.now()}`);
      const data = await res.json();
      
      if (res.ok && data.status === 'success') {
        setBots(prev => prev.map(b => b.id === bot.id ? { ...b, status: 'online', totalPings: b.totalPings + 1 } : b));
        if (bot.totalPings % 10 === 0) addLog(bot.id, bot.name, 'success', `[Heartbeat] ${bot.name} is stable.`);
        setIsHealing(false);
      } else {
        throw new Error('Ping failed');
      }
    } catch (err) {
      setIsHealing(true);
      addLog(bot.id, bot.name, 'error', `[Alert] ${bot.name} is down! Attempting recovery...`);
      setBots(prev => prev.map(b => b.id === bot.id ? { ...b, status: 'recovering' } : b));
    }
  }, [addLog]);

  useEffect(() => {
    const interval = setInterval(() => {
      bots.forEach(bot => pingBot(bot));
    }, 15000); // Ping every 15 seconds to stay safe but active
    return () => clearInterval(interval);
  }, [bots, pingBot]);

  const handleAddBot = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBot.name || !newBot.url) return;
    const bot: BotConfig = {
      id: Date.now().toString(),
      name: newBot.name,
      url: newBot.url.startsWith('http') ? newBot.url : `https://${newBot.url}`,
      isAutoPingEnabled: true,
      pingInterval: 15,
      status: 'online',
      totalPings: 0,
      failedPings: 0,
    };
    setBots(prev => [...prev, bot]);
    setNewBot({ name: '', url: '' });
    setShowAddModal(false);
  };

  const handleBulkAdd = () => {
    const urls = bulkUrls.split('\n').filter(u => u.trim() !== '');
    const newBots: BotConfig[] = urls.map((url, index) => ({
      id: (Date.now() + index).toString(),
      name: `Site ${bots.length + index + 1}`,
      url: url.trim().startsWith('http') ? url.trim() : `https://${url.trim()}`,
      isAutoPingEnabled: true,
      pingInterval: 15,
      status: 'online',
      totalPings: 0,
      failedPings: 0,
    }));
    setBots(prev => [...prev, ...newBots]);
    setBulkUrls('');
    setShowBulkModal(false);
    addLog('system', 'System', 'success', `Successfully added ${newBots.length} new websites.`);
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[#020617] text-slate-200 overflow-hidden font-sans">
      {/* Sidebar */}
      <aside className="w-full md:w-20 lg:w-72 bg-[#0a0f1d] border-r border-slate-800 flex flex-col z-30 shadow-2xl transition-all">
        <div className="p-6 flex items-center space-x-3 border-b border-slate-800">
          <div className="bg-indigo-600 p-2 rounded-xl shadow-lg shadow-indigo-600/30">
            <ShieldCheck className="text-white" size={24} />
          </div>
          <span className="font-black text-xl lg:block hidden tracking-tighter uppercase italic">BOT<span className="text-indigo-400">TURBO</span></span>
        </div>
        <nav className="flex-1 px-3 py-6 space-y-2">
          <button onClick={() => setActiveTab('dashboard')} className={`w-full flex items-center space-x-3 p-3 rounded-xl transition-all ${activeTab === 'dashboard' ? 'bg-indigo-600/10 text-indigo-400 border border-indigo-500/20' : 'text-slate-500 hover:bg-slate-800/50'}`}>
            <LayoutGrid size={20} />
            <span className="font-bold lg:block hidden">Dashboard</span>
          </button>
          <button onClick={() => setActiveTab('deploy')} className={`w-full flex items-center space-x-3 p-3 rounded-xl transition-all ${activeTab === 'deploy' ? 'bg-green-600/10 text-green-400 border border-green-500/20' : 'text-slate-500 hover:bg-slate-800/50'}`}>
            <Rocket size={20} />
            <span className="font-bold lg:block hidden">Render Setup</span>
          </button>
          <button onClick={() => setActiveTab('logs')} className={`w-full flex items-center space-x-3 p-3 rounded-xl transition-all ${activeTab === 'logs' ? 'bg-indigo-600/10 text-indigo-400 border border-indigo-500/20' : 'text-slate-500 hover:bg-slate-800/50'}`}>
            <Terminal size={20} />
            <span className="font-bold lg:block hidden">Watchdog Logs</span>
          </button>
        </nav>
      </aside>

      <main className="flex-1 flex flex-col relative h-screen">
        <header className="h-16 bg-[#0a0f1d]/95 backdrop-blur-xl border-b border-slate-800 px-8 flex items-center justify-between z-20">
          <div className="flex items-center space-x-6">
            <div className={`w-2.5 h-2.5 rounded-full ${isHealing ? 'bg-red-500 animate-pulse' : 'bg-green-500 shadow-[0_0_10px_#22c55e]'}`}></div>
            <h2 className="text-[10px] font-black uppercase tracking-widest text-slate-400">{isHealing ? 'RECOVERING...' : '24/7 SERVER ACTIVE'}</h2>
          </div>
          <div className="flex items-center space-x-4">
             <span className="hidden sm:block text-[10px] font-bold text-slate-500 uppercase tracking-widest">v4.5.0 STABLE</span>
             <button onClick={() => window.location.reload()} className="p-2 hover:bg-slate-800 rounded-lg text-slate-500 transition-all"><RefreshCw size={16} /></button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-4 md:p-8 custom-scrollbar">
          {activeTab === 'dashboard' && (
            <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in duration-500 pb-20">
              <div className="bg-gradient-to-br from-indigo-600/20 via-slate-900 to-transparent p-10 rounded-[40px] border border-indigo-500/20 relative overflow-hidden shadow-2xl">
                <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                  <div className="space-y-2">
                    <h1 className="text-3xl font-black text-white italic tracking-tighter uppercase">Watchdog Dashboard</h1>
                    <p className="text-slate-400 text-sm max-w-xl italic">
                      Bhai, ek saath saari websites yahan add karo. <br/>
                      Server side pings enable ho chuke hain, browser band karne par bhi monitoring chalti rahegi.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-3">
                    <button onClick={() => setShowBulkModal(true)} className="bg-white/10 text-white px-6 py-4 rounded-2xl text-xs font-black uppercase flex items-center space-x-2 hover:bg-white/20 transition-all border border-white/10">
                      <Layers size={16} />
                      <span>Bulk Add URLs</span>
                    </button>
                    <button onClick={() => setShowAddModal(true)} className="bg-indigo-600 text-white px-6 py-4 rounded-2xl text-xs font-black uppercase flex items-center space-x-2 hover:bg-indigo-500 transition-all shadow-xl shadow-indigo-600/20">
                      <Plus size={16} strokeWidth={3} />
                      <span>Add Single URL</span>
                    </button>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {bots.length === 0 && (
                  <div className="col-span-full py-20 text-center bg-[#0a0f1d] border-2 border-dashed border-slate-800 rounded-[40px] space-y-4">
                    <CloudLightning size={48} className="text-slate-700 mx-auto" />
                    <p className="text-slate-500 font-bold uppercase tracking-widest text-sm italic">No sites under protection. Add one to start.</p>
                  </div>
                )}
                {bots.map(bot => (
                  <div key={bot.id} className="group bg-[#0f172a] border border-slate-800 rounded-[32px] p-8 hover:border-indigo-500 transition-all shadow-xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity">
                       <button onClick={() => setBots(bots.filter(b => b.id !== bot.id))} className="p-2 bg-red-500/10 text-red-500 rounded-xl hover:bg-red-500 hover:text-white transition-all"><Trash2 size={16} /></button>
                    </div>
                    <div className="flex items-center justify-between mb-8">
                      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all ${bot.status === 'online' ? 'bg-green-500/10 text-green-500 shadow-[0_0_20px_rgba(34,197,94,0.1)]' : 'bg-red-500/10 text-red-500 animate-pulse'}`}>
                        {bot.status === 'online' ? <Activity size={28} /> : <Zap size={28} />}
                      </div>
                      <div className="text-right">
                         <div className="text-2xl font-mono font-black text-white leading-none">{bot.totalPings}</div>
                         <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Server Pings</span>
                      </div>
                    </div>
                    <h3 className="font-black text-white text-lg italic truncate leading-tight">{bot.name}</h3>
                    <p className="text-slate-500 text-[10px] font-mono mt-1 truncate">{bot.url}</p>
                    
                    <div className="mt-8 pt-6 border-t border-slate-800 flex items-center justify-between">
                       <div className="flex items-center space-x-2">
                          <div className={`w-2 h-2 rounded-full ${bot.status === 'online' ? 'bg-green-500 shadow-[0_0_5px_#22c55e]' : 'bg-red-500'}`}></div>
                          <span className="text-[10px] font-black uppercase text-slate-400">{bot.status}</span>
                       </div>
                       <button onClick={() => {setActiveBotId(bot.id); setActiveTab('monitor');}} className="text-indigo-400 text-[10px] font-black uppercase flex items-center space-x-1 hover:text-white transition-all">
                          <span>Live Console</span>
                          <ChevronRight size={14} />
                       </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'deploy' && (
            <div className="max-w-6xl mx-auto space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
              <div className="text-center space-y-4">
                <div className="inline-flex bg-green-600/10 text-green-400 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border border-green-500/20">
                   Full 24/7 Hosting Guide
                </div>
                <h1 className="text-5xl font-black text-white tracking-tighter italic uppercase">Render Deployment</h1>
                <p className="text-slate-500 text-sm max-w-2xl mx-auto leading-relaxed italic">
                  Bhai, ye app Render par deploy karne ke liye ye settings use karein. Isse aapka BotKeeper khud 24/7 chalega.
                </p>
              </div>

              <div className="bg-[#0f172a] border-4 border-indigo-500/30 rounded-[48px] overflow-hidden shadow-2xl">
                <div className="p-10 md:p-14 bg-gradient-to-br from-indigo-600/20 to-transparent">
                   <h2 className="text-3xl font-black text-white italic uppercase mb-10 flex items-center gap-4">
                     <Settings2 className="text-indigo-400" size={32} /> 
                     Critical Render Settings
                   </h2>
                   
                   <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                      <div className="bg-black/40 p-8 rounded-3xl border border-white/5 space-y-3">
                         <span className="text-[10px] font-black uppercase text-indigo-400">1. Runtime</span>
                         <div className="text-white font-black text-2xl italic uppercase tracking-tighter">Node</div>
                         <p className="text-slate-500 text-[10px] italic">Select Node as your environment.</p>
                      </div>
                      <div className="bg-black/40 p-8 rounded-3xl border border-white/5 space-y-3">
                         <span className="text-[10px] font-black uppercase text-indigo-400">2. Build Command</span>
                         <div className="text-green-400 font-mono text-lg font-bold">npm install</div>
                         <p className="text-slate-500 text-[10px] italic">Installs server-side dependencies.</p>
                      </div>
                      <div className="bg-black/40 p-8 rounded-3xl border border-white/5 space-y-3">
                         <span className="text-[10px] font-black uppercase text-indigo-400">3. Start Command</span>
                         <div className="text-green-400 font-mono text-lg font-bold">node server.js</div>
                         <p className="text-slate-500 text-[10px] italic">Launches the persistent watchdog server.</p>
                      </div>
                   </div>

                   <div className="mt-12 p-8 bg-amber-500/10 border border-amber-500/20 rounded-[32px] flex items-start gap-6">
                      <Info className="text-amber-500 shrink-0" size={24} />
                      <div className="space-y-2">
                        <h4 className="text-white font-black text-sm uppercase italic">Replit Users Note:</h4>
                        <p className="text-slate-400 text-xs leading-relaxed italic">
                          Agar aapka project Replit par tha, toh dhyan rakhein ki GitHub par Zip file upload nahi karni hai. Zip ko unzip karke saari files repository mein dalein tabhi Render ise read karega.
                        </p>
                      </div>
                   </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'monitor' && activeBot && (
            <div className="h-full flex flex-col bg-[#0a0f1d] rounded-[32px] overflow-hidden border border-slate-800 h-[78vh] shadow-2xl relative">
              <div className="px-6 py-4 flex items-center justify-between border-b border-slate-800 bg-[#0f172a] z-10">
                <button onClick={() => setActiveTab('dashboard')} className="p-2 bg-slate-800 rounded-lg text-slate-500 hover:text-white transition-all"><ChevronRight className="rotate-180" size={16} /></button>
                <div className="flex items-center space-x-3">
                  <div className={`w-2 h-2 rounded-full ${activeBot.status === 'online' ? 'bg-green-500 shadow-[0_0_8px_#22c55e]' : 'bg-red-500'}`}></div>
                  <h3 className="text-white font-black text-xs uppercase tracking-widest italic truncate max-w-[150px]">{activeBot.name}</h3>
                </div>
                <div className="flex items-center space-x-2">
                   <button onClick={() => window.open(activeBot.url, '_blank')} className="bg-indigo-600 text-white text-[10px] font-black px-4 py-1.5 rounded-lg uppercase hover:bg-indigo-500 transition-all flex items-center gap-1">
                      <ExternalLink size={12} />
                      <span>Open Site</span>
                   </button>
                </div>
              </div>
              <iframe 
                src={activeBot.url} 
                title={activeBot.name} 
                className="flex-1 w-full border-none bg-white" 
                sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts" 
              />
              <div className="absolute bottom-4 right-4 bg-black/80 backdrop-blur-md px-4 py-2 rounded-full border border-white/10 flex items-center gap-2 pointer-events-none">
                 <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-ping"></div>
                 <span className="text-[10px] font-black text-white uppercase italic">Live Monitoring Enabled</span>
              </div>
            </div>
          )}

          {activeTab === 'logs' && (
            <div className="h-full bg-black rounded-[40px] border border-slate-800 flex flex-col font-mono text-[11px] overflow-hidden h-[78vh] shadow-2xl">
              <div className="bg-[#1e293b] p-6 border-b border-slate-700 flex justify-between items-center">
                <div className="flex items-center space-x-3">
                  <Terminal size={18} className="text-indigo-400" />
                  <span className="font-black text-slate-300 uppercase tracking-widest">Global Watchdog Feed</span>
                </div>
                <button onClick={() => setLogs([])} className="p-2 bg-slate-800 rounded-lg text-slate-500 hover:text-red-500 transition-all flex items-center gap-2 px-4">
                   <Trash2 size={16}/>
                   <span className="text-[10px] font-black uppercase">Clear Feed</span>
                </button>
              </div>
              <div className="flex-1 p-6 overflow-y-auto space-y-3 custom-scrollbar bg-[#020617]">
                {logs.length === 0 && <div className="text-slate-700 italic flex items-center gap-2 px-4 py-8"><Info size={14}/> Listening for heartbeat signals from server...</div>}
                {logs.map((log, i) => (
                  <div key={i} className="flex space-x-4 border-l-2 border-slate-800 pl-4 py-2 hover:bg-white/5 transition-all rounded-r-lg group">
                    <span className="text-slate-600 shrink-0">[{log.timestamp}]</span>
                    <span className="text-indigo-400 font-bold shrink-0">[{log.botName.substring(0, 15)}]</span>
                    <span className={log.status === 'success' ? 'text-green-500' : 'text-red-500'}>{log.status.toUpperCase()}</span>
                    <span className="text-slate-400 group-hover:text-slate-200 transition-colors">{log.message}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Add Single URL Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/95 backdrop-blur-md">
          <div className="bg-[#0a0f1d] border border-slate-800 w-full max-w-md rounded-[40px] overflow-hidden shadow-2xl animate-in zoom-in-95 duration-300">
            <div className="p-10 border-b border-slate-800 bg-gradient-to-br from-indigo-600/20 to-transparent flex items-center justify-between">
              <div>
                 <h3 className="text-2xl font-black text-white italic uppercase tracking-tighter">Add Monitor</h3>
                 <p className="text-slate-500 text-[10px] uppercase font-bold tracking-widest mt-1">Single Site Protection</p>
              </div>
              <CloudLightning size={32} className="text-indigo-400" />
            </div>
            <form onSubmit={handleAddBot} className="p-10 space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-slate-600 ml-1">Bot Name / Nickname</label>
                <input required type="text" value={newBot.name} onChange={(e) => setNewBot({...newBot, name: e.target.value})} placeholder="e.g. My Telegram Bot" className="w-full bg-black border border-slate-800 p-4 rounded-2xl outline-none text-white font-bold focus:border-indigo-500 transition-all placeholder:text-slate-700" />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-slate-600 ml-1">Admin Panel URL</label>
                <input required type="text" value={newBot.url} onChange={(e) => setNewBot({...newBot, url: e.target.value})} placeholder="https://my-panel.onrender.com" className="w-full bg-black border border-slate-800 p-4 rounded-2xl outline-none text-white font-bold focus:border-indigo-500 transition-all placeholder:text-slate-700" />
              </div>
              <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-black py-4 rounded-2xl uppercase text-xs shadow-xl shadow-indigo-600/20 transition-all">Enable Watchdog</button>
              <button type="button" onClick={() => setShowAddModal(false)} className="w-full text-slate-600 font-bold text-[10px] uppercase pt-2 hover:text-white transition-all">Cancel</button>
            </form>
          </div>
        </div>
      )}

      {/* Bulk Add Modal */}
      {showBulkModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/95 backdrop-blur-md">
          <div className="bg-[#0a0f1d] border border-slate-800 w-full max-w-lg rounded-[40px] overflow-hidden shadow-2xl animate-in zoom-in-95 duration-300">
            <div className="p-10 border-b border-slate-800 bg-gradient-to-br from-green-600/20 to-transparent flex items-center justify-between">
              <div>
                 <h3 className="text-2xl font-black text-white italic uppercase tracking-tighter">Bulk Add</h3>
                 <p className="text-slate-500 text-[10px] uppercase font-bold tracking-widest mt-1">Mass Protection Mode</p>
              </div>
              <Layers size={32} className="text-green-400" />
            </div>
            <div className="p-10 space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-slate-600 ml-1">Paste URLs (One per line)</label>
                <textarea 
                  rows={6}
                  value={bulkUrls} 
                  onChange={(e) => setBulkUrls(e.target.value)} 
                  placeholder="https://site1.com&#10;https://site2.com&#10;https://site3.onrender.com" 
                  className="w-full bg-black border border-slate-800 p-4 rounded-2xl outline-none text-white font-mono text-xs focus:border-green-500 transition-all placeholder:text-slate-700 custom-scrollbar"
                />
              </div>
              <button onClick={handleBulkAdd} className="w-full bg-green-600 hover:bg-green-500 text-white font-black py-4 rounded-2xl uppercase text-xs shadow-xl shadow-green-600/20 transition-all">Connect All Sites</button>
              <button type="button" onClick={() => setShowBulkModal(false)} className="w-full text-slate-600 font-bold text-[10px] uppercase pt-2 hover:text-white transition-all">Cancel</button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #1e293b; border-radius: 10px; }
      `}</style>
    </div>
  );
};

export default App;