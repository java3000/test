
import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { GameState, OfficeItem, Employee, ItemType, Contract, Discipline, FloatingPoint, EmployeeState, TraitType } from './types';
import { TILE_SIZE, GRID_SIZE, ITEM_CONFIG, ROLES, NAMES, ROLE_DISCIPLINES, DISCIPLINE_COLORS, TRAIT_CONFIG } from './constants';
import IsometricTile from './components/IsometricTile';
import EmployeeSprite from './components/EmployeeSprite';
import Sidebar from './components/Sidebar';
import { getBusinessAdvice } from './services/geminiService';
import { TrendingUp, Wallet, Briefcase, CheckCircle2, Bell, AlertTriangle } from 'lucide-react';

const INITIAL_STATE: GameState = {
  money: 500,
  totalRevenue: 500,
  reputation: 1,
  items: [
    { id: 'start-desk', type: 'DESK', x: 2, y: 2, level: 1 }
  ],
  employees: [
    { 
      id: 'ceo', 
      name: 'CEO Jordan', 
      role: 'Founder', 
      trait: 'WORKAHOLIC',
      efficiency: 1.2, 
      assignedDeskId: 'start-desk', 
      happiness: 100, 
      salary: 100,
      thirst: 0,
      hunger: 0,
      energy: 100,
      stress: 0,
      level: 1,
      xp: 0,
      nextLevelXp: 100,
      posX: 2, posY: 2,
      targetX: 2, targetY: 2,
      state: 'WORKING'
    }
  ],
  lastUpdate: Date.now(),
  activeContract: null,
  availableContracts: [],
  lastPayday: Date.now(),
  floatingPoints: []
};

const STAT_THRESHOLD = 80;
const DEPLETION_RATES = { thirst: 4, hunger: 3, energy: 2.5, energyIdle: 1 };
const XP_PER_SECOND = 15;
const POINT_GENERATION_BASE = 10;
const FLOATING_POINT_LIFETIME = 1500;
const PAY_CYCLE_MS = 60000;
const REVENUE_VISUAL_INTERVAL = 3.0; 
const CONTRACT_GEN_INTERVAL = 20.0; 
const FAILURE_PENALTY = 500;

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>(INITIAL_STATE);
  const [hoveredTile, setHoveredTile] = useState<{ x: number, y: number } | null>(null);
  const [zoom, setZoom] = useState(1.0);
  const [selectedTile, setSelectedTile] = useState<{ x: number, y: number } | null>(null);
  const [placementMode, setPlacementMode] = useState<{ type: 'PURCHASE'; itemType: ItemType } | { type: 'MOVE'; itemId: string } | null>(null);
  const [lastNotification, setLastNotification] = useState<{ title: string, reward?: number, type?: 'CONTRACT' | 'PAYDAY' | 'NEW_JOB' | 'FAILURE' } | null>(null);
  const [advice, setAdvice] = useState<any[]>([
    { tip: "Fast learners reach senior levels quickly.", impact: "Growth" },
    { tip: "Burnout happens when happiness hits zero.", impact: "Risk" }
  ]);
  const [isAdviceLoading, setIsAdviceLoading] = useState(false);
  const gameLoopRef = useRef<number>(0);
  const pointSpawnTimerRef = useRef<Record<string, number>>({});
  const revenueVisualTimerRef = useRef<number>(0);
  const contractGenTimerRef = useRef<number>(0);

  const generateRandomContract = (reputation: number): Contract => {
    const prefixes = ['Global', 'Stealth', 'Hyper', 'Cloud', 'Social', 'Crypto', 'AI', 'Green'];
    const suffixes = ['Redesign', 'Migration', 'Platform', 'Campaign', 'App', 'Core', 'V2', 'SaaS'];
    const title = `${prefixes[Math.floor(Math.random() * prefixes.length)]} ${suffixes[Math.floor(Math.random() * suffixes.length)]}`;
    
    const difficultyMult = 100 + (reputation * 50);
    const codeReq = Math.floor(Math.random() * difficultyMult);
    const designReq = Math.floor(Math.random() * difficultyMult);
    const creativeReq = Math.floor(Math.random() * difficultyMult);
    
    const totalPoints = codeReq + designReq + creativeReq;
    const reward = Math.floor(totalPoints * (1.5 + Math.random()));
    
    // Deadline calculation: Base 45s + scaled time based on requirements
    const durationSeconds = 45 + Math.floor(totalPoints / 12);

    return {
      id: Math.random().toString(36).substr(2, 9),
      title,
      description: `A challenging project requiring diverse skills.`,
      reward,
      requirements: { CODE: codeReq, DESIGN: designReq, CREATIVE: creativeReq },
      progress: { CODE: 0, DESIGN: 0, CREATIVE: 0 },
      totalDuration: durationSeconds * 1000
    };
  };

  useEffect(() => {
    if (lastNotification) {
      const timer = setTimeout(() => setLastNotification(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [lastNotification]);

  const calculatePassiveIncome = useCallback((state: GameState) => {
    let itemIncome = 0;
    state.items.forEach(item => {
      itemIncome += ITEM_CONFIG[item.type].productivity * item.level;
    });
    let employeeIncome = 0;
    state.employees.forEach(emp => {
      const happinessMult = emp.happiness / 100;
      const atWork = emp.state === 'WORKING';
      const levelBonus = 1 + (emp.level - 1) * 0.2;
      employeeIncome += (emp.efficiency * levelBonus * (atWork ? 15 : 2)) * happinessMult;
    });
    return itemIncome + employeeIncome;
  }, []);

  useEffect(() => {
    const tick = () => {
      const now = Date.now();
      
      setGameState(prev => {
        const deltaTime = (now - prev.lastUpdate) / 1000;
        const income = calculatePassiveIncome(prev);
        const disciplineContribution: Record<Discipline, number> = { CODE: 0, DESIGN: 0, CREATIVE: 0 };
        const newFloatingPoints: FloatingPoint[] = [];

        let currentMoney = prev.money + income * deltaTime;
        let lastPayday = prev.lastPayday;
        
        // 1. Income Visualization
        revenueVisualTimerRef.current += deltaTime;
        if (revenueVisualTimerRef.current >= REVENUE_VISUAL_INTERVAL && income > 0) {
          revenueVisualTimerRef.current = 0;
          const workers = prev.employees.filter(e => e.state === 'WORKING');
          const source = workers.length > 0 ? workers[Math.floor(Math.random() * workers.length)] : prev.employees[0];
          if (source) {
            newFloatingPoints.push({
              id: `money-${Math.random()}`,
              x: source.posX, y: source.posY,
              type: 'MONEY', startTime: now,
              text: `+$${Math.floor(income * REVENUE_VISUAL_INTERVAL)}`
            });
          }
        }

        // 2. Contract Generation
        contractGenTimerRef.current += deltaTime;
        let availableContracts = [...prev.availableContracts];
        if (contractGenTimerRef.current >= CONTRACT_GEN_INTERVAL) {
          contractGenTimerRef.current = 0;
          if (availableContracts.length < 3) {
            const newContract = generateRandomContract(prev.reputation);
            availableContracts.push(newContract);
            setLastNotification({ title: 'New Project Tender!', type: 'NEW_JOB' });
          }
        }

        // 3. Payroll
        if (now - prev.lastPayday >= PAY_CYCLE_MS) {
          const totalSalaries = prev.employees.reduce((acc, e) => acc + e.salary, 0);
          currentMoney -= totalSalaries;
          lastPayday = now;
          setLastNotification({ title: 'Salaries Paid', reward: totalSalaries, type: 'PAYDAY' });
        }

        // 4. Employee Loop
        const updatedEmployees = prev.employees.map(emp => {
          let { posX, posY, targetX, targetY, state, thirst, hunger, energy, stress, xp, level, nextLevelXp, salary, efficiency } = emp;
          const trait = emp.trait;
          const thirstMult = trait === 'CAFFEINE_ADDICT' ? 2.0 : 1.0;
          const stressMult = trait === 'ZEN_MASTER' ? 0.5 : 1.0;
          const xpMult = trait === 'FAST_LEARNER' ? 1.25 : 1.0;
          const efficiencyMult = trait === 'CAFFEINE_ADDICT' ? 1.2 : 1.0;

          thirst = Math.min(100, thirst + (DEPLETION_RATES.thirst * thirstMult) * deltaTime);
          hunger = Math.min(100, hunger + DEPLETION_RATES.hunger * deltaTime);
          
          if (state === 'WORKING') {
            energy = Math.max(0, energy - DEPLETION_RATES.energy * deltaTime);
            stress = Math.min(100, stress + (2 * stressMult) * deltaTime);
          } else {
            energy = Math.max(0, energy - DEPLETION_RATES.energyIdle * deltaTime);
            stress = Math.max(0, stress - 1.5 * deltaTime);
          }

          const needAvg = (thirst + hunger + (100 - energy)) / 3;
          const happiness = Math.max(0, 100 - (stress * 0.4 + needAvg * 0.6));

          if (happiness < 10 && trait !== 'WORKAHOLIC') state = 'BURNOUT';

          if (state === 'WORKING' && happiness > 10) {
            xp += (XP_PER_SECOND * xpMult) * deltaTime;
            if (xp >= nextLevelXp) {
              xp -= nextLevelXp;
              level += 1;
              nextLevelXp = Math.floor(nextLevelXp * 1.6);
              salary = Math.floor(salary * 1.25);
              efficiency += 0.1;
              newFloatingPoints.push({
                id: `lvl-${emp.id}-${level}`, x: posX, y: posY, type: 'LEVEL_UP', startTime: now, text: 'LEVEL UP!'
              });
            }

            if (prev.activeContract) {
              const discipline = ROLE_DISCIPLINES[emp.role] || 'CODE';
              const points = (POINT_GENERATION_BASE * efficiency * efficiencyMult * (happiness / 100)) * deltaTime;
              disciplineContribution[discipline] += points;

              pointSpawnTimerRef.current[emp.id] = (pointSpawnTimerRef.current[emp.id] || 0) + deltaTime;
              if (pointSpawnTimerRef.current[emp.id] >= 1.2) {
                pointSpawnTimerRef.current[emp.id] = 0;
                newFloatingPoints.push({
                  id: Math.random().toString(36).substr(2, 9),
                  x: posX, y: posY, type: discipline, startTime: now
                });
              }
            }
          }

          if (state !== 'WALKING') {
            const needsCritical = thirst > STAT_THRESHOLD || hunger > STAT_THRESHOLD || energy < 20;
            if (needsCritical || state === 'BURNOUT') {
              let targetType: ItemType = thirst > STAT_THRESHOLD ? 'WATER_COOLER' : hunger > STAT_THRESHOLD ? 'VENDING_MACHINE' : 'SOFA';
              const item = prev.items.find(i => i.type === targetType);
              if (item) { targetX = item.x; targetY = item.y; state = 'WALKING'; }
            } else if (state === 'IDLE' || Math.random() < 0.02) {
              const desk = prev.items.find(i => i.type === 'DESK');
              if (desk && Math.random() < 0.7) { targetX = desk.x; targetY = desk.y; state = 'WALKING'; }
              else { targetX = Math.floor(Math.random() * GRID_SIZE); targetY = Math.floor(Math.random() * GRID_SIZE); state = 'WALKING'; }
            }
          }

          if (state === 'WALKING') {
            const dx = targetX - posX, dy = targetY - posY;
            const dist = Math.sqrt(dx * dx + dy * dy);
            const moveStep = 1.5 * deltaTime;
            if (dist < moveStep || dist < 0.05) {
              posX = targetX; posY = targetY;
              const item = prev.items.find(i => i.x === targetX && i.y === targetY);
              if (item?.type === 'WATER_COOLER') { thirst = 0; state = 'THIRSTY'; }
              else if (item?.type === 'VENDING_MACHINE') { hunger = 0; state = 'HUNGRY'; }
              else if (item?.type === 'SOFA') { energy = 100; stress = Math.max(0, stress - 30); state = 'RESTING'; }
              else if (item?.type === 'DESK') state = 'WORKING';
              else state = 'IDLE';
            } else {
              posX += (dx / dist) * moveStep;
              posY += (dy / dist) * moveStep;
            }
          } else if (Math.random() < 0.05) {
             if (state !== 'WORKING' && state !== 'THIRSTY' && state !== 'HUNGRY' && state !== 'RESTING') state = 'IDLE';
          }

          posX = Math.max(0, Math.min(GRID_SIZE - 1, posX));
          posY = Math.max(0, Math.min(GRID_SIZE - 1, posY));

          return { ...emp, posX, posY, targetX, targetY, state, thirst, hunger, energy, stress, xp, level, nextLevelXp, happiness, salary, efficiency };
        });

        // 5. Contract Progress & Deadline Check
        let currentContract = prev.activeContract;
        if (currentContract) {
          // Check for failure
          if (currentContract.deadlineTimestamp && now > currentContract.deadlineTimestamp) {
            currentMoney -= FAILURE_PENALTY;
            setLastNotification({ title: 'Contract Failed!', reward: FAILURE_PENALTY, type: 'FAILURE' });
            currentContract = null;
          } else {
            const newProgress = {
              CODE: Math.min(currentContract.requirements.CODE, currentContract.progress.CODE + disciplineContribution.CODE),
              DESIGN: Math.min(currentContract.requirements.DESIGN, currentContract.progress.DESIGN + disciplineContribution.DESIGN),
              CREATIVE: Math.min(currentContract.requirements.CREATIVE, currentContract.progress.CREATIVE + disciplineContribution.CREATIVE)
            };
            if (Object.keys(newProgress).every(k => newProgress[k as Discipline] >= currentContract!.requirements[k as Discipline])) {
              currentMoney += currentContract.reward;
              setLastNotification({ title: currentContract.title, reward: currentContract.reward, type: 'CONTRACT' });
              newFloatingPoints.push({
                id: `payout-${currentContract.id}`, x: prev.employees[0].posX, y: prev.employees[0].posY,
                type: 'MONEY', startTime: now, text: `+$${currentContract.reward}!!!`
              });
              currentContract = null;
            } else {
              currentContract = { ...currentContract, progress: newProgress };
            }
          }
        }

        const filteredFloatingPoints = prev.floatingPoints.filter(p => now - p.startTime < FLOATING_POINT_LIFETIME);

        return { 
          ...prev, 
          money: currentMoney, 
          lastPayday, 
          employees: updatedEmployees, 
          activeContract: currentContract, 
          availableContracts,
          lastUpdate: now,
          floatingPoints: [...filteredFloatingPoints, ...newFloatingPoints]
        };
      });
      gameLoopRef.current = requestAnimationFrame(tick);
    };

    gameLoopRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(gameLoopRef.current);
  }, [calculatePassiveIncome]);

  const handleWheel = (e: React.WheelEvent) => setZoom(prev => Math.min(Math.max(prev - e.deltaY * 0.001, 0.4), 4.0));
  const getItemEmoji = (type: ItemType, id: string) => (type === 'PLANT' ? ['🌹', '🌷', '🌼'][id.length % 3] : ITEM_CONFIG[type].emoji);

  const handleTileClick = (x: number, y: number) => {
    if (placementMode) {
      if (placementMode.type === 'PURCHASE') {
        const occupied = gameState.items.some(i => i.x === x && i.y === y);
        if (!occupied && gameState.money >= ITEM_CONFIG[placementMode.itemType].baseCost) {
          const newItem = { id: Math.random().toString(36).substr(2, 9), type: placementMode.itemType, x, y, level: 1 };
          setGameState(prev => ({ ...prev, money: prev.money - ITEM_CONFIG[placementMode.itemType].baseCost, items: [...prev.items, newItem] }));
          setPlacementMode(null);
        }
      }
      return;
    }
    setSelectedTile(prev => prev?.x === x && prev?.y === y ? null : { x, y });
  };

  const sortedEntities = useMemo(() => {
    const items = gameState.items.map(item => ({ type: 'ITEM' as const, data: item, depth: item.x + item.y }));
    const emps = gameState.employees.map(emp => ({ type: 'EMP' as const, data: emp, depth: emp.posX + emp.posY }));
    return [...items, ...emps].sort((a, b) => a.depth - b.depth);
  }, [gameState.items, gameState.employees]);

  return (
    <div className="flex h-screen bg-[#111] select-none overflow-hidden text-white">
      <div className="fixed top-0 left-0 right-80 h-20 z-50 pointer-events-none flex items-center justify-center">
        <div className="bg-[#222]/90 backdrop-blur-md border border-[#333] px-8 py-3 rounded-full flex items-center gap-12 pointer-events-auto shadow-2xl">
          <div className="flex items-center gap-3"><Wallet size={20} className="text-green-400" /><div className="text-xl font-black text-green-400 jetbrains">${gameState.money.toLocaleString(undefined, { maximumFractionDigits: 0 })}</div></div>
          <div className="flex items-center gap-3"><TrendingUp size={20} className="text-blue-400" /><div className="text-xl font-black text-blue-400 jetbrains">+${calculatePassiveIncome(gameState).toFixed(1)}/s</div></div>
          <div className="flex items-center gap-3"><Briefcase size={20} className="text-pink-400" /><div className="text-xl font-black text-pink-400 jetbrains">{gameState.reputation} Rep</div></div>
        </div>
      </div>

      {lastNotification && (
        <div className={`fixed bottom-10 left-10 z-[100] animate-in fade-in slide-in-from-bottom-8`}>
          <div className={`${lastNotification.type === 'PAYDAY' ? 'bg-orange-600 border-orange-400' : lastNotification.type === 'NEW_JOB' ? 'bg-blue-600 border-blue-400' : lastNotification.type === 'FAILURE' ? 'bg-red-600 border-red-400' : 'bg-green-600 border-green-400'} px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-4 border-2`}>
            <div className="p-2 bg-white/20 rounded-lg">
              {lastNotification.type === 'NEW_JOB' ? <Bell className="text-white" size={24} /> : lastNotification.type === 'FAILURE' ? <AlertTriangle className="text-white" size={24} /> : <CheckCircle2 className="text-white" size={24} />}
            </div>
            <div>
              <div className="text-[10px] font-black uppercase tracking-widest text-white/70">{lastNotification.type === 'FAILURE' ? 'Project Overdue' : lastNotification.type}</div>
              <div className="text-white font-black text-lg">{lastNotification.title}</div>
              {lastNotification.reward && <div className="text-white/90 jetbrains text-xs">{ (lastNotification.type === 'PAYDAY' || lastNotification.type === 'FAILURE') ? '-' : '+'}${lastNotification.reward}</div>}
            </div>
          </div>
        </div>
      )}

      <main className="flex-1 relative flex items-center justify-center overflow-hidden cursor-crosshair" onWheel={handleWheel}>
        <svg viewBox={`-${GRID_SIZE * TILE_SIZE} -${GRID_SIZE * TILE_SIZE * 0.75} ${GRID_SIZE * TILE_SIZE * 2} ${GRID_SIZE * TILE_SIZE * 1.5}`} className="w-full h-full">
          <g transform={`scale(${zoom}) translate(0, -${(GRID_SIZE * TILE_SIZE) / 4})`}>
            {Array.from({ length: GRID_SIZE }).map((_, x) => Array.from({ length: GRID_SIZE }).map((_, y) => (
              <IsometricTile key={`f-${x}-${y}`} x={x} y={y} isHovered={hoveredTile?.x === x && hoveredTile?.y === y} isSelected={selectedTile?.x === x && selectedTile?.y === y} />
            )))}
            
            {sortedEntities.map(entity => {
              if (entity.type === 'ITEM') {
                const item = entity.data as OfficeItem;
                return (
                  <g key={`i-${item.id}`} transform={`translate(${(item.x - item.y) * (TILE_SIZE / 2)}, ${(item.x + item.y) * (TILE_SIZE / 4)})`}>
                    <text x="0" y="-10" textAnchor="middle" fontSize="28">{getItemEmoji(item.type, item.id)}</text>
                    <text x="12" y="-18" textAnchor="middle" fill="white" fontSize="8" fontWeight="bold">{item.level}</text>
                  </g>
                );
              } else {
                const emp = entity.data as Employee;
                return <EmployeeSprite key={`e-${emp.id}`} id={emp.id} x={emp.posX} y={emp.posY} name={emp.name} role={emp.role} isMoving={emp.state === 'WALKING'} state={emp.state} thirst={emp.thirst} hunger={emp.hunger} energy={emp.energy} stress={emp.stress} level={emp.level} happiness={emp.happiness} isSelected={selectedTile?.x === Math.round(emp.posX) && selectedTile?.y === Math.round(emp.posY)} />;
              }
            })}

            {gameState.floatingPoints.map(p => {
              const elapsed = Date.now() - p.startTime;
              const opacity = 1 - (elapsed / FLOATING_POINT_LIFETIME);
              const driftY = (elapsed / FLOATING_POINT_LIFETIME) * -60;
              const screenX = (p.x - p.y) * (TILE_SIZE / 2);
              const screenY = (p.x + p.y) * (TILE_SIZE / 4);
              if (p.type === 'LEVEL_UP') return <text key={p.id} x={screenX} y={screenY + driftY - 40} textAnchor="middle" fill="#a855f7" fontSize="14" fontWeight="black" opacity={opacity} className="jetbrains">{p.text}</text>;
              if (p.type === 'MONEY') return (
                <g key={p.id} transform={`translate(${screenX}, ${screenY + driftY})`} opacity={opacity}>
                  <circle r="10" fill="#222" stroke="#22c55e" strokeWidth="1.5" />
                  <text textAnchor="middle" dominantBaseline="middle" fontSize="12" y="1">💰</text>
                  <text x="14" y="2" textAnchor="start" fill="#22c55e" fontSize="12" fontWeight="black" className="jetbrains">{p.text}</text>
                </g>
              );
              return (
                <g key={p.id} transform={`translate(${screenX}, ${screenY + driftY})`} opacity={opacity}>
                  <circle r="8" fill="#111" stroke={DISCIPLINE_COLORS[p.type as Discipline]} strokeWidth="1" />
                  <text textAnchor="middle" fontSize="10" y="1">{p.type === 'CODE' ? '💻' : p.type === 'DESIGN' ? '🎨' : '📣'}</text>
                </g>
              );
            })}

            {placementMode?.type === 'PURCHASE' && hoveredTile && (
              <g transform={`translate(${(hoveredTile.x - hoveredTile.y) * (TILE_SIZE / 2)}, ${(hoveredTile.x + hoveredTile.y) * (TILE_SIZE / 4)})`} opacity="0.5">
                <text x="0" y="-10" textAnchor="middle" fontSize="28">{ITEM_CONFIG[placementMode.itemType].emoji}</text>
              </g>
            )}
            
            {Array.from({ length: GRID_SIZE }).map((_, x) => Array.from({ length: GRID_SIZE }).map((_, y) => (
              <polygon key={`h-${x}-${y}`} points={`0,0 ${TILE_SIZE / 2},${TILE_SIZE / 4} 0,${TILE_SIZE / 2} ${-TILE_SIZE / 2},${TILE_SIZE / 4}`} transform={`translate(${(x - y) * (TILE_SIZE / 2)}, ${(x + y) * (TILE_SIZE / 4)})`} fill="transparent" onMouseEnter={() => setHoveredTile({ x, y })} onMouseLeave={() => setHoveredTile(null)} onClick={() => handleTileClick(x, y)} className="cursor-pointer" />
            )))}
          </g>
        </svg>
      </main>

      <Sidebar 
        gameState={gameState} selectedTile={selectedTile} 
        onPurchaseItem={(type) => setPlacementMode({ type: 'PURCHASE', itemType: type })} 
        onHireEmployee={() => {
          if (gameState.money < 500) return;
          const traits: TraitType[] = ['CAFFEINE_ADDICT', 'ZEN_MASTER', 'FAST_LEARNER', 'NIGHT_OWL', 'FRUGAL', 'WORKAHOLIC'];
          const randomTrait = traits[Math.floor(Math.random() * traits.length)];
          const newEmp: Employee = { 
            id: Math.random().toString(36).substr(2, 9), name: NAMES[Math.floor(Math.random() * NAMES.length)], role: ROLES[Math.floor(Math.random() * ROLES.length)], trait: randomTrait, efficiency: 0.8 + Math.random() * 0.5, assignedDeskId: null, happiness: 100, salary: 150, thirst: 0, hunger: 0, energy: 100, stress: 0, level: 1, xp: 0, nextLevelXp: 100, posX: Math.floor(Math.random() * GRID_SIZE), posY: Math.floor(Math.random() * GRID_SIZE), targetX: Math.floor(Math.random() * GRID_SIZE), targetY: Math.floor(Math.random() * GRID_SIZE), state: 'WALKING' 
          };
          setGameState(prev => ({ ...prev, money: prev.money - 500, employees: [...prev.employees, newEmp], reputation: prev.reputation + 1 }));
        }} 
        onUpgradeItem={(id) => { setGameState(prev => ({ ...prev, money: prev.money - 200, items: prev.items.map(i => i.id === id ? { ...i, level: i.level + 1 } : i) })); }}
        onMoveItem={(id) => setPlacementMode({ type: 'MOVE', itemId: id })}
        onDeselect={() => setSelectedTile(null)}
        onGetAdvice={async () => { setIsAdviceLoading(true); const res = await getBusinessAdvice(gameState); setAdvice(res); setIsAdviceLoading(false); }}
        onAcceptContract={(c) => {
          const contractWithDeadline = { 
            ...c, 
            deadlineTimestamp: Date.now() + (c.totalDuration || 60000) 
          };
          setGameState(prev => ({ ...prev, activeContract: contractWithDeadline, availableContracts: prev.availableContracts.filter(ac => ac.id !== c.id) }));
        }}
        onSelectEmployee={(x, y) => setSelectedTile({ x, y })}
        advice={advice} isAdviceLoading={isAdviceLoading}
      />
    </div>
  );
};

export default App;
