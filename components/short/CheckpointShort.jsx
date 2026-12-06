"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { LogoMark, PauseIcon, PlayIcon, ReplayIcon, SoundOffIcon, SoundOnIcon } from "@/components/ui/Icons";
import { AUTHORED, CUES, SCENES, STAGE_H, STAGE_W, anim } from "./scenes";

const pad = (n) => String(n).padStart(2, "0");

/**
 * The "Watch" section as a single panel: an animated short rendered live in
 * the visitor's browser (no video file), with its intro, caption, chapter
 * progress and controls laid out around it.
 *
 * Timing is driven entirely by CSS: the active chapter bar's animation lasts
 * `scene.duration`, and its `animationend` advances to the next scene. Pausing
 * flips `data-paused`, which freezes every animation inside the panel at once.
 * With prefers-reduced-motion, animations are disabled globally, so it never
 * auto-advances and visitors step through finished scenes instead.
 *
 * Sound is on by default, but browsers only allow audio after the visitor
 * interacts with the page (click, tap or key press — scrolling doesn't count).
 * So the audio engine is created and unlocked on the first such gesture
 * anywhere on the page; until then the Sound button reads "Tap for sound".
 * The soundtrack is synthesized in the browser (audio.js), and sound effects
 * fire at each scene's CUES, timed against the active chapter bar's animation
 * clock, so they follow pausing and seeking for free.
 *
 * `children` is the (server-rendered) intro: eyebrow, heading, description.
 */
export default function CheckpointShort({ scenes, label, children }) {
  const rootRef = useRef(null);
  const [index, setIndex] = useState(0);
  const [run, setRun] = useState(0); // bump to remount (restart) the current scene
  const [inView, setInView] = useState(true);
  const [userPaused, setUserPaused] = useState(false);
  const [ended, setEnded] = useState(false);
  const [sound, setSound] = useState(true); // on by default; audible once unlocked
  const [unlocked, setUnlocked] = useState(false); // has the browser allowed audio yet?
  const audioRef = useRef(null);
  const barRef = useRef(null); // active chapter bar: its animation is the scene clock
  const lastCueRef = useRef(-1);

  const scene = scenes[index];
  const Visual = SCENES[scene.id];
  const paused = userPaused || ended || !inView;

  // Only play while at least half of the panel is on screen.
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.5 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const goTo = useCallback(
    (next) => {
      if (next >= scenes.length) {
        setEnded(true);
        return;
      }
      setEnded(false);
      setIndex(Math.max(0, next));
      setRun((r) => r + 1);
    },
    [scenes.length],
  );

  const replay = () => {
    setUserPaused(false);
    goTo(0);
  };

  const onProgressEnd = (e) => {
    if (e.animationName === "short-progress") goTo(index + 1);
  };

  const sceneKey = `${index}-${run}`;

  /** Elapsed ms in the current scene, read from the chapter bar's CSS animation. */
  const sceneTime = () => barRef.current?.getAnimations?.()[0]?.currentTime ?? null;

  // Unlock audio on the visitor's first gesture anywhere on the page. The
  // AudioContext must be created/resumed inside the gesture handler (iOS
  // Safari); the audio engine itself is code-split and only downloaded then.
  useEffect(() => {
    let alive = true;
    const events = ["pointerdown", "keydown", "touchend"];
    const unlock = () => {
      events.forEach((ev) => document.removeEventListener(ev, unlock, true));
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      ctx.resume();
      import("./audio").then(({ ShortAudio }) => {
        if (!alive) return ctx.close();
        audioRef.current = new ShortAudio(ctx);
        lastCueRef.current = sceneTime() ?? -1; // don't burst cues already passed
        setUnlocked(true);
      });
    };
    // Already interacted with the page (e.g. clicked a nav link)? Unlock now.
    if (navigator.userActivation?.hasBeenActive) unlock();
    else events.forEach((ev) => document.addEventListener(ev, unlock, true));
    return () => {
      alive = false;
      events.forEach((ev) => document.removeEventListener(ev, unlock, true));
    };
  }, []);

  const toggleSound = () => {
    // While still locked, the button reads "Tap for sound": that tap has just
    // unlocked audio (listener above), so keep sound on rather than toggling off.
    if (sound && !unlocked) return;
    lastCueRef.current = sceneTime() ?? -1; // don't replay cues already passed
    setSound((on) => !on);
  };

  // New scene: rewind the cue cursor and let the music follow the story's mood.
  useEffect(() => {
    lastCueRef.current = -1;
    audioRef.current?.setMood(scene.mood);
  }, [sceneKey, scene.mood]);

  // Music follows playback: fade out on pause / scroll away, longer at the end.
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !unlocked) return;
    if (!sound) audio.pause();
    else if (paused) audio.pause(ended ? 1.8 : 0.15);
    else {
      audio.setMood(scene.mood);
      audio.play();
    }
  }, [sound, unlocked, paused, ended, scene.mood]);

  // Fire this scene's sound effects as the scene clock passes each cue.
  useEffect(() => {
    if (!sound || !unlocked || paused) return;
    const cues = CUES[scene.id] ?? [];
    const k = scene.duration / AUTHORED[scene.id];
    let raf;
    const tick = () => {
      const t = sceneTime();
      if (t != null) {
        for (const [at, name] of cues) {
          const cueTime = at * k;
          if (cueTime > lastCueRef.current && cueTime <= t) audioRef.current?.sfx(name);
        }
        lastCueRef.current = t;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [sound, unlocked, paused, sceneKey, scene.id, scene.duration]);

  useEffect(
    () => () => {
      audioRef.current?.close();
      audioRef.current = null;
    },
    [],
  );

  return (
    <div
      ref={rootRef}
      data-paused={paused}
      role="region"
      aria-roledescription="animated short"
      aria-label={label}
      className="short grid overflow-hidden rounded-2xl border border-line bg-panel md:grid-cols-[1fr_auto] md:grid-rows-[auto_1fr]"
    >
      {/* Screen-reader version of the whole story. */}
      <ol className="sr-only">
        {scenes.map((s) => (
          <li key={s.id}>
            {s.text.join(" ")}
          </li>
        ))}
      </ol>

      {/* Intro */}
      <div className="p-6 sm:p-8 md:pb-0">{children}</div>

      {/* Stage — right column on desktop, between intro and caption on mobile. */}
      <div className="relative flex flex-col items-center border-y border-line bg-bg px-4 pb-4 md:col-start-2 md:row-span-2 md:row-start-1 md:border-y-0 md:border-l">
        <div className="relative z-20 flex w-full items-center justify-between py-3" aria-hidden="true">
          <span className="flex items-center gap-1.5 text-fg-2">
            <LogoMark size={12} className="text-accent" />
            <span className="font-mono text-[9px] tracking-[0.14em] uppercase">Dativerse</span>
          </span>
          {ended && <span className="font-mono text-[9px] tracking-[0.14em] text-muted uppercase">Tap to replay</span>}
        </div>

        {/* Fixed 9:16 stage; scenes are laid out in its pixel coordinates. */}
        <div
          key={sceneKey}
          className="relative shrink-0 overflow-hidden rounded-xl bg-bg ring-1 ring-line"
          style={{ width: STAGE_W, height: STAGE_H, "--k": scene.duration / AUTHORED[scene.id] }}
          aria-hidden="true"
        >
          <Visual text={scene.text} />
        </div>

        {/* Tap zones (stories-style): left = back, right = forward. */}
        <div className="absolute inset-x-0 top-10 bottom-0 z-10 flex">
          <button
            type="button"
            className="flex-1 cursor-w-resize"
            onClick={() => (ended ? replay() : goTo(index - 1))}
            aria-label={ended ? "Replay" : "Previous scene"}
          />
          <button
            type="button"
            className="flex-[2] cursor-e-resize"
            onClick={() => (ended ? replay() : goTo(index + 1))}
            aria-label={ended ? "Replay" : "Next scene"}
          />
        </div>
      </div>

      {/* Caption + controls */}
      <div className="flex flex-col justify-end p-6 sm:p-8">
        <div key={sceneKey} className="min-h-[11rem]" aria-hidden="true">
          <p style={anim("short-in", 0, 400)} className="font-mono text-[11px] text-accent">
            {pad(index + 1)} / {pad(scenes.length)} · {scene.part}
          </p>
          <p
            style={anim("short-in", 150)}
            className="mt-2 font-display text-[1.375rem] leading-tight font-semibold tracking-[-0.015em] text-balance md:text-[1.5rem]"
          >
            {scene.title}
          </p>
          {/* Voiceover line as subtitles. */}
          <p style={anim("short-in", 400)} className="mt-3 text-[14px] leading-relaxed text-fg-2">
            “{scene.voiceover}”
          </p>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={ended ? replay : () => setUserPaused((p) => !p)}
            className="grid size-9 shrink-0 place-items-center rounded-full border border-line-strong text-fg transition-colors hover:border-muted hover:bg-surface"
            aria-label={ended ? "Replay" : userPaused ? "Play" : "Pause"}
          >
            {ended ? (
              <ReplayIcon size={14} />
            ) : userPaused ? (
              <PlayIcon className="ml-px size-3.5" />
            ) : (
              <PauseIcon className="size-3.5" />
            )}
          </button>
          <button
            type="button"
            onClick={toggleSound}
            aria-pressed={sound}
            aria-label={sound ? (unlocked ? "Turn sound off" : "Tap for sound") : "Turn sound on"}
            className={`flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-3 text-[12px] transition-colors hover:bg-surface ${
              sound ? "border-accent/60 text-accent" : "border-line-strong text-fg-2 hover:border-muted hover:text-fg"
            }`}
          >
            {sound ? <SoundOnIcon size={15} /> : <SoundOffIcon size={15} />}
            <span className={sound && !unlocked ? "" : "max-sm:sr-only"}>{sound && !unlocked ? "Tap for sound" : "Sound"}</span>
          </button>

          {/* Chapter bars double as scene navigation. */}
          <ol className="flex w-full gap-1 sm:w-auto sm:flex-1">
            {scenes.map((s, i) => (
              <li key={s.id} className="min-w-6 basis-0" style={{ flexGrow: s.duration }}>
                <button
                  type="button"
                  onClick={() => goTo(i)}
                  aria-label={`Scene ${i + 1}: ${s.title}`}
                  title={s.title}
                  aria-current={i === index ? "step" : undefined}
                  className="group flex h-6 w-full items-center"
                >
                  <span className="block h-1 w-full overflow-hidden rounded-full bg-line-strong transition-colors group-hover:bg-muted">
                    {i < index || (ended && i === index) ? (
                      <span className="block h-full bg-accent" />
                    ) : i === index ? (
                      <span
                        key={run}
                        ref={barRef}
                        className="block h-full origin-left bg-accent"
                        style={{ animation: `short-progress ${s.duration}ms linear both` }}
                        onAnimationEnd={onProgressEnd}
                      />
                    ) : null}
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
