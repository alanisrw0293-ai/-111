import * as THREE from 'three';
import { Coordinates3D, ParticleData, InstanceData } from './types';

// Constants
const TREE_HEIGHT = 20;
const TREE_RADIUS_BASE = 9;
const SCATTER_RADIUS = 30;

// Helper: Random point in sphere
const getRandomSpherePos = (radius: number): Coordinates3D => {
  const u = Math.random();
  const v = Math.random();
  const theta = 2 * Math.PI * u;
  const phi = Math.acos(2 * v - 1);
  const r = Math.cbrt(Math.random()) * radius;
  return {
    x: r * Math.sin(phi) * Math.cos(theta),
    y: r * Math.sin(phi) * Math.sin(theta),
    z: r * Math.cos(phi),
  };
};

// Helper: Point on a cone spiral (Christmas Tree shape)
const getTreePos = (t: number, maxRadius: number, height: number, spirals: number): Coordinates3D => {
  // t is 0 (base) to 1 (tip)
  const y = (t * height) - (height / 2); // Center Y around 0
  const radius = maxRadius * (1 - t);
  const angle = t * spirals * Math.PI * 2 + (Math.random() * 0.5); // Add jitter
  
  return {
    x: radius * Math.cos(angle),
    y: y,
    z: radius * Math.sin(angle)
  };
};

export const generateFoliage = (count: number): ParticleData[] => {
  const data: ParticleData[] = [];
  const emeraldColors = ['#044f2e', '#003b22', '#066139', '#022b1c', '#005c35'];
  const goldColors = ['#FFD700', '#FDB931', '#FFF8DC'];

  for (let i = 0; i < count; i++) {
    const t = Math.random(); // Height normalized 0-1
    // More particles at bottom
    const weightedT = 1 - Math.sqrt(1 - t); 
    
    // Add volume: not just surface, but internal depth
    const depth = Math.random(); 
    const depthFactor = depth > 0.8 ? 1.0 : 0.4 + (Math.random() * 0.6); // Bias towards surface

    const treeBase = getTreePos(weightedT, TREE_RADIUS_BASE * depthFactor, TREE_HEIGHT, 25);
    const treePos = {
      x: treeBase.x + (Math.random() - 0.5) * 1.5,
      y: treeBase.y + (Math.random() - 0.5) * 1,
      z: treeBase.z + (Math.random() - 0.5) * 1.5,
    };

    const isGold = Math.random() > 0.95; 
    
    data.push({
      id: i,
      treePos,
      scatterPos: getRandomSpherePos(SCATTER_RADIUS),
      scale: isGold ? Math.random() * 0.3 + 0.2 : Math.random() * 0.4 + 0.15,
      color: isGold ? goldColors[Math.floor(Math.random() * goldColors.length)] : emeraldColors[Math.floor(Math.random() * emeraldColors.length)],
      speed: Math.random() * 2 + 0.5,
      phase: Math.random() * Math.PI * 2,
    });
  }
  return data;
};

export const generateOrnaments = (count: number): InstanceData[] => {
  const data: InstanceData[] = [];
  
  // Richer palette
  const colors = [
    '#FFD700', // Gold
    '#C41E3A', // Cardinal Red
    '#8a0303', // Deep Red
    '#228B22', // Forest Green
    '#F0E68C', // Khaki/Light Gold
    '#C0C0C0', // Silver
    '#B8860B', // Dark Goldenrod
  ];

  for (let i = 0; i < count; i++) {
    const t = Math.random();
    const weightedT = Math.pow(t, 0.7); // Less bottom heavy than before, more spread

    const treeBase = getTreePos(weightedT, TREE_RADIUS_BASE * 0.9, TREE_HEIGHT, 12);
    // Push ornaments slightly "out"
    const pushOut = 1.05 + (Math.random() * 0.15); 
    
    const treePos = {
      x: treeBase.x * pushOut,
      y: treeBase.y,
      z: treeBase.z * pushOut
    };

    // Determine type based on probability
    const rand = Math.random();
    let type: InstanceData['type'] = 'BAUBLE';
    let scale = Math.random() * 0.5 + 0.3;
    let color = colors[Math.floor(Math.random() * colors.length)];

    if (rand > 0.90) {
        type = 'STAR'; // Top/Rare
        scale = 0.4 + Math.random() * 0.3;
        color = Math.random() > 0.5 ? '#FFD700' : '#C41E3A'; // Gold or Red stars
    } else if (rand > 0.80) {
        type = 'BOX';
        scale = 0.6 + Math.random() * 0.4;
    } else if (rand > 0.70) {
        type = 'BOW';
        scale = 0.5 + Math.random() * 0.3;
        color = Math.random() > 0.5 ? '#C41E3A' : '#FFD700'; // Red or Gold bows
    } else if (rand > 0.55) {
        type = 'TRIANGLE';
        scale = 0.3 + Math.random() * 0.2;
        color = '#DAA520'; // Golden leaves
    }

    // Force top star
    if (i === 0) {
        type = 'STAR';
        treePos.x = 0;
        treePos.z = 0;
        treePos.y = TREE_HEIGHT / 2 + 0.5;
        scale = 1.5;
        color = '#FFD700';
    }

    data.push({
      id: i,
      treePos,
      treeRot: { 
          x: Math.random() * 0.5, // Slight tilt
          y: Math.random() * Math.PI * 2, 
          z: Math.random() * 0.5 
      },
      scatterPos: getRandomSpherePos(SCATTER_RADIUS * 1.5), 
      scatterRot: { x: Math.random() * Math.PI * 2, y: Math.random() * Math.PI * 2, z: Math.random() * Math.PI * 2 },
      scale,
      type,
      color
    });
  }
  return data;
};