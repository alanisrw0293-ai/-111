import React from 'react';

export enum TreeState {
  SCATTERED = 'SCATTERED',
  TREE_SHAPE = 'TREE_SHAPE',
}

export interface Coordinates3D {
  x: number;
  y: number;
  z: number;
}

export interface ParticleData {
  id: number;
  treePos: Coordinates3D;
  scatterPos: Coordinates3D;
  scale: number;
  color: string;
  speed: number; // For breathing animation
  phase: number;
}

export interface InstanceData {
  id: number;
  treePos: Coordinates3D;
  treeRot: Coordinates3D;
  scatterPos: Coordinates3D;
  scatterRot: Coordinates3D;
  scale: number;
  type: 'BAUBLE' | 'BOX' | 'STAR' | 'TRIANGLE' | 'BOW';
  color: string;
}

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      ambientLight: any;
      pointLight: any;
      spotLight: any;
      group: any;
      points: any;
      bufferGeometry: any;
      bufferAttribute: any;
      shaderMaterial: any;
      instancedMesh: any;
      meshStandardMaterial: any;
      color: any;
    }
  }
}

declare global {
  namespace JSX {
    interface IntrinsicElements {
      ambientLight: any;
      pointLight: any;
      spotLight: any;
      group: any;
      points: any;
      bufferGeometry: any;
      bufferAttribute: any;
      shaderMaterial: any;
      instancedMesh: any;
      meshStandardMaterial: any;
      color: any;
    }
  }
}
