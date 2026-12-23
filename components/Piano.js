import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { RoundedBox } from '@react-three/drei';
import { sheet } from './textures';

const W = 0.0235;
const keys = (() => {
  const out = []; let white = 0;
  for (let m = 21; m <= 108; m++) {
    const black = [1, 3, 6, 8, 10].includes(m % 12);
    out.push({ m, black, x: (black ? white : white + 0.5) * W - 26 * W });
    if (!black) white++;
  }
  return out;
})();

function Key({ k, piano }) {
  const ref = useRef();
  useFrame(() => {
    const target = piano.active.current.has(k.m) ? 0.065 : 0;
    ref.current.rotation.x += (target - ref.current.rotation.x) * 0.5;
  });
  const len = k.black ? 0.095 : 0.15;
  const play = (e) => {
    e.stopPropagation();
    // nearer the front edge = louder, like a longer lever
    const v = THREE.MathUtils.clamp(0.35 + (e.point.z / 0.15) * 0.6, 0.3, 0.95);
    piano.press(`p${e.pointerId}`, k.m, v);
  };
  return (
    <group ref={ref} position={[k.x, k.black ? 0.74 : 0.725, 0]}>
      <RoundedBox args={[k.black ? W * 0.55 : W * 0.94, 0.022, len]} radius={k.black ? 0.004 : 0.0018} smoothness={3}
        position={[0, 0, len / 2]} castShadow receiveShadow
        onPointerDown={(e) => { e.target.releasePointerCapture?.(e.pointerId); play(e); }}
        onPointerOver={(e) => e.buttons && play(e)}
        onPointerOut={(e) => piano.release(`p${e.pointerId}`)}>
        <meshPhysicalMaterial color={k.black ? '#0a0a0a' : '#f4efe2'} roughness={k.black ? 0.25 : 0.18} clearcoat={1} />
      </RoundedBox>
    </group>
  );
}

const Lacquer = () => <meshPhysicalMaterial color="#030303" roughness={0.08} clearcoat={1} clearcoatRoughness={0.03} envMapIntensity={1.6} />;
const Brass = () => <meshStandardMaterial color="#d4af68" metalness={1} roughness={0.2} />;

function Box({ at, size, children, ...p }) {
  const small = Math.min(...size);
  if (small < 0.01) return <mesh position={at} castShadow receiveShadow {...p}><boxGeometry args={size} />{children ?? <Lacquer />}</mesh>;
  return <RoundedBox args={size} radius={small * 0.22} smoothness={4} position={at} castShadow receiveShadow {...p}>{children ?? <Lacquer />}</RoundedBox>;
}

export default function Piano({ piano }) {
  const music = useMemo(() => sheet(), []);
  const { body, lid } = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.74, 0.01); s.lineTo(0.74, 0.01); s.lineTo(0.74, 0.6);
    s.bezierCurveTo(0.74, 1.2, 0.05, 1.2, 0, 1.8);
    s.quadraticCurveTo(-0.05, 2.25, -0.4, 2.2);
    s.lineTo(-0.74, 2.1); s.closePath();
    const make = (depth) => new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, curveSegments: 32 });
    const lidGeo = make(0.025); lidGeo.translate(0.74, 0, 0); // hinge on the bass side
    return { body: make(0.3), lid: lidGeo };
  }, []);

  return (
    <group>
      {keys.map((k) => <Key key={k.m} k={k} piano={piano} />)}
      <mesh geometry={body} position={[0, 0.65, 0]} rotation-x={-Math.PI / 2} castShadow><Lacquer /></mesh>
      {/* cast-iron plate and strings */}
      <Box at={[-0.1, 0.962, -0.7]} size={[1.1, 0.004, 1]}><Brass /></Box>
      {Array.from({ length: 40 }, (_, i) => (
        <Box key={i} at={[-0.62 + i * 0.027, 0.968, -0.75]} size={[0.002, 0.002, 1.05]}>
          <meshStandardMaterial color="#ddd" metalness={1} roughness={0.3} />
        </Box>
      ))}
      <group position={[-0.74, 0.98, 0]} rotation-z={0.55}>
        <mesh geometry={lid} rotation-x={-Math.PI / 2} castShadow><Lacquer /></mesh>
      </group>
      <Box at={[0.3, 1.26, -0.55]} size={[0.015, 0.62, 0.015]} />
      {/* keybed, cheeks, fallboard, music stand */}
      <Box at={[0, 0.68, 0.08]} size={[1.48, 0.06, 0.18]} />
      <Box at={[-0.68, 0.73, 0.075]} size={[0.12, 0.09, 0.19]} />
      <Box at={[0.68, 0.73, 0.075]} size={[0.12, 0.09, 0.19]} />
      <Box at={[0, 0.775, -0.012]} size={[1.24, 0.09, 0.015]} />
      <Box at={[0, 1.06, -0.2]} size={[0.75, 0.2, 0.015]} rotation-x={-0.25} />
      <Box at={[0, 1.065, -0.185]} size={[0.42, 0.17, 0.004]} rotation-x={-0.25}>
        <meshStandardMaterial map={music} roughness={0.9} />
      </Box>
      {[[-0.65, -0.05], [0.65, -0.05], [-0.45, -1.95]].map(([x, z]) => (
        <group key={x}>
          <mesh position={[x, 0.34, z]} castShadow><cylinderGeometry args={[0.065, 0.035, 0.62, 16]} /><Lacquer /></mesh>
          <mesh position={[x, 0.025, z]}><sphereGeometry args={[0.035, 16, 12]} /><Brass /></mesh>
        </group>
      ))}
      {/* pedals */}
      <Box at={[0, 0.34, -0.05]} size={[0.06, 0.62, 0.04]} />
      {[-0.06, 0, 0.06].map((x) => <Box key={x} at={[x, 0.05, 0.02]} size={[0.025, 0.012, 0.12]}><Brass /></Box>)}
      {/* felt strip and tufting buttons */}
      <Box at={[0, 0.742, -0.001]} size={[1.23, 0.006, 0.004]}><meshStandardMaterial color="#8d0f1c" roughness={1} /></Box>
      {[-0.27, -0.09, 0.09, 0.27].flatMap((x) => [0.64, 0.8].map((z) => (
        <mesh key={`b${x}${z}`} position={[x, 0.52, z]} scale-y={0.4}><sphereGeometry args={[0.014, 12, 8]} /><meshStandardMaterial color="#2a070c" /></mesh>
      )))}
      {/* bench */}
      <Box at={[0, 0.48, 0.72]} size={[0.8, 0.08, 0.34]}><meshStandardMaterial color="#4a0f16" roughness={0.45} /></Box>
      {[-0.36, 0.36].flatMap((x) => [0.59, 0.85].map((z) => <Box key={`${x}${z}`} at={[x, 0.22, z]} size={[0.045, 0.44, 0.045]} />))}
    </group>
  );
}
