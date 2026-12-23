import { useEffect, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { EffectComposer, N8AO, Bloom, Vignette, ToneMapping, SMAA } from '@react-three/postprocessing';
import { ToneMappingMode } from 'postprocessing';
import Room from './Room';
import Piano from './Piano';
import usePiano from './usePiano';

const views = {
  door: { pos: [3.2, 1.7, 3.2], look: [0, 0.9, -0.8] },
  seat: { pos: [0, 1.36, 0.74], look: [0, 0.74, -0.04] },
};
// computer keyboard: two octaves starting at C3 and C4
const map = {};
'KeyZ KeyS KeyX KeyD KeyC KeyV KeyG KeyB KeyH KeyN KeyJ KeyM'.split(' ').forEach((c, i) => (map[c] = 48 + i));
'KeyQ Digit2 KeyW Digit3 KeyE KeyR Digit5 KeyT Digit6 KeyY Digit7 KeyU KeyI Digit9 KeyO Digit0 KeyP'.split(' ').forEach((c, i) => (map[c] = 60 + i));

function CameraRig({ view }) {
  const [look] = useState(() => new THREE.Vector3(...views.door.look));
  useFrame(({ camera, size }, dt) => {
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const t = still ? 1 : 1 - Math.exp(-2 * dt);
    camera.position.lerp(new THREE.Vector3(...views[view].pos), t);
    look.lerp(new THREE.Vector3(...views[view].look), t);
    camera.lookAt(look);
    // keep the whole keyboard in frame on narrow screens
    const fit = 2 * THREE.MathUtils.radToDeg(Math.atan(0.68 / (size.width / size.height)));
    camera.fov = THREE.MathUtils.clamp(fit, 50, 100);
    camera.updateProjectionMatrix();
  });
  return null;
}

export default function Experience() {
  const piano = usePiano();
  const [view, setView] = useState('door');
  const { press, release, setPedal } = piano;

  useEffect(() => {
    const down = (e) => {
      if (e.code === 'Space') { e.preventDefault(); setPedal(true); }
      else if (map[e.code] && !e.repeat && !e.ctrlKey && !e.metaKey) press(e.code, map[e.code]);
    };
    const up = (e) => (e.code === 'Space' ? setPedal(false) : release(e.code));
    const lift = (e) => release(`p${e.pointerId}`);
    const events = { keydown: down, keyup: up, pointerup: lift, pointercancel: lift };
    Object.entries(events).forEach(([n, f]) => addEventListener(n, f));
    return () => Object.entries(events).forEach(([n, f]) => removeEventListener(n, f));
  }, [press, release, setPedal]);

  const sit = () => {
    setView('seat');
    if (piano.status === 'idle' || piano.status === 'error') piano.load();
  };

  return (
    <main>
      <Canvas shadows="soft" dpr={[1, 1.75]} camera={{ position: views.door.pos, fov: 50, near: 0.05 }}>
        <Room />
        <Piano piano={piano} />
        <CameraRig view={view} />
        <EffectComposer multisampling={0}>
          <N8AO aoRadius={0.25} intensity={2.5} distanceFalloff={0.5} />
          <Bloom mipmapBlur luminanceThreshold={1} intensity={0.7} />
          <Vignette offset={0.25} darkness={0.6} />
          <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
          <SMAA />
        </EffectComposer>
      </Canvas>
      <div className="panel">
        {view === 'door' ? (
          <>
            <h1>The Piano Room</h1>
            <p>The fire is lit and the lid is open.</p>
            <button onClick={sit}>Sit at the piano</button>
          </>
        ) : (
          <>
            <p aria-live="polite">
              {piano.status === 'loading' && 'Tuning the piano…'}
              {piano.status === 'ready' && 'Click or touch the keys, or type Z–M and Q–P. Hold Space for sustain.'}
              {piano.status === 'error' && 'The piano sounds didn’t load. Check your connection, stand up and sit again.'}
            </p>
            <button onClick={(e) => { e.currentTarget.blur(); setView('door'); }}>Stand up</button>
          </>
        )}
      </div>
    </main>
  );
}
