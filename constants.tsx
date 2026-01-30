
import React from 'react';
import { 
  Monitor, 
  Coffee, 
  Leaf, 
  Droplets, 
  Database,
  ShoppingCart,
  Dribbble,
  Armchair,
  Code,
  Palette,
  Megaphone,
  Zap,
  Wind,
  Brain,
  Moon,
  PiggyBank,
  Flame
} from 'lucide-react';
import { ItemType, Discipline, TraitType } from './types';

export const TILE_SIZE = 64;
export const GRID_SIZE = 10;

export const TRAIT_CONFIG: Record<TraitType, { name: string; description: string; icon: React.ReactNode }> = {
  CAFFEINE_ADDICT: { name: 'Caffeine Addict', description: 'Faster work, but gets thirsty twice as fast.', icon: <Zap size={14} /> },
  ZEN_MASTER: { name: 'Zen Master', description: 'Stress builds up 50% slower.', icon: <Wind size={14} /> },
  FAST_LEARNER: { name: 'Fast Learner', description: 'Gains XP 25% faster.', icon: <Brain size={14} /> },
  NIGHT_OWL: { name: 'Night Owl', description: 'Energy lasts longer but works slower in morning.', icon: <Moon size={14} /> },
  FRUGAL: { name: 'Frugal', description: 'Accepts 20% lower salary.', icon: <PiggyBank size={14} /> },
  WORKAHOLIC: { name: 'Workaholic', description: 'Never burns out, but stress impacts health more.', icon: <Flame size={14} /> }
};

export const DISCIPLINE_ICONS: Record<Discipline, React.ReactNode> = {
  CODE: <Code size={14} />,
  DESIGN: <Palette size={14} />,
  CREATIVE: <Megaphone size={14} />
};

export const DISCIPLINE_COLORS: Record<Discipline, string> = {
  CODE: '#3b82f6',
  DESIGN: '#ec4899',
  CREATIVE: '#eab308'
};

export const ITEM_CONFIG: Record<ItemType, { 
  name: string; 
  baseCost: number; 
  productivity: number; 
  icon: React.ReactNode;
  emoji: string;
  color: string;
}> = {
  DESK: { 
    name: 'Workstation', 
    baseCost: 100, 
    productivity: 5, 
    icon: <Monitor size={24} />,
    emoji: '🖥️',
    color: '#3b82f6'
  },
  COFFEE_MACHINE: { 
    name: 'Espresso Maker', 
    baseCost: 250, 
    productivity: 3, 
    icon: <Coffee size={24} />,
    emoji: '☕',
    color: '#8b4513'
  },
  PLANT: { 
    name: 'Monstera', 
    baseCost: 50, 
    productivity: 1, 
    icon: <Leaf size={24} />,
    emoji: '🪴',
    color: '#22c55e'
  },
  WATER_COOLER: { 
    name: 'Water Cooler', 
    baseCost: 150, 
    productivity: 4, 
    icon: <Droplets size={24} />,
    emoji: '🥤',
    color: '#0ea5e9'
  },
  SERVER: { 
    name: 'Server Rack', 
    baseCost: 1200, 
    productivity: 35, 
    icon: <Database size={24} />,
    emoji: '🗄️',
    color: '#ef4444'
  },
  VENDING_MACHINE: {
    name: 'Vending Machine',
    baseCost: 600,
    productivity: 15,
    icon: <ShoppingCart size={24} />,
    emoji: '🍫',
    color: '#f59e0b'
  },
  PING_PONG: {
    name: 'Ping Pong Table',
    baseCost: 2000,
    productivity: 10,
    icon: <Dribbble size={24} />,
    emoji: '🏓',
    color: '#10b981'
  },
  SOFA: {
    name: 'Executive Sofa',
    baseCost: 800,
    productivity: 8,
    icon: <Armchair size={24} />,
    emoji: '🛋️',
    color: '#a855f7'
  }
};

export const ROLE_DISCIPLINES: Record<string, Discipline> = {
  'Junior Developer': 'CODE',
  'UI/UX Designer': 'DESIGN',
  'Marketing Guru': 'CREATIVE',
  'QA Specialist': 'CODE',
  'Data Scientist': 'CODE',
  'Product Manager': 'DESIGN',
  'Founder': 'CODE'
};

export const ROLES = Object.keys(ROLE_DISCIPLINES).filter(r => r !== 'Founder');

export const NAMES = [
  'Alex', 'Jordan', 'Casey', 'Robin', 'Skyler', 'Morgan', 'Taylor', 'Quinn', 'Charlie', 'Riley'
];
