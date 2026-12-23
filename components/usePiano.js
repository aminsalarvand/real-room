import { useCallback, useEffect, useRef, useState } from 'react';
import * as Tone from 'tone';

export default function usePiano() {
  const sampler = useRef(null);
  const held = useRef(new Map());     // input source -> midi
  const sustained = useRef(new Set()); // released while pedal is down
  const pedal = useRef(false);
  const active = useRef(new Set());    // keys drawn as pressed
  const [status, setStatus] = useState('idle');

  const load = useCallback(async () => {
    setStatus('loading');
    try {
      await Tone.start();
      const urls = { A0: 'A0.mp3', C8: 'C8.mp3' };
      for (let o = 1; o <= 7; o++)
        Object.assign(urls, { [`C${o}`]: `C${o}.mp3`, [`D#${o}`]: `Ds${o}.mp3`, [`F#${o}`]: `Fs${o}.mp3`, [`A${o}`]: `A${o}.mp3` });
      const reverb = new Tone.Reverb({ decay: 2.8, wet: 0.22 }).toDestination();
      sampler.current = new Tone.Sampler({ urls, release: 1, baseUrl: 'https://tonejs.github.io/audio/salamander/' }).connect(reverb);
      await Tone.loaded();
      setStatus('ready');
    } catch {
      setStatus('error');
    }
  }, []);

  const name = (m) => Tone.Frequency(m, 'midi').toNote();
  const isHeld = (m) => [...held.current.values()].includes(m);

  const release = useCallback((source) => {
    const m = held.current.get(source);
    if (m === undefined) return;
    held.current.delete(source);
    if (isHeld(m)) return;
    active.current.delete(m);
    if (pedal.current) sustained.current.add(m);
    else sampler.current?.triggerRelease(name(m));
  }, []);

  const press = useCallback((source, m, velocity = 0.7) => {
    if (!sampler.current?.loaded || held.current.get(source) === m) return;
    release(source);
    held.current.set(source, m);
    active.current.add(m);
    sustained.current.delete(m);
    sampler.current.triggerAttack(name(m), Tone.now(), velocity);
  }, [release]);

  const setPedal = useCallback((down) => {
    pedal.current = down;
    if (down) return;
    sustained.current.forEach((m) => { if (!isHeld(m)) sampler.current?.triggerRelease(name(m)); });
    sustained.current.clear();
  }, []);

  useEffect(() => () => sampler.current?.dispose(), []);
  return { status, load, press, release, setPedal, active, pedal };
}
