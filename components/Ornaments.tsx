import React, { useLayoutEffect, useRef, useMemo } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { InstanceData, TreeState } from '../types';

interface OrnamentsProps {
  data: InstanceData[];
  mode: TreeState;
}

const tempObj = new THREE.Object3D();
const tempColor = new THREE.Color();
const vecPos = new THREE.Vector3();
const vecRot = new THREE.Euler();
const vecScale = new THREE.Vector3();
const targetPos = new THREE.Vector3();
const startPos = new THREE.Vector3();

// Geometries
const sphereGeo = new THREE.SphereGeometry(1, 32, 32);
const boxGeo = new THREE.BoxGeometry(1.5, 1.5, 1.5);
const coneGeo = new THREE.ConeGeometry(0.8, 2, 4); // Triangle leaf
const torusKnotGeo = new THREE.TorusKnotGeometry(0.6, 0.2, 64, 8); // Bow

// Create Star Geometry via Extrude
const createStarGeometry = () => {
    const shape = new THREE.Shape();
    const points = 5;
    for (let i = 0; i < points * 2; i++) {
        const l = i % 2 === 1 ? 0.4 : 1.0;
        const a = (i / (points * 2)) * Math.PI * 2;
        shape.lineTo(Math.cos(a) * l, Math.sin(a) * l);
    }
    return new THREE.ExtrudeGeometry(shape, { depth: 0.2, bevelEnabled: true, bevelThickness: 0.1, bevelSize: 0.05, bevelSegments: 2 });
};

export const Ornaments: React.FC<OrnamentsProps> = ({ data, mode }) => {
  const baubleRef = useRef<THREE.InstancedMesh>(null);
  const boxRef = useRef<THREE.InstancedMesh>(null);
  const starRef = useRef<THREE.InstancedMesh>(null);
  const triangleRef = useRef<THREE.InstancedMesh>(null);
  const bowRef = useRef<THREE.InstancedMesh>(null);

  const starGeo = useMemo(() => createStarGeometry(), []);
  
  // Categorize data
  const groups = useMemo(() => ({
    BAUBLE: data.filter(d => d.type === 'BAUBLE'),
    BOX: data.filter(d => d.type === 'BOX'),
    STAR: data.filter(d => d.type === 'STAR'),
    TRIANGLE: data.filter(d => d.type === 'TRIANGLE'),
    BOW: data.filter(d => d.type === 'BOW'),
  }), [data]);

  // Animation progress ref (0 to 1)
  const progress = useRef(0);

  // Initial Setup and Color assignment
  useLayoutEffect(() => {
    const setupMesh = (mesh: THREE.InstancedMesh | null, items: InstanceData[]) => {
        if (!mesh) return;
        items.forEach((d, i) => {
            tempObj.position.set(d.scatterPos.x, d.scatterPos.y, d.scatterPos.z);
            tempObj.rotation.set(d.scatterRot.x, d.scatterRot.y, d.scatterRot.z);
            tempObj.scale.set(d.scale, d.scale, d.scale);
            tempObj.updateMatrix();
            mesh.setMatrixAt(i, tempObj.matrix);
            
            // Set Color
            tempColor.set(d.color);
            mesh.setColorAt(i, tempColor);
        });
        mesh.instanceMatrix.needsUpdate = true;
        if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    };

    setupMesh(baubleRef.current, groups.BAUBLE);
    setupMesh(boxRef.current, groups.BOX);
    setupMesh(starRef.current, groups.STAR);
    setupMesh(triangleRef.current, groups.TRIANGLE);
    setupMesh(bowRef.current, groups.BOW);

  }, [groups]);

  useFrame((state, delta) => {
    const target = mode === TreeState.TREE_SHAPE ? 1 : 0;
    // Slower damp for more floaty feel
    progress.current = THREE.MathUtils.damp(progress.current, target, 1.0, delta);
    const t = progress.current;
    
    // Calculate an "arc factor" for the creative transition
    // sin(t * PI) goes 0 -> 1 -> 0. We use this to add offsets.
    const arc = Math.sin(t * Math.PI);

    const updateMesh = (mesh: THREE.InstancedMesh | null, items: InstanceData[]) => {
        if (!mesh) return;
        
        items.forEach((item, i) => {
            startPos.set(item.scatterPos.x, item.scatterPos.y, item.scatterPos.z);
            targetPos.set(item.treePos.x, item.treePos.y, item.treePos.z);
            
            // Linear base
            vecPos.lerpVectors(startPos, targetPos, t);
            
            // Creative Transition: Add Arc
            // Lift particles up and spiral them slightly during transition
            vecPos.y += arc * 10.0; 
            vecPos.x += Math.sin(t * Math.PI * 4.0 + item.id) * arc * 2.0;
            
            // Rotation: Chaos to Order
            const rotX = THREE.MathUtils.lerp(item.scatterRot.x + state.clock.elapsedTime * 0.2, item.treeRot.x, t);
            const rotY = THREE.MathUtils.lerp(item.scatterRot.y + state.clock.elapsedTime * 0.1, item.treeRot.y, t);
            const rotZ = THREE.MathUtils.lerp(item.scatterRot.z, item.treeRot.z, t);
            vecRot.set(rotX, rotY, rotZ);

            // Pulse
            const scale = item.scale + (Math.sin(state.clock.elapsedTime * 3 + item.id) * 0.05 * t);
            vecScale.set(scale, scale, scale);

            tempObj.position.copy(vecPos);
            tempObj.rotation.copy(vecRot);
            tempObj.scale.copy(vecScale);
            tempObj.updateMatrix();
            
            mesh.setMatrixAt(i, tempObj.matrix);
        });
        mesh.instanceMatrix.needsUpdate = true;
    };

    updateMesh(baubleRef.current, groups.BAUBLE);
    updateMesh(boxRef.current, groups.BOX);
    updateMesh(starRef.current, groups.STAR);
    updateMesh(triangleRef.current, groups.TRIANGLE);
    updateMesh(bowRef.current, groups.BOW);
  });

  const materialCommon = <meshStandardMaterial roughness={0.2} metalness={0.8} />;

  return (
    <>
      <instancedMesh ref={baubleRef} args={[sphereGeo, undefined, groups.BAUBLE.length]}>
        {materialCommon}
      </instancedMesh>

      <instancedMesh ref={boxRef} args={[boxGeo, undefined, groups.BOX.length]}>
         <meshStandardMaterial roughness={0.4} metalness={0.4} />
      </instancedMesh>

      <instancedMesh ref={starRef} args={[starGeo, undefined, groups.STAR.length]}>
        <meshStandardMaterial roughness={0.1} metalness={1.0} emissive="#440000" emissiveIntensity={0.2} />
      </instancedMesh>

      <instancedMesh ref={triangleRef} args={[coneGeo, undefined, groups.TRIANGLE.length]}>
         <meshStandardMaterial roughness={0.3} metalness={0.9} />
      </instancedMesh>
      
      <instancedMesh ref={bowRef} args={[torusKnotGeo, undefined, groups.BOW.length]}>
        <meshStandardMaterial roughness={0.5} metalness={0.7} />
      </instancedMesh>
    </>
  );
};