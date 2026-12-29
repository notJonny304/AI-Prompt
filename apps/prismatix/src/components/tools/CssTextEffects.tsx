import { useState, useMemo, useEffect } from 'react';
import { Copy, Check, Type, MousePointerClick, Code2, RotateCcw, Box, Palette, Save, Trash2, Shuffle, Sparkles, ChevronDown, ChevronUp, Wand2 } from 'lucide-react';

/**
 * Effect model
 * - type: 'text' | 'button'
 * - is3D: tags effects that read as three-dimensional / raised / depth-based
 * - isCustom: true for user-made effects from either Custom Maker (deletable, persisted to localStorage)
 * - css: base declarations
 *    - for 'text' effects these are parsed into an inline style applied to a <span>
 *    - for 'button' effects these are rendered as real CSS in a <style> block, scoped to a class
 * - hover / active: button-only pseudo-class declarations
 * - animation / keyframes: optional CSS animation, works for both types
 * - extra: button-only raw pseudo-element rules, "&" stands in for the button's class
 */

const CUSTOM_STORAGE_KEY = 'css-effects-gallery:custom-text-effects';

function loadCustomEffects() {
  try {
    const raw = localStorage.getItem(CUSTOM_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function persistCustomEffects(effects) {
  try {
    localStorage.setItem(CUSTOM_STORAGE_KEY, JSON.stringify(effects));
  } catch {
    // storage unavailable — custom effects just won't persist across reloads
  }
}

const TEXT_EFFECTS = [
  // ─── Original 20 (minus the old broken "3D Button" entry, which is now a real Button effect below) ───
  { id: 'neon-glow', label: 'Neon Glow', type: 'text', css: `color: #fff; text-shadow: 0 0 7px #fff, 0 0 10px #fff, 0 0 21px #fff, 0 0 42px #0fa, 0 0 82px #0fa, 0 0 92px #0fa, 0 0 102px #0fa, 0 0 151px #0fa;` },
  { id: 'fire-text', label: 'Fire Text', type: 'text', css: `color: #fff; text-shadow: 0 0 4px #fff, 0 0 11px #fff, 0 0 19px #fff, 0 0 40px #f90, 0 0 80px #f90, 0 0 90px #f90, 0 0 100px #f90, 0 0 150px #f90;` },
  { id: 'rainbow', label: 'Rainbow Shift', type: 'text', css: `background: linear-gradient(90deg, #ff0000, #ff7700, #ffff00, #00ff00, #0077ff, #8b00ff, #ff0000); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-size: 200% auto;`, animation: 'rainbowShift 3s linear infinite', keyframes: `@keyframes rainbowShift { to { background-position: 200% center; } }` },
  { id: 'glitch', label: 'Glitch', type: 'text', css: `position: relative; color: #fff;`, animation: 'glitchSkew 1s infinite linear alternate-reverse', keyframes: `@keyframes glitchSkew { 0% { transform: skew(0deg); } 20% { transform: skew(-2deg); } 40% { transform: skew(0.5deg); text-shadow: -2px 0 #ff00de, 2px 0 #00fff9; } 60% { transform: skew(0deg); text-shadow: 2px 0 #ff00de, -2px 0 #00fff9; } 80% { transform: skew(-1deg); } 100% { transform: skew(0deg); text-shadow: none; } }` },
  { id: '3d-shadow', label: '3D Shadow', type: 'text', is3D: true, css: `color: #fff; text-shadow: 0 1px 0 #ccc, 0 2px 0 #c9c9c9, 0 3px 0 #bbb, 0 4px 0 #b9b9b9, 0 5px 0 #aaa, 0 6px 1px rgba(0,0,0,.1), 0 0 5px rgba(0,0,0,.1), 0 1px 3px rgba(0,0,0,.3), 0 3px 5px rgba(0,0,0,.2), 0 5px 10px rgba(0,0,0,.25), 0 10px 10px rgba(0,0,0,.2);` },
  { id: 'typewriter', label: 'Typewriter', type: 'text', css: `font-family: monospace; color: #fff; border-right: 2px solid #fff; white-space: nowrap; overflow: hidden; width: 0;`, animation: 'typing 3s steps(20, end) forwards, blink 0.7s step-end infinite', keyframes: `@keyframes typing { from { width: 0 } to { width: 100% } } @keyframes blink { from, to { border-color: transparent } 50% { border-color: #fff; } }` },
  { id: 'gradient-text', label: 'Gradient Text', type: 'text', css: `background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent;` },
  { id: 'stroke-text', label: 'Stroke / Outline', type: 'text', css: `-webkit-text-stroke: 2px #fff; color: transparent;` },
  { id: 'retro-shadow', label: 'Retro Shadow', type: 'text', css: `color: #ff6b6b; text-shadow: 3px 3px 0 #feca57, 6px 6px 0 #48dbfb, 9px 9px 0 #ff9ff3;` },
  { id: 'metallic', label: 'Metallic', type: 'text', css: `background: linear-gradient(180deg, #bbb 0%, #fff 40%, #666 60%, #999 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent;` },
  { id: 'wave', label: 'Wave Float', type: 'text', css: `display: inline-block; color: #fff;`, animation: 'waveFloat 2s ease-in-out infinite', keyframes: `@keyframes waveFloat { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-12px); } }` },
  { id: 'pulse-glow', label: 'Pulse Glow', type: 'text', css: `color: #fff;`, animation: 'pulseGlow 2s ease-in-out infinite', keyframes: `@keyframes pulseGlow { 0%, 100% { text-shadow: 0 0 5px #00f2ff, 0 0 10px #00f2ff, 0 0 20px #00f2ff; } 50% { text-shadow: 0 0 20px #00f2ff, 0 0 40px #00f2ff, 0 0 80px #00f2ff, 0 0 120px #00f2ff; } }` },
  { id: 'emboss', label: 'Emboss', type: 'text', is3D: true, css: `color: #555; text-shadow: -1px -1px 0 #fff, 1px 1px 0 #333;` },
  { id: 'frozen', label: 'Frozen / Ice', type: 'text', css: `color: #a5f3fc; text-shadow: 0 0 5px #67e8f9, 0 0 15px #22d3ee, 0 0 30px #06b6d4, 0 0 60px #0891b2;` },
  { id: 'gold', label: 'Gold Foil', type: 'text', css: `background: linear-gradient(135deg, #bf953f, #fcf6ba, #b38728, #fbf5b7, #aa771c); -webkit-background-clip: text; -webkit-text-fill-color: transparent;` },
  { id: 'shake', label: 'Shake', type: 'text', css: `display: inline-block; color: #ff4444;`, animation: 'shakeText 0.15s linear infinite', keyframes: `@keyframes shakeText { 0% { transform: translate(0); } 25% { transform: translate(-2px, 2px); } 50% { transform: translate(2px, -2px); } 75% { transform: translate(-2px, -2px); } 100% { transform: translate(2px, 2px); } }` },
  { id: 'blur-reveal', label: 'Blur Reveal', type: 'text', css: `color: #fff; filter: blur(8px);`, animation: 'blurReveal 2s ease-out forwards', keyframes: `@keyframes blurReveal { to { filter: blur(0); } }` },
  { id: 'retro-flicker', label: 'Retro Flicker', type: 'text', css: `color: #0f0; font-family: monospace; text-shadow: 0 0 10px #0f0;`, animation: 'retroFlicker 0.1s infinite', keyframes: `@keyframes retroFlicker { 0%, 100% { opacity: 1; } 50% { opacity: 0.85; } 30% { opacity: 0.95; } 70% { opacity: 0.9; } }` },
  { id: 'rotate3d', label: '3D Rotate', type: 'text', is3D: true, css: `display: inline-block; color: #fff; perspective: 400px;`, animation: 'rotate3d 4s linear infinite', keyframes: `@keyframes rotate3d { from { transform: rotateY(0deg); } to { transform: rotateY(360deg); } }` },
  { id: 'stamp', label: 'Rubber Stamp', type: 'text', css: `color: #c0392b; border: 3px solid #c0392b; padding: 4px 16px; border-radius: 6px; display: inline-block; transform: rotate(-12deg); text-transform: uppercase; letter-spacing: 4px; opacity: 0.8;` },
  // ─── 40 more text effects ───
  { id: 'plasma', label: 'Plasma Wave', type: 'text', css: `background: linear-gradient(90deg, #ff00ff, #00ffff, #ff00ff); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-size: 300% auto;`, animation: 'plasmaWave 2s linear infinite', keyframes: `@keyframes plasmaWave { to { background-position: 300% center; } }` },
  { id: 'hologram', label: 'Hologram', type: 'text', css: `color: transparent; background: linear-gradient(45deg, #00ff88, #00ffff, #8888ff, #ff88ff, #00ff88); -webkit-background-clip: text; background-size: 400% 400%;`, animation: 'holoShift 4s ease infinite', keyframes: `@keyframes holoShift { 0% { background-position: 0% 50%; } 50% { background-position: 100% 50%; } 100% { background-position: 0% 50%; } }` },
  { id: 'electric', label: 'Electric Spark', type: 'text', css: `color: #fff;`, animation: 'electricSpark 0.3s infinite', keyframes: `@keyframes electricSpark { 0%, 100% { text-shadow: 0 0 4px #fff, 0 0 11px #fff, 0 0 19px #fff, 0 0 40px #0ff, 0 0 80px #0ff; } 25% { text-shadow: -1px 0 4px #fff, 1px 0 11px #0ff, 0 0 19px #0ff; } 75% { text-shadow: 1px 0 4px #fff, -1px 0 11px #0ff, 0 0 40px #0ff, 0 0 80px #0ff; } }` },
  { id: 'cyberpunk', label: 'Cyberpunk', type: 'text', css: `color: #f0f; text-shadow: 3px 0 0 #0ff, -3px 0 0 #ff0; letter-spacing: 4px; text-transform: uppercase;` },
  { id: 'smoke', label: 'Smoke Rise', type: 'text', css: `display: inline-block; color: #888;`, animation: 'smokeRise 3s ease-in-out infinite', keyframes: `@keyframes smokeRise { 0%, 100% { transform: translateY(0) scale(1); opacity: 1; filter: blur(0); } 50% { transform: translateY(-8px) scale(1.05); opacity: 0.7; filter: blur(1px); } }` },
  { id: 'matrix-text', label: 'Matrix Code', type: 'text', css: `color: #0f0; font-family: monospace; text-shadow: 0 0 5px #0f0, 0 0 15px #0f0, 0 0 30px #0f0; letter-spacing: 6px;` },
  { id: 'vaporwave', label: 'Vaporwave', type: 'text', css: `background: linear-gradient(180deg, #ff71ce 0%, #01cdfe 50%, #05ffa1 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent; letter-spacing: 8px;` },
  { id: 'blood-drip', label: 'Blood Drip', type: 'text', css: `color: #8b0000; text-shadow: 0 2px 0 #5c0000, 0 4px 4px rgba(0,0,0,0.4); letter-spacing: 2px;` },
  { id: 'neon-pink', label: 'Neon Pink', type: 'text', css: `color: #fff; text-shadow: 0 0 7px #ff00de, 0 0 14px #ff00de, 0 0 42px #ff00de, 0 0 82px #ff00de, 0 0 92px #ff00de;` },
  { id: 'neon-blue', label: 'Neon Blue', type: 'text', css: `color: #fff; text-shadow: 0 0 7px #00c8ff, 0 0 14px #00c8ff, 0 0 42px #00c8ff, 0 0 82px #00c8ff;` },
  { id: 'letterpress', label: 'Letterpress', type: 'text', is3D: true, css: `color: #222; text-shadow: 0 1px 1px rgba(255,255,255,0.6), 0 -1px 1px rgba(0,0,0,0.3);` },
  { id: 'chalkboard', label: 'Chalkboard', type: 'text', css: `color: #eee; text-shadow: 1px 1px 0 rgba(0,0,0,0.5); letter-spacing: 2px; font-family: 'Courier New', monospace;` },
  { id: 'candy-stripe', label: 'Candy Stripe', type: 'text', css: `background: repeating-linear-gradient(45deg, #ff6b6b, #ff6b6b 10px, #feca57 10px, #feca57 20px, #48dbfb 20px, #48dbfb 30px); -webkit-background-clip: text; -webkit-text-fill-color: transparent;` },
  { id: 'sunset-gradient', label: 'Sunset Gradient', type: 'text', css: `background: linear-gradient(to bottom, #ff512f, #f09819, #ff512f); -webkit-background-clip: text; -webkit-text-fill-color: transparent;` },
  { id: 'ocean-depth', label: 'Ocean Depth', type: 'text', css: `background: linear-gradient(to bottom, #2193b0, #6dd5ed); -webkit-background-clip: text; -webkit-text-fill-color: transparent; text-shadow: none;` },
  { id: 'aurora-borealis', label: 'Aurora Borealis', type: 'text', css: `background: linear-gradient(135deg, #00ff87, #60efff, #ff00c8, #6e00ff); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-size: 300% 300%;`, animation: 'auroraShift 5s ease infinite', keyframes: `@keyframes auroraShift { 0% { background-position: 0% 50%; } 50% { background-position: 100% 50%; } 100% { background-position: 0% 50%; } }` },
  { id: 'scanlines', label: 'CRT Scanlines', type: 'text', css: `color: #0f0; background: repeating-linear-gradient(0deg, rgba(0,0,0,0) 0px, rgba(0,0,0,0) 1px, rgba(0,0,0,0.15) 1px, rgba(0,0,0,0.15) 2px); -webkit-background-clip: text; text-shadow: 0 0 8px #0f0;` },
  { id: 'disco-ball', label: 'Disco Ball', type: 'text', css: `color: #fff;`, animation: 'discoBall 2s linear infinite', keyframes: `@keyframes discoBall { 0% { text-shadow: 0 0 10px #ff0000; } 16% { text-shadow: 0 0 10px #ff8800; } 33% { text-shadow: 0 0 10px #ffff00; } 50% { text-shadow: 0 0 10px #00ff00; } 66% { text-shadow: 0 0 10px #0088ff; } 83% { text-shadow: 0 0 10px #8800ff; } 100% { text-shadow: 0 0 10px #ff0000; } }` },
  { id: 'comic-book', label: 'Comic Book', type: 'text', is3D: true, css: `color: #ffff00; -webkit-text-stroke: 2px #000; text-shadow: 4px 4px 0 #000; text-transform: uppercase; letter-spacing: 3px;` },
  { id: 'glass-text', label: 'Glass / Frosted', type: 'text', is3D: true, css: `color: rgba(255,255,255,0.15); text-shadow: 0 1px 3px rgba(255,255,255,0.3); -webkit-text-stroke: 1px rgba(255,255,255,0.3); backdrop-filter: blur(2px);` },
  { id: 'bounce', label: 'Bounce', type: 'text', css: `display: inline-block; color: #feca57;`, animation: 'bounceText 0.6s ease infinite', keyframes: `@keyframes bounceText { 0%, 100% { transform: translateY(0) scaleY(1); } 30% { transform: translateY(-15px) scaleY(1.1); } 60% { transform: translateY(0) scaleY(0.9) scaleX(1.1); } 80% { transform: scaleY(1.05) scaleX(0.95); } }` },
  { id: 'spin', label: 'Spin', type: 'text', css: `display: inline-block; color: #fff;`, animation: 'spinText 2s linear infinite', keyframes: `@keyframes spinText { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }` },
  { id: 'rubberband', label: 'Rubber Band', type: 'text', css: `display: inline-block; color: #48dbfb;`, animation: 'rubberBand 1.5s ease infinite', keyframes: `@keyframes rubberBand { 0% { transform: scale(1); } 30% { transform: scaleX(1.25) scaleY(0.75); } 40% { transform: scaleX(0.75) scaleY(1.25); } 50% { transform: scaleX(1.15) scaleY(0.85); } 65% { transform: scaleX(0.95) scaleY(1.05); } 75% { transform: scaleX(1.05) scaleY(0.95); } 100% { transform: scale(1); } }` },
  { id: 'heartbeat', label: 'Heartbeat', type: 'text', css: `display: inline-block; color: #ff6b6b;`, animation: 'heartbeat 1.2s ease-in-out infinite', keyframes: `@keyframes heartbeat { 0%, 100% { transform: scale(1); } 14% { transform: scale(1.15); } 28% { transform: scale(1); } 42% { transform: scale(1.15); } 70% { transform: scale(1); } }` },
  { id: 'jello', label: 'Jello Wobble', type: 'text', css: `display: inline-block; color: #ff9ff3;`, animation: 'jelloWobble 2s ease infinite', keyframes: `@keyframes jelloWobble { 0%, 100% { transform: skewX(0) skewY(0); } 11% { transform: skewX(-6deg) skewY(-6deg); } 22% { transform: skewX(4deg) skewY(4deg); } 33% { transform: skewX(-3deg) skewY(-3deg); } 44% { transform: skewX(2deg) skewY(2deg); } 55% { transform: skewX(-1deg) skewY(-1deg); } }` },
  { id: 'flip', label: 'Flip In', type: 'text', is3D: true, css: `display: inline-block; color: #fff;`, animation: 'flipIn 2s ease-in-out infinite', keyframes: `@keyframes flipIn { 0% { transform: perspective(400px) rotateX(90deg); opacity: 0; } 40% { transform: perspective(400px) rotateX(-10deg); } 70% { transform: perspective(400px) rotateX(10deg); opacity: 1; } 100% { transform: perspective(400px) rotateX(0deg); opacity: 1; } }` },
  { id: 'zoom-pulse', label: 'Zoom Pulse', type: 'text', css: `display: inline-block; color: #fff;`, animation: 'zoomPulse 1.5s ease-in-out infinite', keyframes: `@keyframes zoomPulse { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.2); } }` },
  { id: 'swing', label: 'Swing', type: 'text', css: `display: inline-block; color: #feca57; transform-origin: top center;`, animation: 'swingText 2s ease-in-out infinite', keyframes: `@keyframes swingText { 20% { transform: rotate(15deg); } 40% { transform: rotate(-10deg); } 60% { transform: rotate(5deg); } 80% { transform: rotate(-5deg); } 100% { transform: rotate(0deg); } }` },
  { id: 'chrome', label: 'Chrome Shine', type: 'text', css: `background: linear-gradient(90deg, #555 0%, #fff 20%, #555 40%, #fff 60%, #555 80%, #fff 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-size: 200% auto;`, animation: 'chromeShine 3s linear infinite', keyframes: `@keyframes chromeShine { to { background-position: 200% center; } }` },
  { id: 'lava-text', label: 'Lava Flow', type: 'text', css: `background: linear-gradient(90deg, #ff0000, #ff8800, #ffff00, #ff8800, #ff0000); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-size: 200% auto;`, animation: 'lavaFlow 3s ease infinite', keyframes: `@keyframes lavaFlow { to { background-position: 200% center; } }` },
  { id: 'blueprint', label: 'Blueprint', type: 'text', css: `color: #e8f0ff; text-shadow: 0 0 2px #4da6ff; -webkit-text-stroke: 0.5px #4da6ff; letter-spacing: 3px; font-family: monospace;` },
  { id: 'woodburn', label: 'Wood Burn', type: 'text', css: `background: linear-gradient(180deg, #8B4513, #D2691E, #8B4513); -webkit-background-clip: text; -webkit-text-fill-color: transparent; text-shadow: none;` },
  { id: 'galaxy', label: 'Galaxy', type: 'text', css: `background: linear-gradient(135deg, #0c0033, #1a0066, #6600cc, #cc00ff, #0c0033); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-size: 300% 300%;`, animation: 'galaxySpin 6s ease infinite', keyframes: `@keyframes galaxySpin { 0% { background-position: 0% 50%; } 50% { background-position: 100% 50%; } 100% { background-position: 0% 50%; } }` },
  { id: 'pixel-text', label: 'Pixel Art', type: 'text', css: `color: #4CAF50; font-family: monospace; text-shadow: 2px 0 0 #4CAF50, -2px 0 0 #4CAF50, 0 2px 0 #4CAF50, 0 -2px 0 #4CAF50; letter-spacing: 6px;` },
  { id: 'double-glow', label: 'Double Glow', type: 'text', css: `color: #fff; text-shadow: 0 0 10px #f0f, 0 0 20px #f0f, 0 0 30px #f0f, 0 0 10px #0ff, 0 0 20px #0ff, 0 0 30px #0ff;` },
  { id: 'anaglyph', label: 'Anaglyph 3D', type: 'text', is3D: true, css: `color: #fff; text-shadow: -3px 0 0 #ff0000, 3px 0 0 #00ffff;` },
  { id: 'underline-reveal', label: 'Underline Reveal', type: 'text', css: `color: #fff; display: inline-block; border-bottom: 3px solid transparent;`, animation: 'underlineReveal 2s ease infinite', keyframes: `@keyframes underlineReveal { 0% { border-bottom-color: transparent; } 50% { border-bottom-color: #00f2ff; } 100% { border-bottom-color: transparent; } }` },
  { id: 'breathing', label: 'Breathing', type: 'text', css: `display: inline-block; color: #a5f3fc;`, animation: 'breathe 4s ease-in-out infinite', keyframes: `@keyframes breathe { 0%, 100% { opacity: 0.4; transform: scale(0.95); } 50% { opacity: 1; transform: scale(1.05); } }` },
  { id: 'spotlight', label: 'Spotlight', type: 'text', css: `color: #333; background: radial-gradient(circle at var(--x, 50%) var(--y, 50%), #fff 0%, #333 50%); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-size: 200% 200%;`, animation: 'spotlightMove 3s ease infinite', keyframes: `@keyframes spotlightMove { 0% { background-position: 0% 50%; } 50% { background-position: 100% 50%; } 100% { background-position: 0% 50%; } }` },
  { id: 'dissolve', label: 'Dissolve', type: 'text', css: `display: inline-block; color: #fff;`, animation: 'dissolveText 3s ease infinite', keyframes: `@keyframes dissolveText { 0%, 100% { opacity: 1; filter: blur(0); } 50% { opacity: 0.2; filter: blur(4px); } }` },
  { id: 'slide-up', label: 'Slide Up', type: 'text', css: `display: inline-block; color: #fff;`, animation: 'slideUp 2s ease infinite', keyframes: `@keyframes slideUp { 0%, 100% { transform: translateY(0); opacity: 1; } 50% { transform: translateY(-20px); opacity: 0.3; } }` },
  { id: 'neon-orange', label: 'Neon Orange', type: 'text', css: `color: #fff; text-shadow: 0 0 7px #ff6600, 0 0 14px #ff6600, 0 0 42px #ff6600, 0 0 82px #ff4400;` },
  { id: 'toxic-green', label: 'Toxic Green', type: 'text', css: `color: #39ff14; text-shadow: 0 0 5px #39ff14, 0 0 20px #39ff14, 0 0 40px #20c20e, 0 0 80px #20c20e; font-family: monospace;` },
  { id: 'ink-bleed', label: 'Ink Bleed', type: 'text', css: `color: #1a1a2e; text-shadow: 0 0 1px #1a1a2e, 0 0 3px #16213e, 0 0 8px #0f3460; letter-spacing: 1px;` },
  { id: 'stencil', label: 'Stencil', type: 'text', css: `color: transparent; -webkit-text-stroke: 2px #888; letter-spacing: 8px; text-transform: uppercase;` },
  { id: 'vintage-fade', label: 'Vintage Fade', type: 'text', css: `color: #d4a574; text-shadow: 1px 1px 2px rgba(0,0,0,0.3); letter-spacing: 3px; font-style: italic;` },
  { id: 'glowing-outline', label: 'Glowing Outline', type: 'text', css: `color: transparent; -webkit-text-stroke: 1.5px #0ff; text-shadow: 0 0 10px #0ff, 0 0 20px #0ff;` },
  { id: 'paper-cutout', label: 'Paper Cutout', type: 'text', is3D: true, css: `color: #fff; text-shadow: 2px 2px 0 #ddd, 3px 3px 0 #bbb, 4px 4px 0 #999; letter-spacing: 2px;` },
  { id: 'wave-gradient', label: 'Wave Gradient', type: 'text', css: `display: inline-block; background: linear-gradient(90deg, #fc466b, #3f5efb); -webkit-background-clip: text; -webkit-text-fill-color: transparent;`, animation: 'waveGrad 2s ease-in-out infinite', keyframes: `@keyframes waveGrad { 0%, 100% { transform: translateY(0) rotate(-2deg); } 50% { transform: translateY(-8px) rotate(2deg); } }` },
  { id: 'flicker-neon', label: 'Flickering Neon', type: 'text', css: `color: #fff; text-shadow: 0 0 10px #fff, 0 0 20px #fff, 0 0 30px #e60073, 0 0 40px #e60073;`, animation: 'flickerNeon 3s linear infinite', keyframes: `@keyframes flickerNeon { 0%, 19%, 21%, 23%, 25%, 54%, 56%, 100% { text-shadow: 0 0 10px #fff, 0 0 20px #fff, 0 0 30px #e60073, 0 0 40px #e60073; } 20%, 24%, 55% { text-shadow: none; } }` },
  // ─── 30 more text effects ───
  { id: 'cotton-candy', label: 'Cotton Candy', type: 'text', css: `background: linear-gradient(90deg, #ffafbd, #ffc3a0, #ffafbd); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-size: 200% auto;`, animation: 'cottonShift 4s linear infinite', keyframes: `@keyframes cottonShift { to { background-position: 200% center; } }` },
  { id: 'liquid-metal', label: 'Liquid Metal', type: 'text', css: `background: linear-gradient(120deg, #d7d7d7 0%, #fff 25%, #8a8a8a 50%, #fff 75%, #d7d7d7 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-size: 250% auto;`, animation: 'liquidFlow 3s linear infinite', keyframes: `@keyframes liquidFlow { to { background-position: 250% center; } }` },
  { id: 'shattered-glass', label: 'Shattered Glass', type: 'text', is3D: true, css: `color: #dbeafe; text-shadow: 1px 1px 0 rgba(255,255,255,0.4), -1px -1px 0 rgba(0,0,0,0.3), 2px 2px 3px rgba(59,130,246,0.4); -webkit-text-stroke: 0.5px rgba(255,255,255,0.3);` },
  { id: 'sunburst', label: 'Sunburst', type: 'text', css: `background: radial-gradient(circle, #fff700 0%, #ff9d00 60%, #ff3d00 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent;` },
  { id: 'deep-sea', label: 'Deep Sea', type: 'text', css: `color: #7dd3fc; text-shadow: 0 0 10px #0369a1, 0 0 20px #0c4a6e, 0 4px 10px rgba(0,0,0,0.5);` },
  { id: 'candy-pop', label: 'Candy Pop', type: 'text', css: `display: inline-block; color: #ff2d78;`, animation: 'candyPop 1s ease infinite', keyframes: `@keyframes candyPop { 0%, 100% { transform: scale(1); text-shadow: 3px 3px 0 #ffd166; } 50% { transform: scale(1.08); text-shadow: 5px 5px 0 #06d6a0; } }` },
  { id: 'foil-stamp', label: 'Foil Stamp', type: 'text', is3D: true, css: `background: linear-gradient(135deg, #c0c0c0, #fff, #808080, #fff, #c0c0c0); -webkit-background-clip: text; -webkit-text-fill-color: transparent; text-shadow: 0 1px 1px rgba(0,0,0,0.4);` },
  { id: 'x-ray', label: 'X-Ray', type: 'text', css: `color: #000; -webkit-text-stroke: 1px #7dd3fc; text-shadow: 0 0 10px #38bdf8, 0 0 25px #0284c7; opacity: 0.9;` },
  { id: 'lightning-strike', label: 'Lightning Strike', type: 'text', css: `color: #fff;`, animation: 'lightningStrike 2.5s ease-in-out infinite', keyframes: `@keyframes lightningStrike { 0%, 88%, 100% { text-shadow: 0 0 5px #fff, 0 0 15px #a78bfa; opacity: 1; } 90% { text-shadow: 0 0 25px #fff, 0 0 60px #fff, 0 0 100px #7c3aed; opacity: 1; } 92% { opacity: 0.3; text-shadow: none; } 94% { text-shadow: 0 0 25px #fff, 0 0 60px #fff; opacity: 1; } }` },
  { id: 'sand-dune', label: 'Sand Dune', type: 'text', css: `background: linear-gradient(180deg, #f4e1a1, #d9a441, #b8792f); -webkit-background-clip: text; -webkit-text-fill-color: transparent;` },
  { id: 'holographic-foil', label: 'Holographic Foil', type: 'text', css: `background: linear-gradient(120deg, #ff9a9e, #fad0c4, #fbc2eb, #a18cd1, #84fab0, #ff9a9e); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-size: 400% auto;`, animation: 'holoFoil 5s linear infinite', keyframes: `@keyframes holoFoil { to { background-position: 400% center; } }` },
  { id: 'inflated-balloon', label: 'Inflated Balloon', type: 'text', is3D: true, css: `color: #fca5a5; text-shadow: -3px -3px 4px rgba(255,255,255,0.6), 4px 4px 10px rgba(153,27,27,0.6), inset 0 0 0 rgba(0,0,0,0);` },
  { id: 'circuit-board', label: 'Circuit Board', type: 'text', css: `color: #a3e635; font-family: monospace; text-shadow: 0 0 4px #a3e635, 0 0 12px #4d7c0f; letter-spacing: 3px;` },
  { id: 'watercolor', label: 'Watercolor', type: 'text', css: `background: linear-gradient(135deg, #a8dadc, #457b9d, #e63946); -webkit-background-clip: text; -webkit-text-fill-color: transparent; opacity: 0.85; filter: blur(0.3px);` },
  { id: 'origami-fold', label: 'Origami Fold', type: 'text', is3D: true, css: `color: #fef3c7; text-shadow: 2px 0 0 #fbbf24, -2px 0 0 #f59e0b, 0 3px 3px rgba(0,0,0,0.3);` },
  { id: 'starfield', label: 'Starfield', type: 'text', css: `color: #fff; text-shadow: 0 0 4px #fff, 0 0 8px #93c5fd, 0 0 20px #3b82f6;`, animation: 'starTwinkle 1.5s ease-in-out infinite', keyframes: `@keyframes starTwinkle { 0%, 100% { opacity: 1; } 50% { opacity: 0.6; } }` },
  { id: 'molten-gold', label: 'Molten Gold', type: 'text', css: `background: linear-gradient(90deg, #7a5c00, #ffd700, #fff8dc, #ffd700, #7a5c00); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-size: 200% auto;`, animation: 'moltenGold 2s linear infinite', keyframes: `@keyframes moltenGold { to { background-position: 200% center; } }` },
  { id: 'radioactive', label: 'Radioactive', type: 'text', css: `color: #ecfccb; text-shadow: 0 0 5px #bef264, 0 0 20px #84cc16, 0 0 40px #4d7c0f;`, animation: 'radioPulse 1.8s ease-in-out infinite', keyframes: `@keyframes radioPulse { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.04); } }` },
  { id: 'carved-stone', label: 'Carved Stone', type: 'text', is3D: true, css: `color: #9ca3af; text-shadow: 1px 1px 0 rgba(255,255,255,0.5), -1px -1px 2px rgba(0,0,0,0.6), 0 3px 4px rgba(0,0,0,0.3);` },
  { id: 'neon-purple', label: 'Neon Purple', type: 'text', css: `color: #fff; text-shadow: 0 0 7px #a855f7, 0 0 14px #a855f7, 0 0 42px #a855f7, 0 0 82px #7e22ce;` },
  { id: 'ghost-fade', label: 'Ghost Fade', type: 'text', css: `color: #e5e7eb;`, animation: 'ghostFade 3s ease-in-out infinite', keyframes: `@keyframes ghostFade { 0%, 100% { opacity: 0.9; filter: blur(0); } 50% { opacity: 0.3; filter: blur(2px); transform: translateY(-4px); } }` },
  { id: 'love-letter', label: 'Love Letter', type: 'text', css: `color: #be123c; text-shadow: 1px 1px 2px rgba(0,0,0,0.15); font-style: italic; letter-spacing: 1px;` },
  { id: 'tie-dye', label: 'Tie-Dye', type: 'text', css: `background: conic-gradient(from 90deg, #ff0000, #ff7f00, #ffff00, #00ff00, #0000ff, #8b00ff, #ff0000); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-size: 200% 200%;`, animation: 'tieDyeSpin 6s linear infinite', keyframes: `@keyframes tieDyeSpin { to { background-position: 200% 200%; } }` },
  { id: 'inflated-3d', label: 'Puffy 3D', type: 'text', is3D: true, css: `color: #fef08a; text-shadow: 0 1px 0 #fde047, 0 2px 0 #facc15, 0 3px 0 #eab308, 0 4px 0 #ca8a04, 0 6px 10px rgba(0,0,0,0.35);` },
  { id: 'copper-patina', label: 'Copper Patina', type: 'text', css: `background: linear-gradient(180deg, #b87333, #4fa896, #b87333); -webkit-background-clip: text; -webkit-text-fill-color: transparent;` },
  { id: 'signal-static', label: 'Signal Static', type: 'text', css: `color: #fff; font-family: monospace;`, animation: 'signalStatic 0.15s steps(2) infinite', keyframes: `@keyframes signalStatic { 0% { text-shadow: 1px 0 #ff00de, -1px 0 #00fff9; } 50% { text-shadow: -1px 0 #ff00de, 1px 0 #00fff9; } 100% { text-shadow: 1px 0 #ff00de, -1px 0 #00fff9; } }` },
  { id: 'birthday-balloon', label: 'Birthday Confetti', type: 'text', css: `color: #f472b6; text-shadow: 2px 0 #facc15, -2px 0 #34d399, 0 2px #60a5fa; letter-spacing: 2px;` },
  { id: 'midnight-sky', label: 'Midnight Sky', type: 'text', css: `background: linear-gradient(180deg, #0f172a, #1e3a8a, #6366f1); -webkit-background-clip: text; -webkit-text-fill-color: transparent; text-shadow: 0 0 20px rgba(99,102,241,0.4);` },
  { id: 'engraved-metal', label: 'Engraved Metal', type: 'text', is3D: true, css: `color: #71717a; text-shadow: -1px -1px 1px rgba(0,0,0,0.6), 1px 1px 1px rgba(255,255,255,0.5);` },
  { id: 'popsicle', label: 'Popsicle', type: 'text', css: `background: linear-gradient(180deg, #f87171, #fb923c, #facc15); -webkit-background-clip: text; -webkit-text-fill-color: transparent; -webkit-text-stroke: 1px rgba(255,255,255,0.4);` },
  // ─── NEW: 20 more 3D-forward text effects ───
  { id: 'cube-face', label: '3D Cube Face', type: 'text', is3D: true, css: `display: inline-block; color: #fff; perspective: 500px;`, animation: 'cubeFaceSpin 5s linear infinite', keyframes: `@keyframes cubeFaceSpin { 0% { transform: rotateX(0deg) rotateY(0deg); } 50% { transform: rotateX(15deg) rotateY(180deg); } 100% { transform: rotateX(0deg) rotateY(360deg); } }` },
  { id: 'orbit-text', label: 'Orbit Depth', type: 'text', is3D: true, css: `display: inline-block; color: #fff; perspective: 600px;`, animation: 'orbitDepth 4s ease-in-out infinite', keyframes: `@keyframes orbitDepth { 0%, 100% { transform: rotateY(-25deg) translateZ(0px) scale(1); } 50% { transform: rotateY(25deg) translateZ(40px) scale(1.08); } }` },
  { id: 'tumble-3d', label: 'Tumble 3D', type: 'text', is3D: true, css: `display: inline-block; color: #fff; perspective: 500px;`, animation: 'tumble3d 3.5s ease-in-out infinite', keyframes: `@keyframes tumble3d { 0%, 100% { transform: rotateX(0deg) rotateY(0deg) rotateZ(0deg); } 33% { transform: rotateX(20deg) rotateY(15deg) rotateZ(-5deg); } 66% { transform: rotateX(-15deg) rotateY(-20deg) rotateZ(5deg); } }` },
  { id: 'perspective-pop', label: 'Perspective Pop', type: 'text', is3D: true, css: `display: inline-block; color: #fff; perspective: 400px;`, animation: 'perspectivePop 1.6s ease-in-out infinite', keyframes: `@keyframes perspectivePop { 0%, 100% { transform: perspective(400px) translateZ(0) scale(1); text-shadow: 0 2px 0 rgba(0,0,0,0.2); } 50% { transform: perspective(400px) translateZ(60px) scale(1.15); text-shadow: 0 10px 15px rgba(0,0,0,0.35); } }` },
  { id: 'card-flip-3d', label: 'Card Flip', type: 'text', is3D: true, css: `display: inline-block; color: #fff; perspective: 500px;`, animation: 'cardFlip3d 3s ease-in-out infinite', keyframes: `@keyframes cardFlip3d { 0%, 45% { transform: rotateY(0deg); } 50% { transform: rotateY(90deg); } 55%, 100% { transform: rotateY(0deg); } }` },
  { id: 'depth-wobble', label: 'Depth Wobble', type: 'text', is3D: true, css: `display: inline-block; color: #fff; perspective: 500px; text-shadow: 0 4px 0 rgba(0,0,0,0.25);`, animation: 'depthWobble 2.2s ease-in-out infinite', keyframes: `@keyframes depthWobble { 0%, 100% { transform: rotateX(0deg) rotateY(0deg); } 25% { transform: rotateX(10deg) rotateY(-10deg); } 75% { transform: rotateX(-10deg) rotateY(10deg); } }` },
  { id: 'isometric-shift', label: 'Isometric Shift', type: 'text', is3D: true, css: `display: inline-block; color: #fff; transform: rotateX(50deg) rotateZ(-30deg); text-shadow: 1px 1px 0 #999, 2px 2px 0 #888, 3px 3px 0 #777, 4px 4px 0 #666, 5px 5px 8px rgba(0,0,0,0.4);` },
  { id: 'periscope-3d', label: 'Periscope Rise', type: 'text', is3D: true, css: `display: inline-block; color: #fff; perspective: 500px; transform-origin: bottom center;`, animation: 'periscope3d 2.4s ease-in-out infinite', keyframes: `@keyframes periscope3d { 0%, 100% { transform: rotateX(60deg) scaleY(0.6); opacity: 0.6; } 50% { transform: rotateX(0deg) scaleY(1); opacity: 1; } }` },
  { id: 'accordion-fold-3d', label: 'Accordion Fold', type: 'text', is3D: true, css: `display: inline-block; color: #fff; perspective: 400px; transform-origin: left center;`, animation: 'accordionFold3d 2.8s ease-in-out infinite', keyframes: `@keyframes accordionFold3d { 0%, 100% { transform: rotateY(0deg); } 50% { transform: rotateY(-70deg); } }` },
  { id: 'globe-spin-3d', label: 'Globe Spin', type: 'text', is3D: true, css: `display: inline-block; color: #fff; perspective: 700px; text-shadow: 0 0 10px rgba(255,255,255,0.4);`, animation: 'globeSpin3d 5s linear infinite', keyframes: `@keyframes globeSpin3d { from { transform: rotateY(0deg) scale(1); } 50% { transform: rotateY(180deg) scale(0.85); } to { transform: rotateY(360deg) scale(1); } }` },
];

const BUTTON_EFFECTS = [
  // ─── Flat / modern button effects ───
  { id: 'btn-flat-blue', label: 'Flat Blue', type: 'button', css: `background: #3b82f6; color: #fff; padding: 12px 28px; border: none; border-radius: 8px; font-weight: 600; font-size: 14px; cursor: pointer; transition: background 0.2s ease;`, hover: `background: #2563eb;`, active: `background: #1d4ed8;` },
  { id: 'btn-outline', label: 'Outline', type: 'button', css: `background: transparent; color: #8b5cf6; padding: 12px 28px; border: 2px solid #8b5cf6; border-radius: 8px; font-weight: 600; font-size: 14px; cursor: pointer; transition: all 0.2s ease;`, hover: `background: #8b5cf6; color: #fff;`, active: `transform: scale(0.97);` },
  { id: 'btn-gradient', label: 'Gradient', type: 'button', css: `background: linear-gradient(135deg, #667eea, #764ba2); color: #fff; padding: 12px 28px; border: none; border-radius: 10px; font-weight: 600; font-size: 14px; cursor: pointer; box-shadow: 0 4px 15px rgba(118,75,162,0.4); transition: all 0.2s ease;`, hover: `box-shadow: 0 6px 20px rgba(118,75,162,0.6); transform: translateY(-2px);`, active: `transform: translateY(0);` },
  { id: 'btn-neon', label: 'Neon Outline', type: 'button', css: `background: #000; color: #0ff; padding: 12px 28px; border: 2px solid #0ff; border-radius: 6px; font-weight: 600; font-size: 14px; cursor: pointer; box-shadow: 0 0 10px #0ff, inset 0 0 10px rgba(0,255,255,0.2); transition: all 0.2s ease;`, hover: `box-shadow: 0 0 20px #0ff, 0 0 40px #0ff, inset 0 0 15px rgba(0,255,255,0.4);`, active: `box-shadow: 0 0 5px #0ff;` },
  { id: 'btn-glass', label: 'Glassmorphic', type: 'button', css: `background: rgba(255,255,255,0.1); color: #fff; padding: 12px 28px; border: 1px solid rgba(255,255,255,0.3); border-radius: 12px; font-weight: 600; font-size: 14px; cursor: pointer; backdrop-filter: blur(10px); transition: all 0.2s ease;`, hover: `background: rgba(255,255,255,0.2);`, active: `background: rgba(255,255,255,0.05);` },
  { id: 'btn-pill-shadow', label: 'Soft Pill Shadow', type: 'button', css: `background: #fff; color: #111; padding: 12px 32px; border: none; border-radius: 999px; font-weight: 600; font-size: 14px; cursor: pointer; box-shadow: 0 10px 25px rgba(0,0,0,0.15); transition: all 0.2s ease;`, hover: `box-shadow: 0 15px 35px rgba(0,0,0,0.25); transform: translateY(-3px);`, active: `transform: translateY(-1px); box-shadow: 0 5px 15px rgba(0,0,0,0.2);` },
  { id: 'btn-pulse-border', label: 'Pulsing Border', type: 'button', css: `background: #111; color: #fff; padding: 12px 28px; border: 2px solid transparent; border-radius: 8px; font-weight: 600; font-size: 14px; cursor: pointer;`, hover: `filter: brightness(1.1);`, active: `filter: brightness(0.9);`, animation: 'borderPulse 2s linear infinite', keyframes: `@keyframes borderPulse { 0% { box-shadow: 0 0 0 0 rgba(139,92,246,0.6); } 70% { box-shadow: 0 0 0 8px rgba(139,92,246,0); } 100% { box-shadow: 0 0 0 0 rgba(139,92,246,0); } }` },
  { id: 'btn-retro-pixel', label: 'Retro Pixel', type: 'button', css: `background: #ffcc00; color: #000; padding: 12px 24px; border: 4px solid #000; font-weight: 700; font-size: 14px; cursor: pointer; font-family: monospace; box-shadow: 4px 4px 0 #000; text-transform: uppercase; transition: all 0.1s ease;`, hover: `transform: translate(-2px, -2px); box-shadow: 6px 6px 0 #000;`, active: `transform: translate(2px, 2px); box-shadow: 1px 1px 0 #000;` },
  // ─── 3D button effects ───
  { id: 'btn-3d-classic-push', label: '3D Push Button', type: 'button', is3D: true, css: `background: #007bff; color: #fff; padding: 15px 30px; border: none; border-radius: 10px; font-weight: 700; font-size: 16px; cursor: pointer; box-shadow: 0 8px 0 #0056b3, 0 15px 20px rgba(0,0,0,0.3); transition: all 0.1s ease; text-transform: uppercase; letter-spacing: 1px;`, hover: `background: #1e87f0;`, active: `box-shadow: 0 2px 0 #0056b3, 0 5px 10px rgba(0,0,0,0.3); transform: translateY(6px);` },
  { id: 'btn-3d-bevel', label: '3D Skeuomorphic Bevel', type: 'button', is3D: true, css: `background: linear-gradient(180deg, #f5f5f5, #d4d4d4); color: #333; padding: 12px 28px; border: 1px solid #999; border-radius: 6px; font-weight: 600; font-size: 14px; cursor: pointer; box-shadow: inset 0 1px 0 #fff, inset 0 -1px 0 rgba(0,0,0,0.2), 0 1px 2px rgba(0,0,0,0.3);`, hover: `background: linear-gradient(180deg, #fff, #e0e0e0);`, active: `box-shadow: inset 0 2px 4px rgba(0,0,0,0.3); background: linear-gradient(180deg, #ccc, #e5e5e5);` },
  { id: 'btn-3d-glossy', label: '3D Glossy', type: 'button', is3D: true, css: `background: linear-gradient(180deg, #ff6b6b 0%, #ee5253 50%, #c0392b 100%); color: #fff; padding: 14px 32px; border: none; border-radius: 12px; font-weight: 700; font-size: 15px; cursor: pointer; box-shadow: 0 6px 0 #922b21, 0 10px 15px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.4); transition: all 0.1s ease;`, hover: `filter: brightness(1.05);`, active: `box-shadow: 0 2px 0 #922b21, 0 4px 8px rgba(0,0,0,0.3); transform: translateY(4px);` },
  { id: 'btn-3d-chunky', label: '3D Chunky Block', type: 'button', is3D: true, css: `background: #2ecc71; color: #fff; padding: 16px 36px; border: none; border-radius: 4px; font-weight: 800; font-size: 16px; cursor: pointer; box-shadow: 0 10px 0 #219150; transition: all 0.08s ease;`, hover: `background: #3ee684;`, active: `box-shadow: 0 2px 0 #219150; transform: translateY(8px);` },
  { id: 'btn-3d-layered', label: '3D Layered Depth', type: 'button', is3D: true, css: `background: #8e44ad; color: #fff; padding: 14px 30px; border: none; border-radius: 8px; font-weight: 700; font-size: 14px; cursor: pointer; box-shadow: 0 1px 0 #7d3c98, 0 2px 0 #6c3483, 0 3px 0 #5b2c6f, 0 4px 0 #4a235a, 0 8px 15px rgba(0,0,0,0.4); transition: all 0.1s ease;`, hover: `filter: brightness(1.1);`, active: `box-shadow: 0 1px 0 #7d3c98, 0 2px 5px rgba(0,0,0,0.4); transform: translateY(4px);` },
  { id: 'btn-3d-flip-hover', label: '3D Flip on Hover', type: 'button', is3D: true, css: `background: #1e293b; color: #fff; padding: 14px 30px; border: none; border-radius: 8px; font-weight: 600; font-size: 14px; cursor: pointer; transform-style: preserve-3d; transition: transform 0.4s ease; box-shadow: 0 5px 15px rgba(0,0,0,0.3);`, hover: `transform: rotateX(15deg) rotateY(10deg) scale(1.05);`, active: `transform: rotateX(0deg) rotateY(0deg) scale(0.97);` },
  { id: 'btn-3d-cylinder', label: '3D Cylinder Pill', type: 'button', is3D: true, css: `background: linear-gradient(180deg, #4facfe 0%, #00f2fe 50%, #4facfe 100%); color: #fff; padding: 12px 34px; border: none; border-radius: 999px; font-weight: 700; font-size: 14px; cursor: pointer; box-shadow: 0 6px 0 #0284c7, 0 10px 20px rgba(0,0,0,0.3), inset 0 2px 2px rgba(255,255,255,0.5);`, hover: `filter: brightness(1.08);`, active: `box-shadow: 0 2px 0 #0284c7; transform: translateY(4px);` },
  { id: 'btn-3d-rotate-tilt', label: '3D Tilt Push', type: 'button', is3D: true, css: `background: #f39c12; color: #fff; padding: 14px 30px; border: none; border-radius: 6px; font-weight: 700; font-size: 14px; cursor: pointer; box-shadow: 0 8px 0 #b9770e, 0 12px 20px rgba(0,0,0,0.35); perspective: 200px; transition: transform 0.15s ease;`, hover: `transform: rotateX(-8deg);`, active: `transform: translateY(6px) rotateX(0deg); box-shadow: 0 2px 0 #b9770e;` },
  // ─── 30 more button effects — distinct mechanics, not just recolors ───
  { id: 'btn-shine-sweep', label: 'Shine Sweep', type: 'button', css: `position: relative; overflow: hidden; background: #1d4ed8; color: #fff; padding: 12px 30px; border: none; border-radius: 8px; font-weight: 600; font-size: 14px; cursor: pointer;`, hover: `background: #1e40af;`, extra: `&::before { content: ''; position: absolute; top: 0; left: -75%; width: 50%; height: 100%; background: linear-gradient(120deg, transparent, rgba(255,255,255,0.5), transparent); transform: skewX(-25deg); transition: left 0.6s ease; } &:hover::before { left: 125%; }` },
  { id: 'btn-ripple-click', label: 'Ripple Click', type: 'button', css: `position: relative; overflow: hidden; background: #059669; color: #fff; padding: 12px 30px; border: none; border-radius: 8px; font-weight: 600; font-size: 14px; cursor: pointer;`, active: `transform: scale(0.98);`, extra: `&::after { content: ''; position: absolute; top: 50%; left: 50%; width: 0; height: 0; border-radius: 50%; background: rgba(255,255,255,0.5); transform: translate(-50%,-50%); transition: width 0.5s ease, height 0.5s ease; } &:active::after { width: 300px; height: 300px; }` },
  { id: 'btn-underline-sweep', label: 'Underline Sweep', type: 'button', css: `position: relative; background: transparent; color: #111; padding: 12px 4px; border: none; font-weight: 600; font-size: 14px; cursor: pointer;`, extra: `&::after { content: ''; position: absolute; left: 0; bottom: 6px; width: 100%; height: 2px; background: #111; transform: scaleX(0); transform-origin: right; transition: transform 0.3s ease; } &:hover::after { transform: scaleX(1); transform-origin: left; }` },
  { id: 'btn-gradient-border-spin', label: 'Spinning Gradient Border', type: 'button', css: `position: relative; background: #0f172a; color: #fff; padding: 12px 30px; border: none; border-radius: 10px; font-weight: 600; font-size: 14px; cursor: pointer; z-index: 0;`, extra: `&::before { content: ''; position: absolute; inset: -3px; border-radius: 12px; background: conic-gradient(from 0deg, #f472b6, #60a5fa, #34d399, #f472b6); z-index: -1; animation: spinBorder-KEYFRAME 3s linear infinite; } @keyframes spinBorder-KEYFRAME { to { transform: rotate(360deg); } }` },
  { id: 'btn-sliding-panel', label: 'Sliding Panel Reveal', type: 'button', css: `position: relative; overflow: hidden; background: #fff; color: #111; padding: 12px 30px; border: 2px solid #111; border-radius: 4px; font-weight: 600; font-size: 14px; cursor: pointer; z-index: 0; transition: color 0.1s ease 0.15s;`, hover: `color: #fff;`, extra: `&::before { content: ''; position: absolute; top: 0; left: -100%; width: 100%; height: 100%; background: #111; transition: left 0.35s ease; z-index: -1; } &:hover::before { left: 0; }` },
  { id: 'btn-speech-bubble', label: 'Speech Bubble', type: 'button', css: `position: relative; background: #fbbf24; color: #78350f; padding: 12px 26px; border: none; border-radius: 16px; font-weight: 700; font-size: 14px; cursor: pointer;`, hover: `background: #f59e0b;`, extra: `&::after { content: ''; position: absolute; bottom: -8px; left: 24px; border-width: 8px 8px 0 0; border-style: solid; border-color: #fbbf24 transparent transparent transparent; }` },
  { id: 'btn-terminal-cursor', label: 'Terminal Cursor', type: 'button', css: `background: #000; color: #22c55e; padding: 12px 24px; border: 1px solid #22c55e; border-radius: 2px; font-family: monospace; font-size: 14px; cursor: pointer;`, extra: `&::after { content: '_'; margin-left: 4px; animation: cursorBlink-KEYFRAME 1s step-end infinite; } @keyframes cursorBlink-KEYFRAME { 50% { opacity: 0; } }` },
  { id: 'btn-confetti-hover', label: 'Confetti Burst', type: 'button', css: `position: relative; background: #ec4899; color: #fff; padding: 12px 28px; border: none; border-radius: 10px; font-weight: 700; font-size: 14px; cursor: pointer;`, extra: `&::before { content: ''; position: absolute; top: -6px; left: 50%; width: 6px; height: 6px; background: #fbbf24; box-shadow: 14px -4px 0 #34d399, -14px -4px 0 #60a5fa, 24px 6px 0 #f87171, -24px 6px 0 #a78bfa; opacity: 0; transform: scale(0.3); transition: opacity 0.2s ease, transform 0.4s ease; } &:hover::before { opacity: 1; transform: scale(1) translateY(-6px); }` },
  { id: 'btn-neumorphic', label: 'Neumorphic Soft', type: 'button', css: `background: #e0e5ec; color: #4b5563; padding: 12px 30px; border: none; border-radius: 12px; font-weight: 600; font-size: 14px; cursor: pointer; box-shadow: 6px 6px 12px #b8bcc4, -6px -6px 12px #ffffff; transition: box-shadow 0.15s ease;`, active: `box-shadow: inset 4px 4px 8px #b8bcc4, inset -4px -4px 8px #ffffff;` },
  { id: 'btn-comic-burst', label: 'Comic Burst', type: 'button', css: `background: #fde047; color: #000; padding: 14px 30px; border: 3px solid #000; font-weight: 800; font-size: 14px; cursor: pointer; clip-path: polygon(2% 10%, 15% 0%, 30% 8%, 45% 0%, 60% 8%, 75% 0%, 90% 8%, 100% 20%, 94% 40%, 100% 60%, 92% 80%, 100% 92%, 85% 100%, 70% 92%, 55% 100%, 40% 92%, 25% 100%, 10% 90%, 0% 70%, 8% 50%, 0% 30%);`, hover: `transform: rotate(-2deg) scale(1.05);` },
  { id: 'btn-torn-paper', label: 'Torn Paper Edge', type: 'button', css: `background: #f5f0e6; color: #3f3f3f; padding: 14px 30px; border: none; font-size: 14px; font-weight: 600; cursor: pointer; box-shadow: 0 3px 6px rgba(0,0,0,0.15); clip-path: polygon(0% 5%, 5% 0%, 15% 4%, 25% 0%, 35% 5%, 45% 1%, 55% 6%, 65% 0%, 75% 4%, 85% 0%, 95% 5%, 100% 0%, 100% 95%, 95% 100%, 85% 96%, 75% 100%, 65% 95%, 55% 100%, 45% 96%, 35% 100%, 25% 95%, 15% 100%, 5% 96%, 0% 100%);` },
  { id: 'btn-melt-drip', label: 'Melting Drip', type: 'button', css: `position: relative; background: #7c3aed; color: #fff; padding: 12px 28px; border: none; border-radius: 8px 8px 0 0; font-weight: 600; font-size: 14px; cursor: pointer; overflow: visible;`, extra: `&::after { content: ''; position: absolute; bottom: -10px; left: 20%; width: 10px; height: 10px; background: #7c3aed; border-radius: 0 0 50% 50%; transition: height 0.3s ease; } &:hover::after { height: 22px; }` },
  { id: 'btn-frost-crack', label: 'Frost Crack', type: 'button', css: `background: linear-gradient(135deg, #bae6fd, #7dd3fc); color: #0c4a6e; padding: 12px 28px; border: 1px solid #7dd3fc; border-radius: 8px; font-weight: 600; font-size: 14px; cursor: pointer; transition: filter 0.2s ease;`, hover: `filter: brightness(1.1) contrast(1.1);`, active: `filter: brightness(0.95);` },
  { id: 'btn-elastic-squish', label: 'Elastic Squish', type: 'button', css: `background: #f97316; color: #fff; padding: 12px 30px; border: none; border-radius: 10px; font-weight: 700; font-size: 14px; cursor: pointer; transition: transform 0.25s cubic-bezier(.68,-0.55,.27,1.55);`, hover: `transform: scale(1.08, 0.92);`, active: `transform: scale(0.9, 1.1);` },
  { id: 'btn-magnetic-tilt', label: 'Magnetic Tilt', type: 'button', is3D: true, css: `background: #111827; color: #fff; padding: 12px 30px; border: none; border-radius: 8px; font-weight: 600; font-size: 14px; cursor: pointer; transition: transform 0.2s ease, box-shadow 0.2s ease;`, hover: `transform: perspective(300px) rotateX(6deg) rotateY(-6deg); box-shadow: -6px 8px 20px rgba(0,0,0,0.35);`, active: `transform: perspective(300px) rotateX(0) rotateY(0) scale(0.97);` },
  { id: 'btn-double-border', label: 'Double Border Offset', type: 'button', css: `position: relative; background: #fff; color: #111; padding: 12px 30px; border: 2px solid #111; font-weight: 600; font-size: 14px; cursor: pointer; box-shadow: 6px 6px 0 #111; transition: all 0.15s ease;`, hover: `box-shadow: 3px 3px 0 #111; transform: translate(3px, 3px);`, active: `box-shadow: 0 0 0 #111; transform: translate(6px, 6px);` },
  { id: 'btn-color-split', label: 'Color Split Reveal', type: 'button', css: `background: linear-gradient(90deg, #ef4444 50%, #3b82f6 50%); background-size: 200% 100%; background-position: 0% 0%; color: #fff; padding: 12px 30px; border: none; border-radius: 8px; font-weight: 700; font-size: 14px; cursor: pointer; transition: background-position 0.4s ease;`, hover: `background-position: 100% 0%;` },
  { id: 'btn-scanline-crt', label: 'CRT Scanline', type: 'button', css: `background-color: #000; background-image: repeating-linear-gradient(0deg, rgba(34,255,136,0.06) 0px, rgba(34,255,136,0.06) 1px, transparent 1px, transparent 2px); color: #22ff88; padding: 12px 30px; border: 1px solid #22ff88; font-family: monospace; font-size: 14px; cursor: pointer; text-shadow: 0 0 6px #22ff88;`, hover: `background-color: #001a0d;` },
  { id: 'btn-wax-seal', label: 'Wax Seal', type: 'button', is3D: true, css: `background: radial-gradient(circle at 30% 30%, #b91c1c, #7f1d1d); color: #fef2f2; padding: 14px; width: 70px; height: 70px; border-radius: 50%; border: none; font-weight: 700; font-size: 12px; cursor: pointer; box-shadow: 0 4px 8px rgba(0,0,0,0.4), inset 0 2px 4px rgba(255,255,255,0.2);`, hover: `transform: scale(1.05);`, active: `transform: scale(0.95);` },
  { id: 'btn-typewriter-key', label: 'Typewriter Key', type: 'button', is3D: true, css: `background: #f3f4f6; color: #1f2937; padding: 14px 26px; border-radius: 50%; border: 1px solid #9ca3af; font-family: 'Courier New', monospace; font-weight: 700; font-size: 15px; cursor: pointer; box-shadow: 0 4px 0 #9ca3af; transition: all 0.08s ease;`, active: `box-shadow: 0 1px 0 #9ca3af; transform: translateY(3px);` },
  { id: 'btn-book-page-turn', label: 'Book Page Turn', type: 'button', is3D: true, css: `background: #fefce8; color: #78350f; padding: 12px 30px; border: 1px solid #d4a574; border-radius: 0 8px 8px 0; font-weight: 600; font-size: 14px; cursor: pointer; transform-origin: left center; transition: transform 0.4s ease; box-shadow: 2px 2px 6px rgba(0,0,0,0.15);`, hover: `transform: perspective(600px) rotateY(-25deg);` },
  { id: 'btn-stitched-patch', label: 'Stitched Patch', type: 'button', css: `background: #b45309; color: #fef3c7; padding: 12px 28px; border: 2px dashed #fde68a; border-radius: 6px; font-weight: 600; font-size: 14px; cursor: pointer;`, hover: `background: #92400e;` },
  { id: 'btn-loading-bar', label: 'Loading Bar Idle', type: 'button', css: `position: relative; overflow: hidden; background: #1e293b; color: #fff; padding: 12px 30px; border: none; border-radius: 6px; font-weight: 600; font-size: 14px; cursor: pointer;`, extra: `&::before { content: ''; position: absolute; bottom: 0; left: -40%; width: 40%; height: 3px; background: #38bdf8; animation: loadBar-KEYFRAME 1.5s ease-in-out infinite; } @keyframes loadBar-KEYFRAME { 0% { left: -40%; } 100% { left: 100%; } }` },
  { id: 'btn-hue-rotate', label: 'Hue Rotate Idle', type: 'button', css: `background: #e11d48; color: #fff; padding: 12px 30px; border: none; border-radius: 8px; font-weight: 700; font-size: 14px; cursor: pointer;`, animation: 'hueSpin 4s linear infinite', keyframes: `@keyframes hueSpin { to { filter: hue-rotate(360deg); } }` },
  { id: 'btn-text-reveal-mask', label: 'Text Reveal Mask', type: 'button', css: `position: relative; overflow: hidden; background: transparent; color: transparent; padding: 12px 30px; border: 2px solid #111; border-radius: 8px; font-weight: 700; font-size: 14px; cursor: pointer; -webkit-text-stroke: 1px #111;`, extra: `&::before { content: attr(data-text); position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; color: #111; -webkit-text-stroke: 0; clip-path: inset(0 100% 0 0); transition: clip-path 0.3s ease; } &:hover::before { clip-path: inset(0 0 0 0); }` },
  { id: 'btn-brick-wall', label: 'Brick Wall', type: 'button', css: `background-color: #b91c1c; background-image: linear-gradient(335deg, rgba(0,0,0,0.2) 23px, transparent 23px), linear-gradient(155deg, rgba(0,0,0,0.2) 23px, transparent 23px); background-size: 58px 58px; color: #fff; padding: 12px 30px; border: none; font-weight: 700; font-size: 14px; cursor: pointer;`, hover: `filter: brightness(1.1);` },
  { id: 'btn-liquid-morph', label: 'Liquid Morph', type: 'button', css: `background: #06b6d4; color: #fff; padding: 12px 30px; border: none; border-radius: 50px; font-weight: 600; font-size: 14px; cursor: pointer; transition: border-radius 0.4s ease, transform 0.4s ease;`, hover: `border-radius: 8px 30px 8px 30px; transform: rotate(1deg);`, active: `border-radius: 30px 8px 30px 8px;` },
  { id: 'btn-inverted-corners', label: 'Inverted Corners', type: 'button', css: `background: #fff; color: #0f172a; padding: 12px 30px; border: none; font-weight: 700; font-size: 14px; cursor: pointer; clip-path: polygon(12px 0, 100% 0, 100% calc(100% - 12px), calc(100% - 12px) 100%, 0 100%, 0 12px); box-shadow: 0 2px 8px rgba(0,0,0,0.15); transition: clip-path 0.2s ease;`, hover: `clip-path: polygon(0 0, 100% 0, 100% 100%, 0 100%, 0 0, 0 0);` },
  { id: 'btn-marquee-slide', label: 'Marquee Slide', type: 'button', css: `position: relative; overflow: hidden; background: #0ea5e9; color: #fff; padding: 12px 30px; border: none; border-radius: 8px; font-weight: 600; font-size: 14px; cursor: pointer;`, extra: `&::before { content: attr(data-text); position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; background: #0369a1; transform: translateY(100%); transition: transform 0.25s ease; } &:hover::before { transform: translateY(0); }` },
  { id: 'btn-wireframe-3d', label: 'Wireframe 3D', type: 'button', is3D: true, css: `background: transparent; color: #34d399; padding: 12px 30px; border: 1px solid #34d399; border-radius: 4px; font-weight: 600; font-size: 14px; cursor: pointer; transform-style: preserve-3d; transition: transform 0.3s ease; box-shadow: 4px 4px 0 rgba(52,211,153,0.3);`, hover: `transform: translate(-2px,-2px) rotateX(10deg); box-shadow: 6px 6px 0 rgba(52,211,153,0.5);`, active: `transform: translate(2px,2px); box-shadow: 1px 1px 0 rgba(52,211,153,0.3);` },
  // ─── NEW: 10 more 3D button effects ───
  { id: 'btn-3d-orbit-hover', label: '3D Orbit Hover', type: 'button', is3D: true, css: `background: #4338ca; color: #fff; padding: 12px 30px; border: none; border-radius: 10px; font-weight: 600; font-size: 14px; cursor: pointer; transform-style: preserve-3d; transition: transform 0.35s ease, box-shadow 0.35s ease; box-shadow: 0 5px 15px rgba(0,0,0,0.25);`, hover: `transform: perspective(500px) rotateY(20deg) translateZ(10px); box-shadow: -10px 10px 25px rgba(0,0,0,0.35);`, active: `transform: perspective(500px) rotateY(0deg) scale(0.96);` },
  { id: 'btn-3d-book-cover', label: '3D Book Cover', type: 'button', is3D: true, css: `background: linear-gradient(135deg, #7c2d12, #a3401b); color: #fef3c7; padding: 16px 34px; border: none; border-radius: 4px 10px 10px 4px; font-weight: 700; font-size: 14px; cursor: pointer; box-shadow: inset 4px 0 0 rgba(0,0,0,0.3), 4px 6px 12px rgba(0,0,0,0.4); transform-style: preserve-3d; transition: transform 0.3s ease;`, hover: `transform: perspective(600px) rotateY(-12deg);` },
  { id: 'btn-3d-floating-idle', label: '3D Floating Idle', type: 'button', is3D: true, css: `background: #0891b2; color: #fff; padding: 12px 30px; border: none; border-radius: 10px; font-weight: 600; font-size: 14px; cursor: pointer;`, animation: 'btnFloat3d 3s ease-in-out infinite', keyframes: `@keyframes btnFloat3d { 0%, 100% { transform: perspective(400px) rotateX(0deg) translateY(0); box-shadow: 0 6px 12px rgba(0,0,0,0.25); } 50% { transform: perspective(400px) rotateX(6deg) translateY(-6px); box-shadow: 0 16px 24px rgba(0,0,0,0.3); } }` },
  { id: 'btn-3d-pop-out', label: '3D Pop Out', type: 'button', is3D: true, css: `background: #db2777; color: #fff; padding: 12px 30px; border: none; border-radius: 8px; font-weight: 700; font-size: 14px; cursor: pointer; transform: scale(1) translateZ(0); box-shadow: 0 4px 10px rgba(0,0,0,0.3); transition: transform 0.2s ease, box-shadow 0.2s ease;`, hover: `transform: scale(1.1) translateZ(20px); box-shadow: 0 14px 30px rgba(0,0,0,0.4);`, active: `transform: scale(0.95); box-shadow: 0 2px 6px rgba(0,0,0,0.3);` },
  { id: 'btn-3d-hinge', label: '3D Hinge Drop', type: 'button', is3D: true, css: `background: #57534e; color: #fff; padding: 12px 30px; border: none; border-radius: 6px; font-weight: 600; font-size: 14px; cursor: pointer; transform-origin: top center; transition: transform 0.3s ease;`, hover: `transform: perspective(400px) rotateX(-35deg);` },
];

const BUILTIN_EFFECTS = [...TEXT_EFFECTS, ...BUTTON_EFFECTS];

// ─── Custom Text Effect Maker: animation presets & CSS builder ───
const ANIMATION_PRESETS = {
  none: null,
  pulse: { name: 'customPulse', timing: 'ease-in-out', keyframes: `@keyframes customPulse { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.12); } }` },
  shake: { name: 'customShake', timing: 'linear', keyframes: `@keyframes customShake { 0% { transform: translate(0); } 25% { transform: translate(-3px, 2px); } 50% { transform: translate(3px, -2px); } 75% { transform: translate(-3px, -2px); } 100% { transform: translate(3px, 2px); } }` },
  bounce: { name: 'customBounce', timing: 'ease', keyframes: `@keyframes customBounce { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-14px); } }` },
  spin: { name: 'customSpin', timing: 'linear', keyframes: `@keyframes customSpin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }` },
  wave: { name: 'customWave', timing: 'ease-in-out', keyframes: `@keyframes customWave { 0%, 100% { transform: translateY(0) rotate(0deg); } 50% { transform: translateY(-8px) rotate(3deg); } }` },
  flicker: { name: 'customFlicker', timing: 'linear', keyframes: `@keyframes customFlicker { 0%, 19%, 21%, 23%, 25%, 54%, 56%, 100% { opacity: 1; } 20%, 24%, 55% { opacity: 0.3; } }` },
  slideIn: { name: 'customSlideIn', timing: 'ease', keyframes: `@keyframes customSlideIn { 0%, 100% { transform: translateX(0); opacity: 1; } 50% { transform: translateX(-16px); opacity: 0.4; } }` },
  tilt3d: { name: 'customTilt3d', timing: 'ease-in-out', is3D: true, keyframes: `@keyframes customTilt3d { 0%, 100% { transform: perspective(300px) rotateY(0deg); } 50% { transform: perspective(300px) rotateY(20deg); } }` },
  // ─── NEW 3D animation presets ───
  flip3d: { name: 'customFlip3d', timing: 'ease-in-out', is3D: true, keyframes: `@keyframes customFlip3d { 0% { transform: perspective(400px) rotateY(0deg); } 50% { transform: perspective(400px) rotateY(180deg); } 100% { transform: perspective(400px) rotateY(360deg); } }` },
  cubeRotate3d: { name: 'customCubeRotate3d', timing: 'linear', is3D: true, keyframes: `@keyframes customCubeRotate3d { 0% { transform: perspective(500px) rotateX(0deg) rotateY(0deg); } 50% { transform: perspective(500px) rotateX(180deg) rotateY(90deg); } 100% { transform: perspective(500px) rotateX(360deg) rotateY(180deg); } }` },
  orbit3d: { name: 'customOrbit3d', timing: 'ease-in-out', is3D: true, keyframes: `@keyframes customOrbit3d { 0%, 100% { transform: perspective(500px) rotateY(-25deg) translateZ(0px); } 50% { transform: perspective(500px) rotateY(25deg) translateZ(40px); } }` },
  tumble3d: { name: 'customTumble3d', timing: 'ease-in-out', is3D: true, keyframes: `@keyframes customTumble3d { 0%, 100% { transform: perspective(500px) rotateX(0deg) rotateY(0deg) rotateZ(0deg); } 33% { transform: perspective(500px) rotateX(20deg) rotateY(15deg) rotateZ(-5deg); } 66% { transform: perspective(500px) rotateX(-15deg) rotateY(-20deg) rotateZ(5deg); } }` },
  swing3d: { name: 'customSwing3d', timing: 'ease-in-out', is3D: true, keyframes: `@keyframes customSwing3d { 0%, 100% { transform: perspective(400px) rotateZ(0deg) rotateX(0deg); } 25% { transform: perspective(400px) rotateZ(8deg) rotateX(10deg); } 75% { transform: perspective(400px) rotateZ(-8deg) rotateX(-10deg); } }` },
  perspectivePop3d: { name: 'customPerspectivePop3d', timing: 'ease-in-out', is3D: true, keyframes: `@keyframes customPerspectivePop3d { 0%, 100% { transform: perspective(400px) translateZ(0) scale(1); } 50% { transform: perspective(400px) translateZ(60px) scale(1.15); } }` },
};

function buildCustomEffectCss(draft) {
  const decl = { display: 'inline-block' };

  // ── Color / fill ──
  if (draft.colorMode === 'gradient') {
    const stops = draft.gradientStop3
      ? `${draft.gradientColor1}, ${draft.gradientColor2}, ${draft.gradientColor3}`
      : `${draft.gradientColor1}, ${draft.gradientColor2}`;
    if (draft.gradientType === 'radial') {
      decl['background'] = `radial-gradient(circle, ${stops})`;
    } else if (draft.gradientType === 'conic') {
      decl['background'] = `conic-gradient(from ${draft.gradientAngle}deg, ${stops}, ${draft.gradientColor1})`;
    } else {
      decl['background'] = `linear-gradient(${draft.gradientAngle}deg, ${stops})`;
    }
    decl['-webkit-background-clip'] = 'text';
    decl['-webkit-text-fill-color'] = 'transparent';
  } else {
    decl['color'] = draft.solidColor;
  }

  // ── Shadow layers: glow + depth ──
  const shadowLayers: string[] = [];
  if (draft.glowEnabled) {
    const i = Math.max(2, draft.glowIntensity);
    shadowLayers.push(`0 0 ${Math.round(i * 0.4)}px ${draft.glowColor}`, `0 0 ${i}px ${draft.glowColor}`, `0 0 ${i * 2}px ${draft.glowColor}`);
    if (draft.dualGlow) {
      shadowLayers.push(`0 0 ${i}px ${draft.glowColor2}`, `0 0 ${i * 2}px ${draft.glowColor2}`);
    }
  }
  if (draft.depthEnabled) {
    for (let n = 1; n <= draft.depthLayers; n++) {
      const color = draft.depthRainbow ? `hsl(${Math.round((360 / draft.depthLayers) * n)}, 80%, 55%)` : draft.depthColor;
      shadowLayers.push(`0 ${n}px 0 ${color}`);
    }
  }
  if (shadowLayers.length) decl['text-shadow'] = shadowLayers.join(', ');

  // ── Stroke / typography ──
  if (draft.strokeEnabled) decl['-webkit-text-stroke'] = `${draft.strokeWidth}px ${draft.strokeColor}`;
  if (draft.letterSpacing) decl['letter-spacing'] = `${draft.letterSpacing}px`;
  if (draft.wordSpacing) decl['word-spacing'] = `${draft.wordSpacing}px`;
  if (draft.fontWeight) decl['font-weight'] = draft.fontWeight;
  if (draft.fontStyle === 'italic') decl['font-style'] = 'italic';
  if (draft.textTransform !== 'none') decl['text-transform'] = draft.textTransform;
  if (draft.fontFamily && draft.fontFamily !== 'inherit') decl['font-family'] = draft.fontFamily;
  if (draft.textDecoration !== 'none') {
    decl['text-decoration-line'] = draft.textDecoration;
    decl['text-decoration-color'] = draft.decorationColor;
    decl['text-decoration-style'] = draft.decorationStyle;
    decl['text-decoration-thickness'] = '2px';
  }

  // ── Opacity / blend ──
  if (draft.opacity < 1) decl['opacity'] = draft.opacity;
  if (draft.mixBlendMode !== 'normal') decl['mix-blend-mode'] = draft.mixBlendMode;

  // ── Filters ──
  const filters: string[] = [];
  if (draft.filterBlur > 0) filters.push(`blur(${draft.filterBlur}px)`);
  if (draft.filterBrightness !== 100) filters.push(`brightness(${draft.filterBrightness}%)`);
  if (draft.filterSaturate !== 100) filters.push(`saturate(${draft.filterSaturate}%)`);
  if (draft.filterHueRotate > 0) filters.push(`hue-rotate(${draft.filterHueRotate}deg)`);
  if (filters.length) decl['filter'] = filters.join(' ');

  // ── Static 3D transform ──
  const transformParts: string[] = [];
  if (draft.static3D) {
    transformParts.push(`perspective(${draft.perspective}px)`);
    if (draft.rotateX) transformParts.push(`rotateX(${draft.rotateX}deg)`);
    if (draft.rotateY) transformParts.push(`rotateY(${draft.rotateY}deg)`);
    if (draft.rotateZ) transformParts.push(`rotateZ(${draft.rotateZ}deg)`);
    if (draft.skewX) transformParts.push(`skewX(${draft.skewX}deg)`);
    if (draft.skewY) transformParts.push(`skewY(${draft.skewY}deg)`);
  }
  if (transformParts.length) decl['transform'] = transformParts.join(' ');

  const css = Object.entries(decl).map(([k, v]) => `${k}: ${v};`).join(' ');
  const preset = ANIMATION_PRESETS[draft.animationType];

  return {
    css,
    animation: preset
      ? `${preset.name} ${draft.animationSpeed}s ${draft.animationTiming || preset.timing} ${draft.animationDelay || 0}s ${draft.animationIteration || 'infinite'} ${draft.animationDirection || 'normal'}`
      : undefined,
    keyframes: preset ? preset.keyframes : undefined,
  };
}

const DEFAULT_DRAFT = {
  colorMode: 'gradient',
  solidColor: '#ffffff',
  gradientType: 'linear',
  gradientColor1: '#667eea',
  gradientColor2: '#f472b6',
  gradientColor3: '#38bdf8',
  gradientStop3: false,
  gradientAngle: 135,
  glowEnabled: false,
  glowColor: '#00f2ff',
  glowColor2: '#ff00de',
  dualGlow: false,
  glowIntensity: 16,
  strokeEnabled: false,
  strokeColor: '#ffffff',
  strokeWidth: 1,
  depthEnabled: false,
  depthColor: '#000000',
  depthLayers: 4,
  depthRainbow: false,
  letterSpacing: 0,
  wordSpacing: 0,
  fontWeight: '700',
  fontStyle: 'normal',
  textTransform: 'none',
  fontFamily: 'inherit',
  textDecoration: 'none',
  decorationColor: '#ffffff',
  decorationStyle: 'solid',
  opacity: 1,
  mixBlendMode: 'normal',
  filterBlur: 0,
  filterBrightness: 100,
  filterSaturate: 100,
  filterHueRotate: 0,
  static3D: false,
  perspective: 400,
  rotateX: 0,
  rotateY: 0,
  rotateZ: 0,
  skewX: 0,
  skewY: 0,
  animationType: 'none',
  animationSpeed: 2,
  animationTiming: 'ease-in-out',
  animationDelay: 0,
  animationIteration: 'infinite',
  animationDirection: 'normal',
};

const FONT_FAMILY_OPTIONS = [
  { value: 'inherit', label: 'Default' },
  { value: 'monospace', label: 'Monospace' },
  { value: "'Courier New', monospace", label: 'Courier New' },
  { value: 'Georgia, serif', label: 'Georgia' },
  { value: "'Times New Roman', serif", label: 'Times New Roman' },
  { value: 'system-ui, sans-serif', label: 'System UI' },
  { value: "'Comic Sans MS', cursive", label: 'Comic Sans' },
  { value: "'Brush Script MT', cursive", label: 'Brush Script' },
];

const BLEND_MODE_OPTIONS = ['normal', 'multiply', 'screen', 'overlay', 'difference', 'exclusion', 'color-dodge', 'hue'];

function randomDraft() {
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];
  const randHex = () => '#' + Math.floor(Math.random() * 0xffffff).toString(16).padStart(6, '0');
  const colorMode = pick(['solid', 'gradient']);
  const static3D = Math.random() > 0.6;
  return {
    ...DEFAULT_DRAFT,
    colorMode,
    solidColor: randHex(),
    gradientType: pick(['linear', 'radial', 'conic']),
    gradientColor1: randHex(),
    gradientColor2: randHex(),
    gradientColor3: randHex(),
    gradientStop3: Math.random() > 0.6,
    gradientAngle: Math.floor(Math.random() * 360),
    glowEnabled: Math.random() > 0.5,
    glowColor: randHex(),
    glowColor2: randHex(),
    dualGlow: Math.random() > 0.7,
    glowIntensity: 8 + Math.floor(Math.random() * 24),
    strokeEnabled: Math.random() > 0.6,
    strokeColor: randHex(),
    strokeWidth: 1 + Math.floor(Math.random() * 2),
    depthEnabled: Math.random() > 0.6,
    depthColor: randHex(),
    depthLayers: 3 + Math.floor(Math.random() * 5),
    depthRainbow: Math.random() > 0.75,
    letterSpacing: Math.floor(Math.random() * 6),
    wordSpacing: Math.floor(Math.random() * 8),
    fontWeight: pick(['400', '600', '700', '800', '900']),
    fontStyle: pick(['normal', 'italic']),
    textTransform: pick(['none', 'uppercase', 'capitalize']),
    fontFamily: pick(FONT_FAMILY_OPTIONS.map(f => f.value)),
    textDecoration: pick(['none', 'none', 'underline']),
    decorationColor: randHex(),
    decorationStyle: pick(['solid', 'wavy', 'dotted']),
    opacity: Math.random() > 0.8 ? Math.round((0.5 + Math.random() * 0.5) * 100) / 100 : 1,
    mixBlendMode: 'normal',
    filterBlur: Math.random() > 0.85 ? Math.round(Math.random() * 3) : 0,
    filterBrightness: 100,
    filterSaturate: 100,
    filterHueRotate: Math.random() > 0.8 ? Math.floor(Math.random() * 360) : 0,
    static3D,
    perspective: 400,
    rotateX: static3D ? Math.floor(Math.random() * 40 - 20) : 0,
    rotateY: static3D ? Math.floor(Math.random() * 40 - 20) : 0,
    rotateZ: static3D && Math.random() > 0.6 ? Math.floor(Math.random() * 20 - 10) : 0,
    skewX: 0,
    skewY: 0,
    animationType: pick(Object.keys(ANIMATION_PRESETS)),
    animationSpeed: 1 + Math.round(Math.random() * 3),
    animationTiming: pick(['ease', 'ease-in-out', 'linear', 'ease-out']),
    animationDelay: 0,
    animationIteration: 'infinite',
    animationDirection: pick(['normal', 'alternate', 'reverse']),
  };
}

function parseDeclarations(css: string): Record<string, string> {
  const style: Record<string, string> = {};
  css.split(';').filter(Boolean).forEach(rule => {
    const [prop, ...valParts] = rule.split(':');
    if (!prop || !valParts.length) return;
    const key = prop.trim();
    const val = valParts.join(':').trim();
    // React requires vendor-prefixed style keys to KEEP the capital letter
    // (e.g. "WebkitBackgroundClip", not "webkitBackgroundClip") — otherwise
    // React can't turn it back into valid CSS and silently drops it, which
    // is what was breaking every gradient/clipped text effect.
    const camel = key.replace(/-([a-zA-Z])/g, (_, c) => c.toUpperCase());
    style[camel] = val;
  });
  return style;
}

function buildLiveTextStyle(effect) {
  const style = parseDeclarations(effect.css);
  if (effect.animation) style.animation = effect.animation;
  return style;
}

function EffectCard({ effect, text, onDelete }) {
  const [copied, setCopied] = useState(false);
  const [showCode, setShowCode] = useState(false);
  const isButton = effect.type === 'button';

  const [editCss, setEditCss] = useState(effect.css);
  const [editHover, setEditHover] = useState(effect.hover || '');
  const [editActive, setEditActive] = useState(effect.active || '');
  const [editAnimation, setEditAnimation] = useState(effect.animation || '');
  const [editKeyframes, setEditKeyframes] = useState(effect.keyframes || '');
  const [editExtra, setEditExtra] = useState(effect.extra || '');

  const isModified =
    editCss !== effect.css ||
    editHover !== (effect.hover || '') ||
    editActive !== (effect.active || '') ||
    editAnimation !== (effect.animation || '') ||
    editKeyframes !== (effect.keyframes || '') ||
    editExtra !== (effect.extra || '');

  const liveEffect = useMemo(
    () => ({
      ...effect,
      css: editCss,
      hover: editHover || undefined,
      active: editActive || undefined,
      animation: editAnimation || undefined,
      keyframes: editKeyframes || undefined,
      extra: editExtra || undefined,
    }),
    [effect, editCss, editHover, editActive, editAnimation, editKeyframes, editExtra]
  );

  const fullCSS = isButton
    ? [
        `.${effect.id} {\n  ${editCss.split(';').filter(Boolean).map(r => r.trim()).join(';\n  ')}${editAnimation ? `;\n  animation: ${editAnimation};` : ''}\n}`,
        editHover ? `.${effect.id}:hover {\n  ${editHover.split(';').filter(Boolean).map(r => r.trim()).join(';\n  ')};\n}` : '',
        editActive ? `.${effect.id}:active {\n  ${editActive.split(';').filter(Boolean).map(r => r.trim()).join(';\n  ')};\n}` : '',
        editKeyframes || '',
        editExtra ? editExtra.replace(/&/g, `.${effect.id}`) : '',
      ].filter(Boolean).join('\n\n')
    : [editCss, editAnimation ? `animation: ${editAnimation};` : '', editKeyframes || ''].filter(Boolean).join('\n');

  const copy = async () => {
    await navigator.clipboard.writeText(fullCSS);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const resetCode = () => {
    setEditCss(effect.css);
    setEditHover(effect.hover || '');
    setEditActive(effect.active || '');
    setEditAnimation(effect.animation || '');
    setEditKeyframes(effect.keyframes || '');
    setEditExtra(effect.extra || '');
  };

  return (
    <div className={`rounded-xl border bg-card overflow-hidden transition ${showCode ? 'border-primary/40 col-span-1 sm:col-span-2' : 'border-border group hover:border-primary/30'}`}>
      <div className="relative bg-gray-900 p-6 flex items-center justify-center min-h-[100px] overflow-hidden">
        {isButton ? (
          <>
            <style>{`
              .${effect.id} { ${liveEffect.css}${liveEffect.animation ? `animation: ${liveEffect.animation};` : ''} }
              .${effect.id}:hover { ${liveEffect.hover || ''} }
              .${effect.id}:active { ${liveEffect.active || ''} }
              ${liveEffect.keyframes || ''}
              ${liveEffect.extra ? liveEffect.extra.replace(/&/g, `.${effect.id}`) : ''}
            `}</style>
            <button className={effect.id} data-text={text || 'Preview'}>{text || 'Preview'}</button>
          </>
        ) : (
          <>
            {liveEffect.keyframes && <style>{liveEffect.keyframes}</style>}
            <span key={`${liveEffect.css}__${liveEffect.animation || ''}`} className="text-2xl sm:text-3xl font-bold select-none" style={buildLiveTextStyle(liveEffect)}>
              {text || 'Preview'}
            </span>
          </>
        )}
      </div>

      <div className="p-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          {isButton ? <MousePointerClick className="w-3 h-3 text-muted-foreground" /> : <Type className="w-3 h-3 text-muted-foreground" />}
          <span className="text-xs font-medium">{effect.label}</span>
          {effect.is3D && <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-indigo-500/15 text-indigo-400 font-medium flex items-center gap-0.5"><Box className="w-2.5 h-2.5" />3D</span>}
          {effect.isCustom && <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-fuchsia-500/15 text-fuchsia-400 font-medium flex items-center gap-0.5"><Sparkles className="w-2.5 h-2.5" />Custom</span>}
          {isModified && <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-primary/15 text-primary font-medium">edited</span>}
        </div>
        <div className="flex items-center gap-1.5">
          {effect.isCustom && onDelete && (
            <button onClick={() => onDelete(effect.id)} className="text-[11px] text-muted-foreground hover:text-red-400 transition flex items-center gap-1" title="Delete this custom effect">
              <Trash2 className="w-3 h-3" />
            </button>
          )}
          <button onClick={() => setShowCode(!showCode)} className={`text-[11px] transition flex items-center gap-1 px-1.5 py-0.5 rounded ${showCode ? 'text-primary bg-primary/10' : 'text-muted-foreground hover:text-primary'}`}>
            <Code2 className="w-3 h-3" /> {showCode ? 'Close' : 'Edit'}
          </button>
          <button onClick={copy} className="text-[11px] text-muted-foreground hover:text-primary transition flex items-center gap-1">
            {copied ? <><Check className="w-3 h-3" /> Copied</> : <><Copy className="w-3 h-3" /> Copy</>}
          </button>
        </div>
      </div>

      {showCode && (
        <div className="border-t border-border bg-muted/30 p-3 space-y-2.5">
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">{isButton ? 'Base Styles' : 'CSS Styles'}</label>
              {isModified && (
                <button onClick={resetCode} className="text-[10px] text-muted-foreground hover:text-foreground flex items-center gap-1 transition">
                  <RotateCcw className="w-2.5 h-2.5" /> Reset
                </button>
              )}
            </div>
            <textarea
              value={editCss}
              onChange={e => setEditCss(e.target.value)}
              spellCheck={false}
              className="w-full rounded-md bg-background border border-border px-3 py-2 text-[11px] font-mono text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 transition resize-y min-h-[56px]"
              rows={Math.min(6, editCss.split(';').length + 1)}
            />
          </div>

          {isButton && (
            <>
              <div>
                <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-1 block">Hover State</label>
                <textarea
                  value={editHover}
                  onChange={e => setEditHover(e.target.value)}
                  spellCheck={false}
                  className="w-full rounded-md bg-background border border-border px-3 py-2 text-[11px] font-mono text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 transition resize-y min-h-[40px]"
                  rows={2}
                  placeholder="e.g. background: #2563eb;"
                />
              </div>
              <div>
                <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-1 block">Active / Pressed State</label>
                <textarea
                  value={editActive}
                  onChange={e => setEditActive(e.target.value)}
                  spellCheck={false}
                  className="w-full rounded-md bg-background border border-border px-3 py-2 text-[11px] font-mono text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 transition resize-y min-h-[40px]"
                  rows={2}
                  placeholder="e.g. transform: translateY(4px);"
                />
              </div>
              <div>
                <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-1 block">Extra Rules (::before / ::after — use "&" for this button's class)</label>
                <textarea
                  value={editExtra}
                  onChange={e => setEditExtra(e.target.value)}
                  spellCheck={false}
                  className="w-full rounded-md bg-background border border-border px-3 py-2 text-[11px] font-mono text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 transition resize-y min-h-[48px]"
                  rows={3}
                  placeholder="&::before { content: ''; ... } &:hover::before { ... }"
                />
              </div>
            </>
          )}

          <div>
            <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-1 block">Animation</label>
            <input
              value={editAnimation}
              onChange={e => setEditAnimation(e.target.value)}
              spellCheck={false}
              className="w-full rounded-md bg-background border border-border px-3 py-1.5 text-[11px] font-mono text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 transition"
              placeholder="e.g. myAnim 2s ease infinite"
            />
          </div>
          <div>
            <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-1 block">Keyframes</label>
            <textarea
              value={editKeyframes}
              onChange={e => setEditKeyframes(e.target.value)}
              spellCheck={false}
              className="w-full rounded-md bg-background border border-border px-3 py-2 text-[11px] font-mono text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 transition resize-y min-h-[48px]"
              rows={3}
              placeholder="@keyframes myAnim { from { ... } to { ... } }"
            />
          </div>
          <p className="text-[9px] text-muted-foreground">Edit any field above — the preview updates live. Click Copy to grab your modified code{isButton ? ' as a ready-to-use CSS class' : ''}.</p>
        </div>
      )}
    </div>
  );
}

function LabeledColorInput({ label, value, onChange }) {
  return (
    <div>
      <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-1 block">{label}</label>
      <div className="flex items-center gap-2 rounded-md bg-background border border-border px-2 py-1.5">
        <input type="color" value={value} onChange={e => onChange(e.target.value)} className="w-6 h-6 rounded cursor-pointer border-none bg-transparent" />
        <span className="text-[11px] font-mono text-muted-foreground">{value}</span>
      </div>
    </div>
  );
}

function LabeledSlider({ label, value, onChange, min, max, step = 1, unit = '' }) {
  return (
    <div>
      <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-1 block">{label} ({value}{unit})</label>
      <input type="range" min={min} max={max} step={step} value={value} onChange={e => onChange(Number(e.target.value))} className="w-full" />
    </div>
  );
}

function SectionHeading({ children }) {
  return <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider block">{children}</label>;
}

function CustomEffectMaker({ onSave }) {
  const [draft, setDraft] = useState(DEFAULT_DRAFT);
  const [name, setName] = useState('');
  const [savedFlash, setSavedFlash] = useState(false);

  const set = (key, val) => setDraft(d => ({ ...d, [key]: val }));

  const built = useMemo(() => buildCustomEffectCss(draft), [draft]);
  const previewStyle = useMemo(() => {
    const style = parseDeclarations(built.css);
    if (built.animation) style.animation = built.animation;
    return style;
  }, [built]);

  const save = () => {
    onSave({
      id: `custom-text-${Date.now()}`,
      label: name.trim() || 'My Custom Effect',
      type: 'text',
      isCustom: true,
      is3D: draft.static3D || !!ANIMATION_PRESETS[draft.animationType]?.is3D,
      css: built.css,
      animation: built.animation,
      keyframes: built.keyframes,
    });
    setSavedFlash(true);
    setTimeout(() => setSavedFlash(false), 1500);
    setName('');
  };

  return (
    <div className="rounded-xl border border-fuchsia-500/30 bg-fuchsia-500/5 p-4 space-y-4">
      <div className="flex items-center gap-2">
        <Palette className="w-4 h-4 text-fuchsia-400" />
        <h3 className="text-sm font-semibold text-foreground">Custom Text Effect Maker</h3>
      </div>

      {/* Live preview */}
      <div className="rounded-lg bg-gray-900 p-6 flex items-center justify-center min-h-[100px]">
        {built.keyframes && <style>{built.keyframes}</style>}
        <span key={`${built.css}__${built.animation || ''}`} className="text-2xl sm:text-3xl font-bold select-none" style={previewStyle}>Preview</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Color */}
        <div className="space-y-2">
          <SectionHeading>Color</SectionHeading>
          <div className="flex items-center gap-2">
            {['solid', 'gradient'].map(m => (
              <button key={m} onClick={() => set('colorMode', m)} className={`px-2.5 py-1 rounded-md text-[11px] font-medium border capitalize transition ${draft.colorMode === m ? 'border-fuchsia-500 bg-fuchsia-500/10 text-fuchsia-400' : 'border-border text-muted-foreground'}`}>
                {m}
              </button>
            ))}
          </div>
          {draft.colorMode === 'solid' ? (
            <LabeledColorInput label="Text Color" value={draft.solidColor} onChange={v => set('solidColor', v)} />
          ) : (
            <div className="grid grid-cols-2 gap-2">
              <div className="col-span-2 flex items-center gap-1.5">
                {['linear', 'radial', 'conic'].map(t => (
                  <button key={t} onClick={() => set('gradientType', t)} className={`px-2 py-1 rounded-md text-[10px] font-medium border capitalize transition ${draft.gradientType === t ? 'border-fuchsia-500 bg-fuchsia-500/10 text-fuchsia-400' : 'border-border text-muted-foreground'}`}>
                    {t}
                  </button>
                ))}
              </div>
              <LabeledColorInput label="Stop 1" value={draft.gradientColor1} onChange={v => set('gradientColor1', v)} />
              <LabeledColorInput label="Stop 2" value={draft.gradientColor2} onChange={v => set('gradientColor2', v)} />
              <label className="col-span-2 flex items-center gap-2 text-xs text-foreground">
                <input type="checkbox" checked={draft.gradientStop3} onChange={e => set('gradientStop3', e.target.checked)} /> Add a 3rd color stop
              </label>
              {draft.gradientStop3 && <div className="col-span-2"><LabeledColorInput label="Stop 3" value={draft.gradientColor3} onChange={v => set('gradientColor3', v)} /></div>}
              {draft.gradientType !== 'radial' && (
                <div className="col-span-2">
                  <LabeledSlider label="Angle" value={draft.gradientAngle} onChange={v => set('gradientAngle', v)} min={0} max={360} unit="°" />
                </div>
              )}
            </div>
          )}
        </div>

        {/* Effects: glow / stroke / depth */}
        <div className="space-y-2">
          <SectionHeading>Glow, Stroke &amp; Depth</SectionHeading>
          <label className="flex items-center gap-2 text-xs text-foreground">
            <input type="checkbox" checked={draft.glowEnabled} onChange={e => set('glowEnabled', e.target.checked)} /> Glow
          </label>
          {draft.glowEnabled && (
            <div className="grid grid-cols-2 gap-2 pl-5">
              <LabeledColorInput label="Glow Color" value={draft.glowColor} onChange={v => set('glowColor', v)} />
              <LabeledSlider label="Intensity" value={draft.glowIntensity} onChange={v => set('glowIntensity', v)} min={4} max={60} unit="px" />
              <label className="col-span-2 flex items-center gap-2 text-xs text-foreground">
                <input type="checkbox" checked={draft.dualGlow} onChange={e => set('dualGlow', e.target.checked)} /> Second glow color
              </label>
              {draft.dualGlow && <div className="col-span-2"><LabeledColorInput label="Second Glow Color" value={draft.glowColor2} onChange={v => set('glowColor2', v)} /></div>}
            </div>
          )}

          <label className="flex items-center gap-2 text-xs text-foreground">
            <input type="checkbox" checked={draft.strokeEnabled} onChange={e => set('strokeEnabled', e.target.checked)} /> Outline / Stroke
          </label>
          {draft.strokeEnabled && (
            <div className="grid grid-cols-2 gap-2 pl-5">
              <LabeledColorInput label="Stroke Color" value={draft.strokeColor} onChange={v => set('strokeColor', v)} />
              <LabeledSlider label="Width" value={draft.strokeWidth} onChange={v => set('strokeWidth', v)} min={1} max={5} unit="px" />
            </div>
          )}

          <label className="flex items-center gap-2 text-xs text-foreground">
            <input type="checkbox" checked={draft.depthEnabled} onChange={e => set('depthEnabled', e.target.checked)} /> 3D Depth Shadow
          </label>
          {draft.depthEnabled && (
            <div className="grid grid-cols-2 gap-2 pl-5">
              <LabeledColorInput label="Depth Color" value={draft.depthColor} onChange={v => set('depthColor', v)} />
              <LabeledSlider label="Layers" value={draft.depthLayers} onChange={v => set('depthLayers', v)} min={1} max={10} />
              <label className="col-span-2 flex items-center gap-2 text-xs text-foreground">
                <input type="checkbox" checked={draft.depthRainbow} onChange={e => set('depthRainbow', e.target.checked)} /> Rainbow depth layers
              </label>
            </div>
          )}
        </div>

        {/* Typography */}
        <div className="space-y-2">
          <SectionHeading>Typography</SectionHeading>
          <select value={draft.fontFamily} onChange={e => set('fontFamily', e.target.value)} className="w-full rounded-md bg-background border border-border px-2 py-1.5 text-[11px] text-foreground">
            {FONT_FAMILY_OPTIONS.map(f => <option key={f.value} value={f.value}>{f.label}</option>)}
          </select>
          <LabeledSlider label="Letter Spacing" value={draft.letterSpacing} onChange={v => set('letterSpacing', v)} min={0} max={16} unit="px" />
          <LabeledSlider label="Word Spacing" value={draft.wordSpacing} onChange={v => set('wordSpacing', v)} min={0} max={30} unit="px" />
          <div className="grid grid-cols-3 gap-2">
            <select value={draft.fontWeight} onChange={e => set('fontWeight', e.target.value)} className="rounded-md bg-background border border-border px-2 py-1.5 text-[11px] text-foreground">
              {['400', '600', '700', '800', '900'].map(w => <option key={w} value={w}>{w}</option>)}
            </select>
            <select value={draft.fontStyle} onChange={e => set('fontStyle', e.target.value)} className="rounded-md bg-background border border-border px-2 py-1.5 text-[11px] text-foreground">
              <option value="normal">Normal</option>
              <option value="italic">Italic</option>
            </select>
            <select value={draft.textTransform} onChange={e => set('textTransform', e.target.value)} className="rounded-md bg-background border border-border px-2 py-1.5 text-[11px] text-foreground">
              <option value="none">None</option>
              <option value="uppercase">UPPER</option>
              <option value="lowercase">lower</option>
              <option value="capitalize">Capitalize</option>
            </select>
          </div>
          <select value={draft.textDecoration} onChange={e => set('textDecoration', e.target.value)} className="w-full rounded-md bg-background border border-border px-2 py-1.5 text-[11px] text-foreground">
            <option value="none">No decoration</option>
            <option value="underline">Underline</option>
            <option value="line-through">Strikethrough</option>
            <option value="overline">Overline</option>
          </select>
          {draft.textDecoration !== 'none' && (
            <div className="grid grid-cols-2 gap-2 pl-5">
              <LabeledColorInput label="Decoration Color" value={draft.decorationColor} onChange={v => set('decorationColor', v)} />
              <select value={draft.decorationStyle} onChange={e => set('decorationStyle', e.target.value)} className="rounded-md bg-background border border-border px-2 py-1.5 text-[11px] text-foreground self-end">
                <option value="solid">Solid</option>
                <option value="wavy">Wavy</option>
                <option value="dotted">Dotted</option>
                <option value="dashed">Dashed</option>
                <option value="double">Double</option>
              </select>
            </div>
          )}
        </div>

        {/* Opacity, blend & filters */}
        <div className="space-y-2">
          <SectionHeading>Opacity, Blend &amp; Filters</SectionHeading>
          <LabeledSlider label="Opacity" value={draft.opacity} onChange={v => set('opacity', v)} min={0.1} max={1} step={0.05} />
          <select value={draft.mixBlendMode} onChange={e => set('mixBlendMode', e.target.value)} className="w-full rounded-md bg-background border border-border px-2 py-1.5 text-[11px] text-foreground capitalize">
            {BLEND_MODE_OPTIONS.map(m => <option key={m} value={m}>{m}</option>)}
          </select>
          <div className="grid grid-cols-2 gap-2">
            <LabeledSlider label="Blur" value={draft.filterBlur} onChange={v => set('filterBlur', v)} min={0} max={10} unit="px" />
            <LabeledSlider label="Brightness" value={draft.filterBrightness} onChange={v => set('filterBrightness', v)} min={30} max={200} unit="%" />
            <LabeledSlider label="Saturate" value={draft.filterSaturate} onChange={v => set('filterSaturate', v)} min={0} max={300} unit="%" />
            <LabeledSlider label="Hue Rotate" value={draft.filterHueRotate} onChange={v => set('filterHueRotate', v)} min={0} max={360} unit="°" />
          </div>
        </div>

        {/* Static 3D tilt */}
        <div className="space-y-2">
          <SectionHeading>Static 3D Tilt</SectionHeading>
          <label className="flex items-center gap-2 text-xs text-foreground">
            <input type="checkbox" checked={draft.static3D} onChange={e => set('static3D', e.target.checked)} /> Enable 3D transform
          </label>
          {draft.static3D && (
            <div className="grid grid-cols-2 gap-2 pl-5">
              <LabeledSlider label="Perspective" value={draft.perspective} onChange={v => set('perspective', v)} min={100} max={1000} step={50} unit="px" />
              <LabeledSlider label="Rotate X" value={draft.rotateX} onChange={v => set('rotateX', v)} min={-60} max={60} unit="°" />
              <LabeledSlider label="Rotate Y" value={draft.rotateY} onChange={v => set('rotateY', v)} min={-60} max={60} unit="°" />
              <LabeledSlider label="Rotate Z" value={draft.rotateZ} onChange={v => set('rotateZ', v)} min={-45} max={45} unit="°" />
              <LabeledSlider label="Skew X" value={draft.skewX} onChange={v => set('skewX', v)} min={-30} max={30} unit="°" />
              <LabeledSlider label="Skew Y" value={draft.skewY} onChange={v => set('skewY', v)} min={-30} max={30} unit="°" />
            </div>
          )}
        </div>

        {/* Animation */}
        <div className="space-y-2">
          <SectionHeading>Animation</SectionHeading>
          <select value={draft.animationType} onChange={e => set('animationType', e.target.value)} className="w-full rounded-md bg-background border border-border px-2 py-1.5 text-[11px] text-foreground capitalize">
            {Object.entries(ANIMATION_PRESETS).map(([k, v]) => <option key={k} value={k}>{k === 'none' ? 'None' : k}{(v as any)?.is3D ? ' (3D)' : ''}</option>)}
          </select>
          {draft.animationType !== 'none' && (
            <div className="grid grid-cols-2 gap-2">
              <LabeledSlider label="Speed" value={draft.animationSpeed} onChange={v => set('animationSpeed', v)} min={0.5} max={6} step={0.5} unit="s" />
              <LabeledSlider label="Delay" value={draft.animationDelay} onChange={v => set('animationDelay', v)} min={0} max={3} step={0.1} unit="s" />
              <select value={draft.animationTiming} onChange={e => set('animationTiming', e.target.value)} className="rounded-md bg-background border border-border px-2 py-1.5 text-[11px] text-foreground">
                {['ease', 'ease-in', 'ease-out', 'ease-in-out', 'linear'].map(t => <option key={t} value={t}>{t}</option>)}
              </select>
              <select value={draft.animationDirection} onChange={e => set('animationDirection', e.target.value)} className="rounded-md bg-background border border-border px-2 py-1.5 text-[11px] text-foreground">
                {['normal', 'reverse', 'alternate', 'alternate-reverse'].map(d => <option key={d} value={d}>{d}</option>)}
              </select>
              <select value={draft.animationIteration} onChange={e => set('animationIteration', e.target.value)} className="col-span-2 rounded-md bg-background border border-border px-2 py-1.5 text-[11px] text-foreground">
                <option value="infinite">Loop forever</option>
                <option value="1">Play once</option>
                <option value="2">Play twice</option>
                <option value="3">Play 3 times</option>
              </select>
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 pt-1">
        <input
          value={name}
          onChange={e => setName(e.target.value)}
          placeholder="Name your effect…"
          className="flex-1 min-w-[140px] rounded-lg bg-background border border-border px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-fuchsia-500/40 transition"
        />
        <button onClick={() => setDraft(randomDraft())} className="px-3 py-2 rounded-lg text-xs font-medium border border-border text-muted-foreground hover:text-foreground transition flex items-center gap-1.5">
          <Shuffle className="w-3.5 h-3.5" /> Randomize
        </button>
        <button onClick={save} className="px-3 py-2 rounded-lg text-xs font-medium bg-fuchsia-500 text-white hover:bg-fuchsia-600 transition flex items-center gap-1.5">
          {savedFlash ? <><Check className="w-3.5 h-3.5" /> Saved</> : <><Save className="w-3.5 h-3.5" /> Save Effect</>}
        </button>
      </div>
    </div>
  );
}

// ─── Custom Button Effect Maker ──────────────────────────────────────────
const BUTTON_ANIMATION_PRESETS = {
  none: null,
  pulseGlow: { key: 'pulseGlow' },
  borderRing: { key: 'borderRing' },
  shineSweep: { key: 'shineSweep' },
  bounceIdle: { key: 'bounceIdle' },
  wiggleIdle: { key: 'wiggleIdle' },
  floatIdle3d: { key: 'floatIdle3d', is3D: true },
};

const DEFAULT_BUTTON_DRAFT = {
  bgMode: 'gradient', // 'solid' | 'gradient' | 'outline'
  bgColor: '#3b82f6',
  gradientColor1: '#6366f1',
  gradientColor2: '#ec4899',
  gradientAngle: 135,
  textColor: '#ffffff',
  paddingX: 28,
  paddingY: 12,
  borderRadius: 10,
  borderWidth: 0,
  borderStyle: 'solid',
  borderColor: '#ffffff',
  fontWeight: '600',
  fontSize: 14,
  letterSpacing: 0,
  uppercase: false,
  shadowStyle: 'soft', // 'none' | 'soft' | 'hard-offset' | 'glow' | '3d-push'
  shadowColor: '#1e1b4b',
  shadowIntensity: 8,
  hoverEffect: 'lift', // 'none' | 'brighten' | 'lift' | 'scale' | 'glow-increase' | 'fill-invert'
  activeEffect: 'press-down', // 'none' | 'press-down' | 'scale-down'
  animationType: 'none',
  animationSpeed: 2,
};

function buildCustomButtonCss(draft) {
  const decl = {
    color: draft.textColor,
    padding: `${draft.paddingY}px ${draft.paddingX}px`,
    'border-radius': `${draft.borderRadius}px`,
    'font-weight': draft.fontWeight,
    'font-size': `${draft.fontSize}px`,
    cursor: 'pointer',
    transition: 'all 0.2s ease',
  };

  if (draft.letterSpacing) decl['letter-spacing'] = `${draft.letterSpacing}px`;
  if (draft.uppercase) decl['text-transform'] = 'uppercase';

  if (draft.bgMode === 'gradient') {
    decl['background'] = `linear-gradient(${draft.gradientAngle}deg, ${draft.gradientColor1}, ${draft.gradientColor2})`;
    decl['border'] = draft.borderWidth > 0 ? `${draft.borderWidth}px ${draft.borderStyle} ${draft.borderColor}` : 'none';
  } else if (draft.bgMode === 'outline') {
    decl['background'] = 'transparent';
    decl['border'] = `${Math.max(1, draft.borderWidth)}px ${draft.borderStyle} ${draft.borderColor}`;
  } else {
    decl['background'] = draft.bgColor;
    decl['border'] = draft.borderWidth > 0 ? `${draft.borderWidth}px ${draft.borderStyle} ${draft.borderColor}` : 'none';
  }

  // Base shadow
  const i = draft.shadowIntensity;
  if (draft.shadowStyle === 'soft') {
    decl['box-shadow'] = `0 ${Math.round(i * 1.2)}px ${Math.round(i * 2.4)}px rgba(0,0,0,0.25)`;
  } else if (draft.shadowStyle === 'hard-offset') {
    decl['box-shadow'] = `${Math.round(i * 0.6)}px ${Math.round(i * 0.6)}px 0 ${draft.shadowColor}`;
  } else if (draft.shadowStyle === 'glow') {
    decl['box-shadow'] = `0 0 ${i}px ${draft.shadowColor}, 0 0 ${i * 2}px ${draft.shadowColor}`;
  } else if (draft.shadowStyle === '3d-push') {
    decl['box-shadow'] = `0 ${i}px 0 ${draft.shadowColor}, 0 ${i + 6}px ${i + 4}px rgba(0,0,0,0.3)`;
  }

  const css = Object.entries(decl).map(([k, v]) => `${k}: ${v};`).join(' ');

  // Hover
  let hover = '';
  if (draft.hoverEffect === 'brighten') hover = 'filter: brightness(1.15);';
  else if (draft.hoverEffect === 'lift') hover = 'transform: translateY(-3px); box-shadow: 0 12px 24px rgba(0,0,0,0.3);';
  else if (draft.hoverEffect === 'scale') hover = 'transform: scale(1.06);';
  else if (draft.hoverEffect === 'glow-increase') hover = `box-shadow: 0 0 ${i * 1.5}px ${draft.shadowColor}, 0 0 ${i * 3}px ${draft.shadowColor};`;
  else if (draft.hoverEffect === 'fill-invert') hover = `background: ${draft.textColor}; color: ${draft.bgMode === 'solid' ? draft.bgColor : draft.borderColor};`;

  // Active
  let active = '';
  if (draft.activeEffect === 'press-down') {
    active = draft.shadowStyle === '3d-push'
      ? `transform: translateY(${i}px); box-shadow: 0 2px 0 ${draft.shadowColor};`
      : 'transform: translateY(2px);';
  } else if (draft.activeEffect === 'scale-down') {
    active = 'transform: scale(0.94);';
  }

  // Animation / keyframes / extra (idle effects)
  let animation, keyframes, extra;
  const speed = draft.animationSpeed;
  if (draft.animationType === 'pulseGlow') {
    animation = `btnMakerPulseGlow ${speed}s ease-in-out infinite`;
    keyframes = `@keyframes btnMakerPulseGlow { 0%, 100% { box-shadow: 0 0 ${i}px ${draft.shadowColor}; } 50% { box-shadow: 0 0 ${i * 3}px ${draft.shadowColor}; } }`;
  } else if (draft.animationType === 'borderRing') {
    animation = `btnMakerBorderRing ${speed}s ease-out infinite`;
    keyframes = `@keyframes btnMakerBorderRing { 0% { box-shadow: 0 0 0 0 ${draft.shadowColor}; } 70% { box-shadow: 0 0 0 10px transparent; } 100% { box-shadow: 0 0 0 0 transparent; } }`;
  } else if (draft.animationType === 'bounceIdle') {
    animation = `btnMakerBounceIdle ${speed}s ease-in-out infinite`;
    keyframes = `@keyframes btnMakerBounceIdle { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-6px); } }`;
  } else if (draft.animationType === 'wiggleIdle') {
    animation = `btnMakerWiggleIdle ${speed}s ease-in-out infinite`;
    keyframes = `@keyframes btnMakerWiggleIdle { 0%, 100% { transform: rotate(0deg); } 25% { transform: rotate(-3deg); } 75% { transform: rotate(3deg); } }`;
  } else if (draft.animationType === 'floatIdle3d') {
    animation = `btnMakerFloatIdle3d ${speed}s ease-in-out infinite`;
    keyframes = `@keyframes btnMakerFloatIdle3d { 0%, 100% { transform: perspective(400px) rotateX(0deg) translateY(0); } 50% { transform: perspective(400px) rotateX(6deg) translateY(-5px); } }`;
  } else if (draft.animationType === 'shineSweep') {
    extra = `&{ position: relative; overflow: hidden; } &::before { content: ''; position: absolute; top: 0; left: -75%; width: 40%; height: 100%; background: linear-gradient(120deg, transparent, rgba(255,255,255,0.5), transparent); transform: skewX(-25deg); animation: btnMakerShineSweep ${speed}s ease-in-out infinite; }`;
    keyframes = `@keyframes btnMakerShineSweep { 0% { left: -75%; } 100% { left: 130%; } }`;
  }

  return { css, hover, active, animation, keyframes, extra };
}

function CustomButtonEffectMaker({ onSave }) {
  const [draft, setDraft] = useState(DEFAULT_BUTTON_DRAFT);
  const [name, setName] = useState('');
  const [savedFlash, setSavedFlash] = useState(false);
  const [previewText, setPreviewText] = useState('Click Me');

  const set = (key, val) => setDraft(d => ({ ...d, [key]: val }));

  const built = useMemo(() => buildCustomButtonCss(draft), [draft]);
  const previewId = 'button-maker-live-preview';

  const save = () => {
    onSave({
      id: `custom-button-${Date.now()}`,
      label: name.trim() || 'My Custom Button',
      type: 'button',
      isCustom: true,
      is3D: draft.shadowStyle === '3d-push' || BUTTON_ANIMATION_PRESETS[draft.animationType]?.is3D || false,
      css: built.css,
      hover: built.hover || undefined,
      active: built.active || undefined,
      animation: built.animation,
      keyframes: built.keyframes,
      extra: built.extra,
    });
    setSavedFlash(true);
    setTimeout(() => setSavedFlash(false), 1500);
    setName('');
  };

  return (
    <div className="rounded-xl border border-cyan-500/30 bg-cyan-500/5 p-4 space-y-4">
      <div className="flex items-center gap-2">
        <Wand2 className="w-4 h-4 text-cyan-400" />
        <h3 className="text-sm font-semibold text-foreground">Custom Button Effect Maker</h3>
      </div>

      {/* Live preview */}
      <div className="rounded-lg bg-gray-900 p-6 flex items-center justify-center min-h-[100px]">
        <style>{`
          .${previewId} { ${built.css}${built.animation ? `animation: ${built.animation};` : ''} }
          .${previewId}:hover { ${built.hover || ''} }
          .${previewId}:active { ${built.active || ''} }
          ${built.keyframes || ''}
          ${built.extra ? built.extra.replace(/&/g, `.${previewId}`) : ''}
        `}</style>
        <button className={previewId} data-text={previewText}>{previewText}</button>
      </div>

      <div>
        <SectionHeading>Preview Label</SectionHeading>
        <input
          value={previewText}
          onChange={e => setPreviewText(e.target.value)}
          className="w-full rounded-md bg-background border border-border px-3 py-1.5 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-cyan-500/30 transition"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Fill */}
        <div className="space-y-2">
          <SectionHeading>Background</SectionHeading>
          <div className="flex items-center gap-2">
            {['solid', 'gradient', 'outline'].map(m => (
              <button key={m} onClick={() => set('bgMode', m)} className={`px-2.5 py-1 rounded-md text-[11px] font-medium border capitalize transition ${draft.bgMode === m ? 'border-cyan-500 bg-cyan-500/10 text-cyan-400' : 'border-border text-muted-foreground'}`}>
                {m}
              </button>
            ))}
          </div>
          {draft.bgMode === 'solid' && <LabeledColorInput label="Background Color" value={draft.bgColor} onChange={v => set('bgColor', v)} />}
          {draft.bgMode === 'gradient' && (
            <div className="grid grid-cols-2 gap-2">
              <LabeledColorInput label="Gradient Start" value={draft.gradientColor1} onChange={v => set('gradientColor1', v)} />
              <LabeledColorInput label="Gradient End" value={draft.gradientColor2} onChange={v => set('gradientColor2', v)} />
              <div className="col-span-2"><LabeledSlider label="Angle" value={draft.gradientAngle} onChange={v => set('gradientAngle', v)} min={0} max={360} unit="°" /></div>
            </div>
          )}
          {draft.bgMode === 'outline' && <p className="text-[10px] text-muted-foreground">Uses the border color below as the outline &amp; text color.</p>}
          <LabeledColorInput label="Text Color" value={draft.textColor} onChange={v => set('textColor', v)} />
        </div>

        {/* Border & shape */}
        <div className="space-y-2">
          <SectionHeading>Border &amp; Shape</SectionHeading>
          <LabeledSlider label="Border Radius" value={draft.borderRadius} onChange={v => set('borderRadius', v)} min={0} max={40} unit="px" />
          <div className="grid grid-cols-2 gap-2">
            <LabeledSlider label="Border Width" value={draft.borderWidth} onChange={v => set('borderWidth', v)} min={0} max={6} unit="px" />
            <select value={draft.borderStyle} onChange={e => set('borderStyle', e.target.value)} className="rounded-md bg-background border border-border px-2 py-1.5 text-[11px] text-foreground self-end">
              {['solid', 'dashed', 'dotted', 'double'].map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <LabeledColorInput label="Border Color" value={draft.borderColor} onChange={v => set('borderColor', v)} />
          <div className="grid grid-cols-2 gap-2">
            <LabeledSlider label="Padding X" value={draft.paddingX} onChange={v => set('paddingX', v)} min={8} max={60} unit="px" />
            <LabeledSlider label="Padding Y" value={draft.paddingY} onChange={v => set('paddingY', v)} min={4} max={30} unit="px" />
          </div>
        </div>

        {/* Typography */}
        <div className="space-y-2">
          <SectionHeading>Typography</SectionHeading>
          <div className="grid grid-cols-2 gap-2">
            <select value={draft.fontWeight} onChange={e => set('fontWeight', e.target.value)} className="rounded-md bg-background border border-border px-2 py-1.5 text-[11px] text-foreground">
              {['400', '500', '600', '700', '800', '900'].map(w => <option key={w} value={w}>{w}</option>)}
            </select>
            <LabeledSlider label="Font Size" value={draft.fontSize} onChange={v => set('fontSize', v)} min={10} max={22} unit="px" />
          </div>
          <LabeledSlider label="Letter Spacing" value={draft.letterSpacing} onChange={v => set('letterSpacing', v)} min={0} max={8} unit="px" />
          <label className="flex items-center gap-2 text-xs text-foreground">
            <input type="checkbox" checked={draft.uppercase} onChange={e => set('uppercase', e.target.checked)} /> Uppercase text
          </label>
        </div>

        {/* Shadow / depth */}
        <div className="space-y-2">
          <SectionHeading>Shadow &amp; Depth</SectionHeading>
          <select value={draft.shadowStyle} onChange={e => set('shadowStyle', e.target.value)} className="w-full rounded-md bg-background border border-border px-2 py-1.5 text-[11px] text-foreground">
            <option value="none">None</option>
            <option value="soft">Soft drop shadow</option>
            <option value="hard-offset">Hard offset shadow</option>
            <option value="glow">Glow</option>
            <option value="3d-push">3D push button</option>
          </select>
          {draft.shadowStyle !== 'none' && (
            <div className="grid grid-cols-2 gap-2">
              <LabeledColorInput label="Shadow Color" value={draft.shadowColor} onChange={v => set('shadowColor', v)} />
              <LabeledSlider label="Intensity" value={draft.shadowIntensity} onChange={v => set('shadowIntensity', v)} min={2} max={24} unit="px" />
            </div>
          )}
        </div>

        {/* Hover & active */}
        <div className="space-y-2">
          <SectionHeading>Hover &amp; Press</SectionHeading>
          <select value={draft.hoverEffect} onChange={e => set('hoverEffect', e.target.value)} className="w-full rounded-md bg-background border border-border px-2 py-1.5 text-[11px] text-foreground">
            <option value="none">No hover change</option>
            <option value="brighten">Brighten</option>
            <option value="lift">Lift up</option>
            <option value="scale">Scale up</option>
            <option value="glow-increase">Increase glow</option>
            <option value="fill-invert">Invert fill</option>
          </select>
          <select value={draft.activeEffect} onChange={e => set('activeEffect', e.target.value)} className="w-full rounded-md bg-background border border-border px-2 py-1.5 text-[11px] text-foreground">
            <option value="none">No press change</option>
            <option value="press-down">Press down</option>
            <option value="scale-down">Scale down</option>
          </select>
        </div>

        {/* Idle animation */}
        <div className="space-y-2">
          <SectionHeading>Idle Animation</SectionHeading>
          <select value={draft.animationType} onChange={e => set('animationType', e.target.value)} className="w-full rounded-md bg-background border border-border px-2 py-1.5 text-[11px] text-foreground">
            {Object.entries(BUTTON_ANIMATION_PRESETS).map(([k, v]) => (
              <option key={k} value={k}>{k === 'none' ? 'None' : k}{(v as any)?.is3D ? ' (3D)' : ''}</option>
            ))}
          </select>
          {draft.animationType !== 'none' && <LabeledSlider label="Speed" value={draft.animationSpeed} onChange={v => set('animationSpeed', v)} min={0.5} max={6} step={0.5} unit="s" />}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 pt-1">
        <input
          value={name}
          onChange={e => setName(e.target.value)}
          placeholder="Name your button…"
          className="flex-1 min-w-[140px] rounded-lg bg-background border border-border px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-cyan-500/40 transition"
        />
        <button onClick={() => setDraft(DEFAULT_BUTTON_DRAFT)} className="px-3 py-2 rounded-lg text-xs font-medium border border-border text-muted-foreground hover:text-foreground transition flex items-center gap-1.5">
          <RotateCcw className="w-3.5 h-3.5" /> Reset
        </button>
        <button onClick={save} className="px-3 py-2 rounded-lg text-xs font-medium bg-cyan-500 text-white hover:bg-cyan-600 transition flex items-center gap-1.5">
          {savedFlash ? <><Check className="w-3.5 h-3.5" /> Saved</> : <><Save className="w-3.5 h-3.5" /> Save Button</>}
        </button>
      </div>
    </div>
  );
}

export default function CssEffectsGallery() {
  const [text, setText] = useState('Hello');
  const [category, setCategory] = useState('all'); // 'all' | 'text' | 'button' | 'custom'
  const [only3D, setOnly3D] = useState(false);
  const [motionFilter, setMotionFilter] = useState('all'); // 'all' | 'animated' | 'static'
  const [customEffects, setCustomEffects] = useState<any[]>([]);
  const [textMakerOpen, setTextMakerOpen] = useState(false);
  const [buttonMakerOpen, setButtonMakerOpen] = useState(false);

  useEffect(() => {
    setCustomEffects(loadCustomEffects());
  }, []);

  const allEffects = useMemo(() => [...BUILTIN_EFFECTS, ...customEffects], [customEffects]);

  const handleSaveCustomEffect = (effect) => {
    setCustomEffects(prev => {
      const next = [...prev, effect];
      persistCustomEffects(next);
      return next;
    });
    setCategory('custom');
  };

  const handleDeleteCustomEffect = (id) => {
    setCustomEffects(prev => {
      const next = prev.filter(e => e.id !== id);
      persistCustomEffects(next);
      return next;
    });
  };

  const categoryCounts = useMemo(() => ({
    all: allEffects.length,
    text: allEffects.filter(e => e.type === 'text').length,
    button: allEffects.filter(e => e.type === 'button').length,
    custom: customEffects.length,
  }), [allEffects, customEffects]);

  const threeDCount = useMemo(() => allEffects.filter(e => e.is3D).length, [allEffects]);

  const filtered = allEffects.filter(e => {
    if (category === 'custom') return (e as any).isCustom;
    if (category !== 'all' && e.type !== category) return false;
    if (only3D && !e.is3D) return false;
    if (motionFilter === 'animated' && !e.animation) return false;
    if (motionFilter === 'static' && e.animation) return false;
    return true;
  });

  return (
    <div className="space-y-5">
      <div>
        <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2 block">Preview Text</label>
        <input
          value={text}
          onChange={e => setText(e.target.value)}
          placeholder="Type something…"
          className="w-full rounded-lg bg-muted border border-border px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <button
          onClick={() => setTextMakerOpen(v => !v)}
          className={`flex items-center justify-between px-4 py-2.5 rounded-lg text-sm font-medium border transition ${textMakerOpen ? 'border-fuchsia-500 bg-fuchsia-500/10 text-fuchsia-400' : 'border-border text-foreground hover:border-fuchsia-500/50'}`}
        >
          <span className="flex items-center gap-2"><Palette className="w-4 h-4" /> Custom Text Effect Maker</span>
          {textMakerOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
        <button
          onClick={() => setButtonMakerOpen(v => !v)}
          className={`flex items-center justify-between px-4 py-2.5 rounded-lg text-sm font-medium border transition ${buttonMakerOpen ? 'border-cyan-500 bg-cyan-500/10 text-cyan-400' : 'border-border text-foreground hover:border-cyan-500/50'}`}
        >
          <span className="flex items-center gap-2"><Wand2 className="w-4 h-4" /> Custom Button Effect Maker</span>
          {buttonMakerOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
      </div>
      {textMakerOpen && <CustomEffectMaker onSave={handleSaveCustomEffect} />}
      {buttonMakerOpen && <CustomButtonEffectMaker onSave={handleSaveCustomEffect} />}

      {/* Category: Text vs Button vs Custom vs All */}
      <div className="flex flex-wrap items-center gap-2">
        {[
          { key: 'all', label: 'All', icon: null },
          { key: 'text', label: 'Text Effects', icon: Type },
          { key: 'button', label: 'Button Effects', icon: MousePointerClick },
          { key: 'custom', label: 'My Custom', icon: Sparkles },
        ].map(c => (
          <button
            key={c.key}
            onClick={() => setCategory(c.key)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition flex items-center gap-1.5 ${category === c.key ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground hover:text-foreground'}`}
          >
            {c.icon && <c.icon className="w-3 h-3" />}
            {c.label} ({categoryCounts[c.key]})
          </button>
        ))}
      </div>

      {/* Secondary filters: 3D only + motion */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          onClick={() => setOnly3D(v => !v)}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition flex items-center gap-1.5 ${only3D ? 'border-indigo-500 bg-indigo-500/10 text-indigo-400' : 'border-border text-muted-foreground hover:text-foreground'}`}
        >
          <Box className="w-3 h-3" /> 3D Effects ({threeDCount})
        </button>
        <div className="w-px h-5 bg-border mx-1" />
        {(['all', 'animated', 'static']).map(f => (
          <button
            key={f}
            onClick={() => setMotionFilter(f)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition capitalize ${motionFilter === f ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground hover:text-foreground'}`}
          >
            {f}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {filtered.map(e => <EffectCard key={e.id} effect={e} text={text} onDelete={handleDeleteCustomEffect} />)}
        {filtered.length === 0 && (
          <p className="col-span-full text-sm text-muted-foreground text-center py-10">
            {category === 'custom' ? 'No custom effects saved yet — open a maker above to create one.' : 'No effects match the current filters.'}
          </p>
        )}
      </div>

      <p className="text-[11px] text-muted-foreground">
        {allEffects.length} effects total ({categoryCounts.text} text · {categoryCounts.button} button · {categoryCounts.custom} custom, {threeDCount} tagged 3D) · Click "Edit" to view & modify the CSS live · "Copy" grabs your custom code.
      </p>
    </div>
  );
}