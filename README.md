# 🌊 Deep Sea Empire

An atmospheric idle clicker game. Start with a single habitat dome in the sunlit shallows and build an empire that reaches the bottom of the hadal trenches — 11,000 meters down.

**No build step, no dependencies.** Just open `index.html` in a browser (or serve the folder with any static server).

```bash
# optional: serve locally
python3 -m http.server 8000
# then open http://localhost:8000
```

## 🎮 How to play

1. **Click the habitat dome** to harvest 🫧 Bubbles.
2. Buy **buildings** (Kelp Harvesters, Coral Nurseries…) to produce bubbles automatically.
3. Build **Research Outposts** to generate 🧪 Research, then unlock the **tech tree**.
4. **Descend** through five real ocean layers:
   | Zone | Depth | |
   |---|---|---|
   | ☀️ Sunlight (Epipelagic) | 0–200 m | warm, bright, alive |
   | 🌗 Twilight (Mesopelagic) | 200–1,000 m | the last light |
   | 🌑 Midnight (Bathypelagic) | 1,000–4,000 m | vents and anglerfish |
   | 🕳️ Abyssal (Abyssopelagic) | 4,000–6,000 m | crushing plains |
   | 👁️ Hadal (Hadalpelagic) | 6,000–11,000 m | the trenches |
5. **Study and domesticate creatures** — 20 species, mixing real deep-sea life (barreleye fish, vampire squid, hadal snailfish, giant isopods) with anomalous discoveries (the Drowned Choir, the Trench Wyrm, the Lumen Leviathan).
6. **Launch expeditions** to 10 shipwrecks — real history (RMS Titanic, KMS Bismarck, USS Johnston, the San José galleon) and legends (the Pale Caravel, the First Vessel) — for 🏺 Relics and permanent bonuses.
7. **Abyssal Rebirth**: prestige to earn 🔮 Essence (+3% production each, forever) and powerful Essence upgrades.

## ✨ Features

- **5 currencies**: Bubbles, Pearls, Research, Relics, Essence
- **20 buildings** across 5 ocean zones with exponential cost scaling
- **16-node tech tree** gating zones, automation, and multipliers
- **40+ upgrades**: click power, building tiers, pearl-crafted boosts
- **20 creatures** to study and domesticate, each with a unique bonus
- **10 expeditions** with timers, lore, relics, and permanent bonuses
- **6 artifacts** purchasable with relics
- **Prestige layer** with 7 Essence upgrades
- **Offline progress** (50% rate base, 100% / 24h cap with Cryo-Stasis tech)
- **Living ocean**: animated depth gradient per zone, god rays, rising bubbles, marine snow, bioluminescent motes, drifting fish silhouettes
- **Satisfying feedback**: click bursts, floating numbers, toasts, a tiny WebAudio synth (mutable)
- **Auto-save** every 15s to `localStorage`

## 🗂️ Structure

```
index.html       — page shell
css/style.css    — dark glassmorphism UI
js/data.js       — all game content (zones, buildings, creatures, wrecks, techs, upgrades)
js/game.js       — engine: state, economy, tick, prestige, save/load, sound
js/fx.js         — canvas ocean atmosphere
js/ui.js         — tab rendering, dynamic updates, toasts
js/main.js       — bootstrap & game loop
```
