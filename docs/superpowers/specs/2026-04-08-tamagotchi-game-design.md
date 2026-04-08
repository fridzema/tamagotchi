# Tamagotchi Browser Game — Design Spec

## Overview

A Tamagotchi-style virtual pet browser game built with Viteplus + Vue 3. The pet lives in real-time, requires constant care, and evolves into different forms based on how it's raised. Permadeath with full restart creates genuine emotional stakes. Runs entirely client-side with localStorage persistence.

## Tech Stack

- **Build:** Viteplus (Vite-based unified toolchain)
- **Framework:** Vue 3 (Composition API) + TypeScript
- **State:** Pinia (thin serializable store) + composables (game logic)
- **Persistence:** localStorage (JSON serialization)
- **Sound:** Web Audio API (synthesized, no audio files)
- **Visuals:** SVG sprites + CSS animations
- **No backend, no network calls, no external dependencies beyond Vue ecosystem**

## Architecture

### Project Structure

```
src/
  components/       # Vue components (PetDisplay, StatBars, Shop, MiniGame, etc.)
  composables/      # Game logic (usePetStats, useEvolution, useShop, etc.)
  stores/           # Pinia store (thin, serializable state only)
  data/             # Static data (evolution tree, shop items, achievements)
  assets/           # SVG sprites, sounds
  types/            # TypeScript interfaces
  App.vue           # Main layout
  main.ts           # Entry point
```

### State Management

Modular composables pattern:

- Each game system is a Vue composable with its own logic
- A thin Pinia store holds only serializable state for save/load
- `useGameLoop` composable orchestrates tick updates across all systems

### Game Loop

`useGameLoop` runs a 1-second tick via `setInterval`:

1. Calculate elapsed time (handles tab-unfocus/background)
2. Decay stats (hunger, happiness, energy, hygiene, health)
3. Check for stage transitions / evolution triggers
4. Update day/night cycle
5. Check death conditions
6. Auto-save to localStorage

### Save System

- Pinia store serialized to localStorage as JSON every tick
- On load, offline elapsed time is calculated and stats are decayed accordingly (not tick-by-tick simulation — just multiply decay rates by elapsed minutes)
- If offline decay would reduce health to 0, the pet is dead on return — the memorial screen shows immediately
- Permadeath wipes save on death (except Full Album achievement)

## Pet Stats & Lifecycle

### Core Stats (0-100 scale)

| Stat | Decay Rate | Affected By |
|------|-----------|-------------|
| Hunger | -2/min | Feeding |
| Happiness | -1.5/min | Playing, mini-games, toys |
| Energy | -1/min | Sleeping restores, actions drain |
| Hygiene | -0.5/min | Bathing, poop accumulation worsens |
| Health | Conditional | Drops when other stats are critically low (<20) or pet is sick |

### Derived States

- **Mood** — computed from stat averages: ecstatic / happy / neutral / sad / miserable
- **Sickness** — triggered probabilistically when 2+ stats stay below 20 for >5 minutes. Requires medicine to cure. If untreated for 30 minutes, health drains fast.
- **Poop** — spawns every ~10 minutes. Uncleaned poop reduces hygiene faster and increases sickness chance.

### Life Stages

| Stage | Duration | Visual |
|-------|----------|--------|
| Egg | 5 min | Wobbling egg |
| Baby | 30 min | Tiny round blob |
| Child | 2 hours | Slightly larger, limbs appear |
| Teen | 4 hours | Distinct shape, personality shows |
| Adult | Indefinite | Final evolved form |

### Death

- Occurs when health reaches 0
- Permadeath — save is wiped, player starts fresh with a new egg
- Brief memorial screen shows pet's name, lifespan, and achievements before restart

### Sleep

- Player can manually put pet to bed
- During night cycle (10pm-6am real time), pet auto-sleeps if energy < 30
- Stats decay at 1/4 rate while sleeping
- Waking a sleeping pet costs happiness

## Evolution System

### Tree Structure

```
Egg
 +-- Baby (universal)
      +-- Child (universal)
           |-- Teen A (happiness-dominant)
           |    |-- Adult: Sunblob (high happiness + high energy)
           |    +-- Adult: Dreamblob (high happiness + low energy)
           |-- Teen B (hunger/health-dominant)
           |    |-- Adult: Megablob (high health + high hygiene)
           |    +-- Adult: Grimblob (high health + low hygiene)
           +-- Teen C (balanced / neglect)
                |-- Adult: Zenblob (all stats balanced — hardest)
                +-- Adult: Glitchblob (survived near-death — chaos path)
```

### Branching Logic

- Evolution determined by dominant stat pattern during each life stage
- Game tracks cumulative stat averages over each stage period
- Teen form decided at child-to-teen transition
- Adult form decided at teen-to-adult transition

### Secret Forms

- **Zenblob** — requires all 4 non-health stats to stay within 20 points of each other throughout teen stage
- **Glitchblob** — requires health dropping below 10 at least twice but surviving

### Visual Differentiation

Each form has a distinct SVG sprite with unique:

- Body shape (round, spiky, wispy, angular, etc.)
- Color palette
- Idle animation style
- Personality quirk (e.g., Dreamblob occasionally falls asleep, Grimblob scowls)

## Mini-Games

### Snack Rain (Catch Game)

- Food items fall from top of play area at varying speeds
- Player moves pet left/right (arrow keys / touch swipe) to catch them
- Good items (fruit, treats): +points
- Bad items (rotten food, rocks): -points if caught
- Difficulty increases over time (faster drops, more bad items)
- Round lasts 30 seconds
- Rewards: coins based on score, high score tracked per life

### Echo (Pattern Memory)

- Pet shows a sequence of 4 colored panels lighting up with sounds
- Player repeats the sequence by clicking/tapping panels
- Each successful round adds one more step
- Failing ends the game
- Rewards: coins based on rounds survived, bonus coins at rounds 5, 10, 15

### Shared Mechanics

- Both mini-games cost 5 energy to play
- Cannot play if energy < 10 or pet is sleeping/sick
- Coins earned are the sole currency for the shop
- Each game has a simple tutorial overlay on first play

## Shop & Inventory

### Currency

Coins — earned exclusively from mini-games. No passive income.

### Shop Items

| Category | Items | Effect | Price Range |
|----------|-------|--------|-------------|
| Food | Apple, Cake, Steak, Golden Berry | Restores hunger (varying amounts) | 5-30 coins |
| Toys | Ball, Kite, Puzzle Box | Restores happiness when used | 10-25 coins |
| Medicine | Bandage, Tonic, Antidote | Cures sickness, restores health | 20-40 coins |
| Hygiene | Soap, Bubble Bath | Restores hygiene directly | 10-15 coins |
| Cosmetics | Hats, Bows, Glasses (3-4 items) | Purely visual, shown on pet sprite | 50-100 coins |

### Inventory

- Grid inventory, max 12 slots
- Food/medicine: consumable (single use)
- Toys: reusable with cooldown (1 use per 5 minutes)
- Cosmetics: permanent unlocks, equip/unequip freely

### Balance

- Medicine is expensive — death must remain a real threat
- Golden Berry (30 coins) fully restores hunger — panic button, not routine
- No passive coin earning forces engagement with mini-games

## Day/Night Cycle

- Follows player's real local time
- **Day (6am-10pm):** Normal background, full stat decay
- **Night (10pm-6am):** Darker background with stars, pet auto-sleeps if energy < 30
- Background transitions smoothly over ~30 minutes (dawn/dusk)
- Visual-only — no gameplay restrictions during night

## Achievements

Tracked per lifetime (reset on death) except where noted:

| Achievement | Condition |
|-------------|-----------|
| First Steps | Hatch your first egg |
| Survivor | Reach adult stage |
| Clean Freak | Keep hygiene above 80 for 1 hour |
| Speed Demon | Score 500+ in Snack Rain |
| Echo Master | Reach round 10 in Echo |
| Fashion Icon | Own all cosmetics |
| Zen Master | Evolve into Zenblob |
| Glitch Hunter | Evolve into Glitchblob |
| Full Album | Discover all 6 adult forms (persists across deaths) |

**Full Album** is the sole cross-life progression, providing replayability motivation.

## Sound Design (Web Audio API)

All sounds synthesized — no audio file dependencies.

- **Interaction:** feed (munch), clean (splash), play (bounce), sleep (soft chime)
- **Mini-game:** catch (pop), miss (buzz), pattern tones (4 distinct musical notes)
- **State:** hatching (crack), evolution (sparkle fanfare), sickness (cough), death (sad descending tone)
- **No background music** — keeps it lightweight for a persistent tab
- **Mute toggle** in top bar

## Animation (CSS + SVG)

- **Idle:** Gentle bobbing/breathing loop, varies per evolution form
- **Mood expressions:** Eyes/mouth change based on mood (happy smile, sad droop, sick swirl)
- **Actions:** Short animations for feeding (chomp), cleaning (shake), sleeping (zzz bubbles)
- **Evolution:** Flash/glow transition animation when form changes
- **Poop:** Appears next to pet, slight wiggle, disappears with sparkle on clean
- **Death:** Pet fades out with ghost rising animation before memorial screen
- All CSS-based (transitions, keyframes) — no canvas or animation libraries

## UI Layout

- **Center:** Pet display area (pet sprite, poop, cosmetics, mood indicator)
- **Top bar:** Stat bars (5 horizontal bars with icons), clock, coin counter
- **Bottom bar:** Action buttons (Feed, Play, Clean, Sleep, Shop, Mini-games)
- **Overlays:** Shop, inventory, mini-games, achievement list, memorial screen
- **Mobile:** Same layout, buttons resize responsively, mini-games support touch

## Onboarding

- First launch: 3-step tutorial overlay
  1. "This is your egg"
  2. "These are your pet's needs"
  3. "Keep them happy to watch them grow!"
- No tutorial replay

## Feature Priority

### P0 — Core (must have)

- Pet with idle animations and mood expressions
- 5 core stats with real-time decay
- Life stages (egg through adult) with visual changes
- 6 adult evolution forms with branching logic
- Feeding, cleaning, sleeping, playing actions
- Poop mechanic
- Sickness and permadeath
- localStorage save/load with offline time calculation
- Day/night cycle
- Responsive layout (desktop + mobile)

### P1 — Important

- Snack Rain mini-game
- Echo mini-game
- Shop with 5 categories
- Inventory system (12 slots)
- Coin economy
- Achievement system (9 achievements)
- Sound effects (Web Audio API)
- Onboarding tutorial

### P2 — Polish

- Cosmetics (equippable hats/bows/glasses)
- Personality quirks per evolution form
- Dawn/dusk smooth transitions
- Memorial screen with lifetime stats
- Full Album cross-life tracking
- Evolution flash/glow animation
- Death ghost animation
