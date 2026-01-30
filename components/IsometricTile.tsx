
import React from 'react';
import { TILE_SIZE } from '../constants';

interface IsometricTileProps {
  x: number;
  y: number;
  isHovered?: boolean;
  isSelected?: boolean;
  onClick?: () => void;
}

const IsometricTile: React.FC<IsometricTileProps> = ({ x, y, isHovered, isSelected, onClick }) => {
  const screenX = (x - y) * (TILE_SIZE / 2);
  const screenY = (x + y) * (TILE_SIZE / 4);

  let fillColor = '#2a2a2a';
  if (isHovered) fillColor = '#3a3a3a';
  if (isSelected) fillColor = '#3b82f644';

  return (
    <g 
      transform={`translate(${screenX}, ${screenY})`} 
      onClick={onClick}
      className="cursor-pointer group"
    >
      <polygon
        points={`0,0 ${TILE_SIZE / 2},${TILE_SIZE / 4} 0,${TILE_SIZE / 2} ${-TILE_SIZE / 2},${TILE_SIZE / 4}`}
        fill={fillColor}
        stroke={isSelected ? '#3b82f6' : '#1a1a1a'}
        strokeWidth={isSelected ? '2' : '1'}
        className="transition-all duration-200"
      />
    </g>
  );
};

export default IsometricTile;
