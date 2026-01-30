
import React, { useState, useEffect } from 'react';
import { ITEM_CONFIG, DISCIPLINE_ICONS, DISCIPLINE_COLORS, TRAIT_CONFIG } from '../constants';
import { ItemType, GameState, Contract, Discipline } from '../types';
import { 
  UserPlus, PlusCircle, Sparkles, ArrowUpCircle, Move, X, Briefcase, 
  LayoutGrid, Users, MapPin, CheckCircle2, Rocket, HeartPulse, 
  DollarSign, Smile, Brain, Clock, HelpCircle, Info, ShieldAlert,
  Zap, Wind, Moon, PiggyBank, Flame
} from 'lucide-react';

interface SidebarProps {
  gameState: GameState;
  selectedTile: { x: number, y: number } | null;
  onPurchaseItem: (type: ItemType) => void;
  onHireEmployee: () => void;
  onUpgradeItem: (id: string) => void;
  onMoveItem: (id: string) => void;
  onDeselect: () => void;
  onGetAdvice: () => void;
  onAcceptContract: (contract: Contract) => void;
  onSelectEmployee?: (x: number, y: number) => void;
  advice: any[];
  isAdviceLoading: boolean;
}

const Sidebar: React.FC<SidebarProps> = ({ 
  gameState, selectedTile, onPurchaseItem, onHireEmployee, onUpgradeItem, onMoveItem, onDeselect, onGetAdvice, onAcceptContract, onSelectEmployee, advice, isAdviceLoading
}) => {
  const [activeTab, setActiveTab] = useState<'ITEMS' | 'STAFF' | 'CONTRACTS' | 'HELP'>('ITEMS');
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(timer);
  }, []);

  const selectedItems = selectedTile ? gameState.items.filter(i => i.x === selectedTile.x && i.y === selectedTile.y) : [];
  const selectedEmps = selectedTile ? gameState.employees.filter(e => Math.round(e.posX) === selectedTile.x && Math.round(e.posY) === selectedTile.y) : [];
  const hasSelection = selectedItems.length > 0 || selectedEmps.length > 0;

  const renderStatBar = (label: string, value: number, color: string) => (
    <div className="space-y-1">
      <div className="flex justify-between text-[9px] uppercase font-bold text-gray-500">
        <span>{label}</span>
        <span>{Math.round(value)}%</span>
      </div>
      <div className="h-1.5 w-full bg-black/40 rounded-full overflow-hidden">
        <div className={`h-full transition-all duration-500 ${color}`} style={{ width: `${value}%` }} />
      </div>
    </div>
  );

  return (
    <div className="w-80 bg-[#252525] border-l border-[#3a3a3a] flex flex-col h-full shadow-2xl overflow-hidden">
      <div className="p-6 border-b border-[#3a3a3a] flex flex-col gap-4">
        <h2 className="text-xl font-bold text-blue-400 flex items-center gap-2 mb-1"><Sparkles size={20} /> Office HQ</h2>
        <div className="flex p-1 bg-[#1a1a1a] rounded-lg border border-[#333] overflow-x-auto no-scrollbar">
          <button onClick={() => setActiveTab('ITEMS')} className={`flex-1 py-1.5 px-2 rounded-md text-[9px] font-bold uppercase whitespace-nowrap ${activeTab === 'ITEMS' ? 'bg-blue-600 text-white' : 'text-gray-500'}`}>Build</button>
          <button onClick={() => setActiveTab('STAFF')} className={`flex-1 py-1.5 px-2 rounded-md text-[9px] font-bold uppercase whitespace-nowrap ${activeTab === 'STAFF' ? 'bg-blue-600 text-white' : 'text-gray-500'}`}>Staff</button>
          <button onClick={() => setActiveTab('CONTRACTS')} className={`flex-1 py-1.5 px-2 rounded-md text-[9px] font-bold uppercase whitespace-nowrap ${activeTab === 'CONTRACTS' ? 'bg-blue-600 text-white' : 'text-gray-500'}`}>Jobs</button>
          <button onClick={() => setActiveTab('HELP')} className={`flex-1 py-1.5 px-2 rounded-md text-[9px] font-bold uppercase whitespace-nowrap flex items-center justify-center gap-1 ${activeTab === 'HELP' ? 'bg-purple-600 text-white' : 'text-gray-500'}`}><HelpCircle size={10} />Guide</button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-8 no-scrollbar">
        {activeTab !== 'HELP' && (
          <section className="bg-gradient-to-br from-blue-900/40 to-indigo-900/40 border border-blue-500/30 p-4 rounded-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Brain size={16} className="text-blue-400" />
                <span className="text-[10px] font-black uppercase text-blue-400">Gemini Consultant</span>
              </div>
              <button onClick={() => onGetAdvice()} disabled={isAdviceLoading} className="p-1 hover:bg-white/10 rounded-full transition-colors disabled:opacity-50">
                <Rocket size={14} className={`${isAdviceLoading ? 'animate-bounce' : ''} text-blue-400`} />
              </button>
            </div>
            <div className="space-y-3">
              {isAdviceLoading ? (
                <div className="py-4 flex flex-col items-center gap-2">
                  <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
                  <span className="text-[9px] font-bold text-blue-300 animate-pulse uppercase">Scaling Synergy...</span>
                </div>
              ) : ( advice.map((tip, i) => (
                  <div key={i} className="bg-black/20 p-2.5 rounded-lg border border-white/5 animate-in fade-in slide-in-from-top-2">
                    <p className="text-[11px] text-gray-200 leading-tight italic">"{tip.tip}"</p>
                    <div className="mt-1.5 flex items-center justify-end"><span className="text-[8px] font-black px-1.5 py-0.5 rounded bg-blue-500 text-white uppercase tracking-wider">{tip.impact}</span></div>
                  </div>
                ))
              )}
            </div>
          </section>
        )}

        {hasSelection && activeTab !== 'HELP' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-[#333] pb-2">
              <div className="flex items-center gap-2 text-gray-400"><MapPin size={14} /><span className="text-[10px] uppercase font-bold jetbrains">{selectedTile?.x}, {selectedTile?.y}</span></div>
              <button onClick={onDeselect} className="text-gray-500 hover:text-white"><X size={18} /></button>
            </div>
            {selectedEmps.map(emp => (
              <section key={emp.id} className="bg-purple-900/20 border border-purple-500/30 p-4 rounded-xl space-y-4 animate-in slide-in-from-right-4">
                <div className="flex items-center gap-3"><div className="text-3xl">{emp.id === 'ceo' ? '👑' : '👤'}</div><div><h3 className="font-bold text-white">{emp.name}</h3><p className="text-[10px] text-purple-300 uppercase font-bold">{emp.role}</p></div></div>
                <div className="bg-purple-600/20 border border-purple-500/40 p-3 rounded-lg flex items-center gap-3"><div className="p-2 bg-purple-500 rounded-lg text-white">{TRAIT_CONFIG[emp.trait].icon}</div><div><div className="text-xs font-black uppercase text-purple-400">{TRAIT_CONFIG[emp.trait].name}</div><div className="text-[9px] text-gray-400 leading-tight">{TRAIT_CONFIG[emp.trait].description}</div></div></div>
                <div className="bg-black/20 p-3 rounded-lg space-y-3"><div className="flex items-center gap-2 text-[10px] font-bold text-gray-400 mb-1 border-b border-white/5 pb-1"><HeartPulse size={12} /> VITALS</div>{renderStatBar("Happiness", emp.happiness, "bg-pink-500")}{renderStatBar("Energy", emp.energy, "bg-green-500")}{renderStatBar("Stress", emp.stress, emp.stress > 70 ? "bg-red-500" : "bg-purple-500")}</div>
                <div className="grid grid-cols-2 gap-2 text-[10px] jetbrains"><div className="bg-black/20 p-2 rounded flex items-center gap-2 text-white font-bold"><DollarSign size={12} className="text-green-500"/> ${emp.salary}/min</div><div className="bg-black/20 p-2 rounded text-white font-bold text-center">LVL {emp.level}</div></div>
              </section>
            ))}
            {selectedItems.map(item => (
              <section key={item.id} className="bg-blue-900/20 border border-blue-500/30 p-4 rounded-xl space-y-4">
                <div className="flex items-center gap-3"><div className="text-3xl">{ITEM_CONFIG[item.type].emoji}</div><div><h3 className="font-bold text-white">{ITEM_CONFIG[item.type].name}</h3><p className="text-[10px] text-blue-300 uppercase font-bold">Level {item.level}</p></div></div>
                <div className="grid grid-cols-2 gap-2"><button onClick={() => onUpgradeItem(item.id)} className="flex flex-col items-center p-3 rounded-lg bg-blue-600 gap-1"><ArrowUpCircle size={20}/><span className="text-[10px] font-bold">UPGRADE</span></button><button onClick={() => onMoveItem(item.id)} className="flex flex-col items-center p-3 rounded-lg bg-[#333] gap-1"><Move size={20}/><span className="text-[10px] font-bold">MOVE</span></button></div>
              </section>
            ))}
          </div>
        )}

        {activeTab === 'ITEMS' && (
          <section><h3 className="text-xs font-black uppercase text-gray-500 mb-4 tracking-widest">Office Catalog</h3><div className="space-y-3">{(Object.keys(ITEM_CONFIG) as ItemType[]).map(type => { const config = ITEM_CONFIG[type]; return ( <button key={type} onClick={() => onPurchaseItem(type)} className="w-full flex items-center gap-3 p-3 rounded-xl bg-[#1a1a1a] border border-[#333] hover:border-blue-500 transition-all text-left group"><div className="p-2 rounded bg-[#222] text-blue-400">{config.emoji}</div><div className="flex-1"><div className="text-xs font-bold text-gray-200">{config.name}</div><div className="text-[10px] text-gray-500 jetbrains">${config.baseCost}</div></div><PlusCircle size={18} className="text-gray-700 group-hover:text-blue-500" /></button> ); })}</div></section>
        )}

        {activeTab === 'STAFF' && (
          <section className="space-y-4"><h3 className="text-xs font-black uppercase text-gray-500 tracking-widest">Team</h3>{gameState.employees.map(emp => ( <div key={emp.id} onClick={() => onSelectEmployee?.(Math.round(emp.posX), Math.round(emp.posY))} className="bg-[#1a1a1a] p-3 rounded-xl border border-[#333] flex items-center gap-3 cursor-pointer hover:border-blue-500/50 hover:bg-[#222] transition-all group active:scale-[0.98]"><div className="text-2xl group-hover:scale-110 transition-transform">{emp.id === 'ceo' ? '👑' : '👤'}</div><div className="flex-1"><div className="text-xs font-bold group-hover:text-blue-400 transition-colors">{emp.name}</div><div className="text-[10px] text-gray-500">LVL {emp.level} • {TRAIT_CONFIG[emp.trait].name}</div></div><div className={`text-[9px] font-bold px-2 py-0.5 rounded uppercase ${emp.state === 'BURNOUT' ? 'bg-red-500/20 text-red-500' : 'bg-blue-500/10 text-blue-500'}`}>{emp.state}</div></div> ))}<button onClick={onHireEmployee} className="w-full p-4 rounded-xl bg-blue-600 hover:bg-blue-700 font-bold flex items-center justify-between shadow-lg transition-all"><div className="flex items-center gap-2"><UserPlus size={20}/>Hire Agent</div><span className="text-xs jetbrains">$500</span></button></section>
        )}

        {activeTab === 'CONTRACTS' && (
          <section className="space-y-4">
             {gameState.activeContract ? (
                <div className="bg-gradient-to-br from-pink-900/30 to-blue-900/30 border border-pink-500/30 p-4 rounded-2xl space-y-4 relative overflow-hidden animate-pulse-subtle">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2"><Rocket size={14} className="text-pink-400"/><span className="text-[10px] font-black uppercase text-pink-400">ACTIVE PROJECT</span></div>
                    {gameState.activeContract.deadlineTimestamp && (
                      <div className={`flex items-center gap-1 text-[10px] font-black ${gameState.activeContract.deadlineTimestamp - now < 10000 ? 'text-red-500 animate-pulse' : 'text-gray-400'}`}>
                        <Clock size={12} />
                        {Math.max(0, Math.floor((gameState.activeContract.deadlineTimestamp - now) / 1000))}s
                      </div>
                    )}
                  </div>
                  <h4 className="font-black text-white">{gameState.activeContract.title}</h4>
                  {Object.keys(gameState.activeContract.requirements).map(k => {
                    const discipline = k as Discipline;
                    const req = gameState.activeContract!.requirements[discipline];
                    if (req <= 0) return null;
                    const prog = (gameState.activeContract!.progress[discipline] / req) * 100;
                    return (
                      <div key={k} className="space-y-1">
                        <div className="flex justify-between text-[9px] font-black" style={{color: DISCIPLINE_COLORS[discipline]}}><span>{k}</span><span>{Math.floor(prog)}%</span></div>
                        <div className="h-1 bg-black/40 rounded-full overflow-hidden"><div className="h-full transition-all" style={{width: `${prog}%`, backgroundColor: DISCIPLINE_COLORS[discipline]}}/></div>
                      </div>
                    );
                  })}
                  <div className="text-[8px] text-gray-500 text-right uppercase font-black italic">Failure Penalty: -$500</div>
                </div>
             ) : (
                gameState.availableContracts.length === 0 ? (
                  <div className="text-center py-12 space-y-4">
                    <div className="bg-white/5 w-12 h-12 rounded-full flex items-center justify-center mx-auto text-gray-600"><Briefcase size={24}/></div>
                    <p className="text-xs text-gray-500 font-bold uppercase tracking-widest">Waiting for tenders...</p>
                  </div>
                ) : (
                  gameState.availableContracts.map(c => (
                    <div key={c.id} className="bg-[#1a1a1a] p-4 rounded-xl border border-[#333] hover:border-pink-500/50 transition-all space-y-2 group">
                      <div className="flex justify-between items-start">
                        <h4 className="font-bold group-hover:text-pink-400 transition-colors">{c.title}</h4>
                        <div className="flex items-center gap-1 text-[9px] text-gray-500 font-black"><Clock size={10}/> {(c.totalDuration || 0) / 1000}s</div>
                      </div>
                      <div className="flex items-center gap-1 text-[10px] text-green-400 font-bold"><DollarSign size={10}/>{c.reward} REWARD</div>
                      <button onClick={() => onAcceptContract(c)} className="w-full py-2 bg-[#2a2a2a] hover:bg-pink-600 text-[10px] font-black rounded-lg transition-colors">ACCEPT CONTRACT</button>
                    </div>
                  ))
                )
             )}
          </section>
        )}

        {activeTab === 'HELP' && (
          <section className="space-y-8 animate-in fade-in slide-in-from-bottom-4">
            <div className="space-y-4">
              <h3 className="text-sm font-black text-purple-400 flex items-center gap-2 uppercase tracking-widest border-b border-purple-500/20 pb-2"><Info size={16} /> How to Play</h3>
              <div className="space-y-4 text-[11px] text-gray-400 leading-relaxed">
                <div className="flex gap-3">
                  <div className="bg-purple-500/20 p-2 h-fit rounded text-purple-400">1</div>
                  <p><b className="text-white">Build:</b> Place workstations and facilities. Items generate <span className="text-green-400 font-bold">Passive Income</span> and provide needs for your staff.</p>
                </div>
                <div className="flex gap-3">
                  <div className="bg-purple-500/20 p-2 h-fit rounded text-purple-400">2</div>
                  <p><b className="text-white">Hire:</b> Recruit agents. Each agent has a <span className="text-blue-400 font-bold">Trait</span> that significantly alters their behavior and productivity.</p>
                </div>
                <div className="flex gap-3">
                  <div className="bg-purple-500/20 p-2 h-fit rounded text-purple-400">3</div>
                  <p><b className="text-white">Fulfill:</b> Accept contracts in the <b className="text-white">Jobs</b> tab. Workers generate points for <span className="text-blue-500">CODE</span>, <span className="text-pink-500">DESIGN</span>, and <span className="text-yellow-500">CREATIVE</span> only while assigned to a project.</p>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-sm font-black text-red-400 flex items-center gap-2 uppercase tracking-widest border-b border-red-500/20 pb-2"><ShieldAlert size={16} /> Risks & Penalties</h3>
              <div className="bg-red-900/10 border border-red-500/30 p-3 rounded-lg space-y-2">
                <p className="text-[10px] font-bold text-red-400 uppercase flex items-center gap-2"><Clock size={12} /> Deadlines</p>
                <p className="text-[11px] text-gray-400 leading-tight">Missing a contract deadline incurs an immediate <span className="text-white font-bold">$500 fine</span>. Ensure your team is focused and energized before starting big jobs!</p>
              </div>
              <div className="bg-orange-900/10 border border-orange-500/30 p-3 rounded-lg space-y-2">
                <p className="text-[10px] font-bold text-orange-400 uppercase flex items-center gap-2"><Flame size={12} /> Burnout</p>
                <p className="text-[11px] text-gray-400 leading-tight">If an agent's <b className="text-white">Happiness</b> drops to 0%, they enter <b className="text-red-500">Burnout</b>. They will stop working entirely until they rest.</p>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-sm font-black text-blue-400 flex items-center gap-2 uppercase tracking-widest border-b border-blue-500/20 pb-2"><Users size={16} /> Trait Reference</h3>
              <div className="grid grid-cols-1 gap-2">
                <div className="bg-white/5 p-2 rounded flex gap-3 items-center">
                  <Zap size={16} className="text-yellow-400 shrink-0"/>
                  <div><div className="text-[10px] font-bold text-white uppercase">Caffeine Addict</div><div className="text-[9px] text-gray-500 leading-tight">1.2x productivity, but thirst depletes 2x faster.</div></div>
                </div>
                <div className="bg-white/5 p-2 rounded flex gap-3 items-center">
                  <Wind size={16} className="text-cyan-400 shrink-0"/>
                  <div><div className="text-[10px] font-bold text-white uppercase">Zen Master</div><div className="text-[9px] text-gray-500 leading-tight">Stress accumulates at 0.5x speed. Calm and steady.</div></div>
                </div>
                <div className="bg-white/5 p-2 rounded flex gap-3 items-center">
                  <Brain size={16} className="text-purple-400 shrink-0"/>
                  <div><div className="text-[10px] font-bold text-white uppercase">Fast Learner</div><div className="text-[9px] text-gray-500 leading-tight">Gains XP 1.25x faster. Reaches high levels quickly.</div></div>
                </div>
                <div className="bg-white/5 p-2 rounded flex gap-3 items-center">
                   <Moon size={16} className="text-indigo-400 shrink-0"/>
                   <div><div className="text-[10px] font-bold text-white uppercase">Night Owl</div><div className="text-[9px] text-gray-500 leading-tight">Energy depletes slower, but works better alone.</div></div>
                </div>
                <div className="bg-white/5 p-2 rounded flex gap-3 items-center">
                   <PiggyBank size={16} className="text-green-400 shrink-0"/>
                   <div><div className="text-[10px] font-bold text-white uppercase">Frugal</div><div className="text-[9px] text-gray-500 leading-tight">Lower salary demands. Great for early-game growth.</div></div>
                </div>
              </div>
            </div>
            
            <div className="text-center pb-6">
               <p className="text-[9px] font-bold text-gray-600 uppercase tracking-[0.2em]">Management Handbook v1.4</p>
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

export default Sidebar;
