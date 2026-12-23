import { useEffect } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { MeshReflectorMaterial } from '@react-three/drei';
import { useMemo } from 'react';
import * as tex from './textures';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

function Block({ at, size, color, rough = 0.8, metal = 0, glow, map = null }) {
  return (
    <mesh position={at} receiveShadow>
      <boxGeometry args={size} />
      <meshStandardMaterial map={map} color={map ? '#fff' : color} roughness={rough} metalness={metal} emissive={glow ?? '#000'} />
    </mesh>
  );
}

export default function Room() {
  const { gl, scene } = useThree();
  const t = useMemo(() => ({ floor: tex.parquet(), wall: tex.damask(), stone: tex.marble(), rug: tex.rug() }), []);
  useEffect(() => {
    const gen = new THREE.PMREMGenerator(gl);
    const env = gen.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = env.texture;
    scene.environmentIntensity = 0.35;
    return () => { env.dispose(); gen.dispose(); };
  }, [gl, scene]);

  const gold = { color: '#b8934e', rough: 0.3, metal: 1 };
  return (
    <group>
      {/* polished parquet that mirrors the room */}
      <mesh rotation-x={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[8.4, 8]} />
        <MeshReflectorMaterial map={t.floor} resolution={1024} blur={[300, 80]} mixBlur={1}
          mixStrength={1.2} mirror={0.35} roughness={0.35} metalness={0.1} />
      </mesh>
      <Block at={[0, 0.004, -0.4]} size={[3.4, 0.008, 3.8]} map={t.rug} rough={1} />
      {/* walls, ceiling, wainscot */}
      <Block at={[0, 1.8, -4]} size={[8.4, 3.6, 0.1]} map={t.wall} />
      <Block at={[-4.2, 1.8, 0]} size={[0.1, 3.6, 8]} map={t.wall} />
      <Block at={[4.2, 1.8, 0]} size={[0.1, 3.6, 8]} map={t.wall} />
      <Block at={[0, 1.8, 4]} size={[8.4, 3.6, 0.1]} map={t.wall} />
      <Block at={[0, 3.65, 0]} size={[8.4, 0.1, 8]} color="#e8dcc4" />
      <Block at={[0, 0.95, -3.93]} size={[8.3, 0.05, 0.05]} {...gold} />
      <Block at={[0, 3.45, -3.93]} size={[8.3, 0.09, 0.08]} {...gold} />
      {/* night windows with velvet curtains */}
      {[-2.2, 2.2].map((x) => (
        <group key={x}>
          <Block at={[x, 1.85, -3.93]} size={[1.3, 2.4, 0.04]} {...gold} />
          <Block at={[x, 1.85, -3.9]} size={[1.18, 2.28, 0.02]} color="#0b1730" glow="#0b1a3a" />
          <Block at={[x, 1.85, -3.88]} size={[0.04, 2.28, 0.02]} {...gold} />
          {[-0.82, -0.7, 0.7, 0.82].map((dx) => (
            <mesh key={dx} position={[x + dx, 1.65, -3.8]}>
              <cylinderGeometry args={[0.07, 0.11, 3.1, 12]} />
              <meshStandardMaterial color="#6d1521" roughness={0.9} />
            </mesh>
          ))}
        </group>
      ))}
      {/* fireplace */}
      <Block at={[0, 0.65, -3.8]} size={[1.7, 1.3, 0.3]} map={t.stone} rough={0.2} />
      <Block at={[0, 0.5, -3.63]} size={[0.9, 0.8, 0.05]} color="#080503" />
      <Block at={[0, 0.2, -3.58]} size={[0.6, 0.12, 0.05]} color="#ff7a1a" glow="#ff5a00" />
      <pointLight position={[0, 0.5, -3.3]} color="#ff7a2a" intensity={4} />
      <Block at={[0, 1.34, -3.76]} size={[1.95, 0.09, 0.44]} map={t.stone} rough={0.15} />
      {/* gilt wall panels and crown moulding */}
      {[-1, 1].flatMap((side) => [-2.4, 0, 2.4].map((z) => (
        <group key={`${side}${z}`} position={[side * 4.13, 2.1, z]}>
          {[-1, 1].map((v) => <Block key={`h${v}`} at={[0, v * 0.85, 0]} size={[0.03, 0.035, 1.6]} {...gold} />)}
          {[-1, 1].map((v) => <Block key={`v${v}`} at={[0, 0, v * 0.8]} size={[0.03, 1.73, 0.035]} {...gold} />)}
        </group>
      )))}
      {/* crystal drops */}
      {Array.from({ length: 60 }, (_, i) => {
        const a = (i / 30) * Math.PI * 2, rad = i < 30 ? 0.45 : 0.25;
        return (
          <mesh key={`c${i}`} position={[Math.cos(a) * rad, 2.8 - (i < 30 ? 0.08 : 0.2) - (i % 2) * 0.04, -0.8 + Math.sin(a) * rad]}>
            <octahedronGeometry args={[0.022]} />
            <meshPhysicalMaterial color="#fff" metalness={1} roughness={0.02} envMapIntensity={3} />
          </mesh>
        );
      })}
      {/* chandelier */}
      <group position={[0, 2.8, -0.8]}>
        <mesh position-y={0.4}><cylinderGeometry args={[0.01, 0.01, 0.8]} /><meshStandardMaterial {...{ color: '#b8934e', metalness: 1 }} /></mesh>
        <mesh rotation-x={Math.PI / 2}><torusGeometry args={[0.45, 0.02, 8, 48]} /><meshStandardMaterial color="#b8934e" metalness={1} roughness={0.3} /></mesh>
        {Array.from({ length: 10 }, (_, i) => {
          const a = (i / 10) * Math.PI * 2;
          return (
            <mesh key={i} position={[Math.cos(a) * 0.45, 0.07, Math.sin(a) * 0.45]}>
              <sphereGeometry args={[0.035, 12, 12]} />
              <meshStandardMaterial color="#fff2cf" emissive="#ffcf7a" emissiveIntensity={3} />
            </mesh>
          );
        })}
        <pointLight color="#ffd9a0" intensity={12} castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.001} />
      </group>
      <spotLight position={[1.2, 2.8, 1.4]} angle={0.6} penumbra={0.8} intensity={8} color="#fff0d8" />
      <hemisphereLight args={['#ffe8c4', '#201008', 0.4]} />
    </group>
  );
}
