import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { ParticleData, TreeState } from '../types';

const vertexShader = `
  uniform float uTime;
  uniform float uProgress; // 0 (Scatter) -> 1 (Tree)
  
  attribute vec3 aTreePos;
  attribute vec3 aScatterPos;
  attribute float aScale;
  attribute float aSpeed;
  attribute float aPhase;
  attribute vec3 aColor;
  
  varying vec3 vColor;
  
  void main() {
    vColor = aColor;
    
    // Creative Transition Calculation
    vec3 start = aScatterPos;
    vec3 end = aTreePos;
    
    // Create an arc/explosion effect during transition (when uProgress is between 0 and 1)
    float transitionArc = sin(uProgress * 3.14159); 
    
    // Interpolate position
    vec3 pos = mix(start, end, uProgress);
    
    // Add "Explosion/Implosion" curve
    vec3 radial = normalize(pos);
    pos += radial * transitionArc * 5.0; // Push out by 5 units at peak
    
    // Add Spiral Twist during transition
    float twistStrength = (1.0 - uProgress) * transitionArc * 2.0;
    if (uProgress > 0.0 && uProgress < 1.0) {
        float nx = pos.x * cos(twistStrength) - pos.z * sin(twistStrength);
        float nz = pos.x * sin(twistStrength) + pos.z * cos(twistStrength);
        pos.x = nx;
        pos.z = nz;
    }

    // Breathing Animation (Tree State)
    float breathe = sin(uTime * aSpeed + aPhase) * 0.1;
    if (uProgress > 0.8) {
       pos.x += breathe;
       pos.z += breathe;
    }
    
    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_PointSize = aScale * (300.0 / -mvPosition.z);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const fragmentShader = `
  varying vec3 vColor;
  uniform float uTime;
  
  void main() {
    vec2 cxy = 2.0 * gl_PointCoord - 1.0;
    float r = dot(cxy, cxy);
    if (r > 1.0) discard;
    
    float glow = 1.0 - smoothstep(0.0, 1.0, r);
    vec3 finalColor = vColor;
    
    gl_FragColor = vec4(finalColor * 2.5, glow); 
  }
`;

interface FoliageProps {
  data: ParticleData[];
  mode: TreeState;
}

export const Foliage: React.FC<FoliageProps> = ({ data, mode }) => {
  const meshRef = useRef<THREE.Points>(null);
  const materialRef = useRef<THREE.ShaderMaterial>(null);

  const { positionsTree, positionsScatter, colors, scales, speeds, phases } = useMemo(() => {
    const count = data.length;
    const positionsTree = new Float32Array(count * 3);
    const positionsScatter = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const scales = new Float32Array(count);
    const speeds = new Float32Array(count);
    const phases = new Float32Array(count);

    data.forEach((p, i) => {
      const i3 = i * 3;
      positionsTree[i3] = p.treePos.x;
      positionsTree[i3 + 1] = p.treePos.y;
      positionsTree[i3 + 2] = p.treePos.z;

      positionsScatter[i3] = p.scatterPos.x;
      positionsScatter[i3 + 1] = p.scatterPos.y;
      positionsScatter[i3 + 2] = p.scatterPos.z;

      const c = new THREE.Color(p.color);
      colors[i3] = c.r;
      colors[i3 + 1] = c.g;
      colors[i3 + 2] = c.b;

      scales[i] = p.scale;
      speeds[i] = p.speed;
      phases[i] = p.phase;
    });

    return { positionsTree, positionsScatter, colors, scales, speeds, phases };
  }, [data]);

  useFrame((state, delta) => {
    if (materialRef.current) {
      materialRef.current.uniforms.uTime.value = state.clock.elapsedTime;
      
      const targetProgress = mode === TreeState.TREE_SHAPE ? 1.0 : 0.0;
      materialRef.current.uniforms.uProgress.value = THREE.MathUtils.damp(
        materialRef.current.uniforms.uProgress.value,
        targetProgress,
        1.0, 
        delta
      );
    }
  });

  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
    uProgress: { value: 0 },
  }), []);

  return (
    <points ref={meshRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={data.length} array={positionsTree} itemSize={3} />
        <bufferAttribute attach="attributes-aTreePos" count={data.length} array={positionsTree} itemSize={3} />
        <bufferAttribute attach="attributes-aScatterPos" count={data.length} array={positionsScatter} itemSize={3} />
        <bufferAttribute attach="attributes-aColor" count={data.length} array={colors} itemSize={3} />
        <bufferAttribute attach="attributes-aScale" count={data.length} array={scales} itemSize={1} />
        <bufferAttribute attach="attributes-aSpeed" count={data.length} array={speeds} itemSize={1} />
        <bufferAttribute attach="attributes-aPhase" count={data.length} array={phases} itemSize={1} />
      </bufferGeometry>
      <shaderMaterial
        ref={materialRef}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
};