import React, { useMemo, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment, PerspectiveCamera } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette, Noise, ToneMapping } from '@react-three/postprocessing';
import * as THREE from 'three';
import { Foliage } from './Foliage';
import { Ornaments } from './Ornaments';
import { TreeState } from '../types';
import { generateFoliage, generateOrnaments } from '../utils';

interface SceneProps {
  mode: TreeState;
  isMagic: boolean;
}

export const Scene: React.FC<SceneProps> = ({ mode, isMagic }) => {
  // Increased count for denser tree
  const foliageData = useMemo(() => generateFoliage(5000), []); 
  const ornamentData = useMemo(() => generateOrnaments(350), []);

  return (
    <div className="w-full h-screen relative z-0">
      <Canvas 
        dpr={[1, 2]} 
        gl={{ antialias: false, toneMapping: THREE.ReinhardToneMapping }}
      >
        <PerspectiveCamera makeDefault position={[0, 0, 45]} fov={50} />
        
        <color attach="background" args={['#000502']} />
        
        {/* Cinematic Lighting Setup */}
        <ambientLight intensity={0.3} />
        <spotLight position={[20, 30, 20]} angle={0.3} penumbra={1} intensity={2} color="#ffeebb" castShadow />
        <spotLight position={[-20, 10, -10]} angle={0.5} penumbra={1} intensity={1} color="#004225" />
        <pointLight position={[0, 10, -20]} intensity={3} color="gold" />
        
        {/* Inner Tree Glow - Warm Gold */}
        <pointLight 
            position={[0, -2, 0]} 
            intensity={2.0} 
            color="#ffaa00" 
            distance={25} 
            decay={2} 
        />

        <Suspense fallback={null}>
            <group position={[0, -5, 0]}>
                <Foliage data={foliageData} mode={mode} />
                <Ornaments data={ornamentData} mode={mode} />
            </group>
            
            <Environment preset="city" blur={0.8} background={false} />
        </Suspense>

        <OrbitControls 
            enablePan={false} 
            minDistance={10} 
            maxDistance={80} 
            autoRotate={mode === TreeState.TREE_SHAPE || isMagic}
            autoRotateSpeed={isMagic ? 0.8 : 0.5} // Slower rotation during magic response to highlight text
        />

        <EffectComposer disableNormalPass>
            <Bloom 
                luminanceThreshold={0.7} 
                mipmapBlur 
                intensity={1.5} 
                radius={0.5}
            />
            <Noise opacity={0.06} />
            <Vignette eskil={false} offset={0.1} darkness={0.6} />
            <ToneMapping adaptive={true} resolution={256} middleGrey={0.6} maxLuminance={16.0} averageLuminance={1.0} adaptationRate={1.0} />
        </EffectComposer>
      </Canvas>
    </div>
  );
};