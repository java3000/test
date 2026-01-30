
export type ItemType = 'DESK' | 'COFFEE_MACHINE' | 'PLANT' | 'WATER_COOLER' | 'SERVER' | 'VENDING_MACHINE' | 'PING_PONG' | 'SOFA';

export type Discipline = 'DESIGN' | 'CODE' | 'CREATIVE';

export type TraitType = 'CAFFEINE_ADDICT' | 'ZEN_MASTER' | 'FAST_LEARNER' | 'NIGHT_OWL' | 'FRUGAL' | 'WORKAHOLIC';

export interface OfficeItem {
  id: string;
  type: ItemType;
  x: number;
  y: number;
  level: number;
}

export type EmployeeState = 'IDLE' | 'WORKING' | 'WALKING' | 'THIRSTY' | 'HUNGRY' | 'RESTING' | 'BURNOUT';

export interface Employee {
  id: string;
  name: string;
  role: string;
  trait: TraitType;
  efficiency: number;
  assignedDeskId: string | null;
  happiness: number; // Calculated 0-100
  salary: number;
  thirst: number; 
  hunger: number; 
  energy: number; 
  stress: number; 
  level: number;
  xp: number;
  nextLevelXp: number;
  posX: number;
  posY: number;
  targetX: number;
  targetY: number;
  state: EmployeeState;
}

export interface FloatingPoint {
  id: string;
  x: number;
  y: number;
  type: Discipline | 'LEVEL_UP' | 'MONEY';
  startTime: number;
  text?: string;
}

export interface Contract {
  id: string;
  title: string;
  description: string;
  reward: number;
  requirements: Record<Discipline, number>;
  progress: Record<Discipline, number>;
  deadlineTimestamp?: number;
  totalDuration?: number; // In milliseconds
}

export interface GameState {
  money: number;
  totalRevenue: number;
  reputation: number;
  items: OfficeItem[];
  employees: Employee[];
  lastUpdate: number;
  activeContract: Contract | null;
  availableContracts: Contract[];
  lastPayday: number;
  floatingPoints: FloatingPoint[];
}
