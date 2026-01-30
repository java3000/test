
import React from 'react';
import { TILE_SIZE } from '../constants';
import { EmployeeState } from '../types';

interface EmployeeSpriteProps {
  id: string;
  x: number; 
  y: number; 
  name: string;
  role: string;
  isMoving: boolean;
  state: EmployeeState;
  thirst: number;
  hunger: number;
  energy: number;
  stress: number;
  level: number;
  happiness: number;
  isSelected?: boolean;
}

const getEmployeeEmoji = (id: string) => {
  const charCodeSum = id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return charCodeSum % 2 === 0 ? '🧍‍♂️' : '🧍‍♀️';
};

const EmployeeSprite: React.FC<EmployeeSpriteProps> = ({ id, x, y, name, role, isMoving, state, thirst, hunger, energy, stress, level, happiness, isSelected }) => {
  const screenX = (x - y) * (TILE_SIZE / 2);
  const screenY = (x + y) * (TILE_SIZE / 4);

  const bobClass = isMoving ? 'animate-walk-bob' : 'animate-idle-bob';
  const emoji = getEmployeeEmoji(id);
  
  const isThirsty = thirst > 70;
  const isHungry = hunger > 70;
  const isTired = energy < 30;
  const isStressed = stress > 60;
  const isBurnedOut = state === 'BURNOUT';

  const getHappinessIcon = () => {
    if (happiness > 80) return '😊';
    if (happiness > 40) return '😐';
    if (happiness > 15) return '😟';
    return '😡';
  };

  const getStatusIcon = () => {
    if (isBurnedOut) return { icon: '🔥', color: '#ef4444' };
    if (isStressed) return { icon: '💢', color: '#ef4444' };
    if (isTired) return { icon: '💤', color: '#3b82f6' };
    if (isHungry) return { icon: '🥪', color: '#f59e0b' };
    if (isThirsty) return { icon: '🥤', color: '#0ea5e9' };
    if (state === 'WORKING') return { icon: '💼', color: '#22c55e' };
    return null;
  };

  const status = getStatusIcon();

  return (
    <g transform={`translate(${screenX}, ${screenY})`} className="pointer-events-none group">
      {isSelected && (
        <ellipse cx="0" cy={TILE_SIZE/8} rx={24} ry={12} fill="none" stroke="#a855f7" strokeWidth="2" strokeDasharray="4 2" className="animate-[spin_4s_linear_infinite]" />
      )}
      
      <ellipse cx="0" cy={TILE_SIZE / 8} rx={12} ry={6} fill="black" fillOpacity="0.2" />
      
      <g transform="translate(0, -10)" className={bobClass}>
        <text x="0" y="0" textAnchor="middle" dominantBaseline="middle" fontSize="28" className="select-none drop-shadow-md">{emoji}</text>

        {/* Level & Happiness Badges */}
        <g transform="translate(14, 8)">
          <circle r="7" fill="#a855f7" stroke="white" strokeWidth="1.5" className="drop-shadow-sm" />
          <text textAnchor="middle" dominantBaseline="middle" fill="white" fontSize="8" fontWeight="black" y="0.5">{level}</text>
        </g>
        <g transform="translate(-14, 8)">
          <text textAnchor="middle" dominantBaseline="middle" fontSize="12">{getHappinessIcon()}</text>
        </g>

        {/* Bars */}
        {(isSelected || isStressed || isTired || isHungry || isThirsty || isBurnedOut) && (
          <g transform="translate(-15, -35)">
            <rect width="30" height="3" rx="1" fill="#111" />
            <rect width={(stress / 100) * 30} height="3" rx="1" fill={stress > 80 ? '#ef4444' : '#a855f7'} />
            <rect y="4" width="30" height="3" rx="1" fill="#111" />
            <rect y="4" width={(energy / 100) * 30} height="3" rx="1" fill={energy < 20 ? '#ef4444' : '#22c55e'} />
          </g>
        )}

        {status && (
          <g transform="translate(18, -22)" className="animate-slow-bounce">
            <path d="M -10,-10 H 10 A 2,2 0 0 1 12,-8 V 8 A 2,2 0 0 1 10,10 H -10 A 2,2 0 0 1 -12,8 V -8 A 2,2 0 0 1 -10,-10 Z" fill="white" stroke={status.color} strokeWidth="1.5" />
            <path d="M -5,10 L -8,14 L -2,10" fill="white" stroke={status.color} strokeWidth="1" />
            <text textAnchor="middle" dominantBaseline="middle" fontSize="12" y="1">{status.icon}</text>
          </g>
        )}
        
        <g transform="translate(0, -45)" className="opacity-0 group-hover:opacity-100 transition-opacity duration-200">
           <rect x="-35" y="-8" width="70" height="16" rx="4" fill="rgba(0,0,0,0.8)" />
           <text textAnchor="middle" fill="white" fontSize="9" fontWeight="800" className="jetbrains uppercase tracking-tighter">{name}</text>
        </g>
      </g>
    </g>
  );
};

export default EmployeeSprite;