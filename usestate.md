# Lehrerkonferenz Bingo - Development Plan

## 1. Project Setup & Architecture
- **Goal:** Create a React PWA for playing Bingo during teacher conferences.
- **Structure:** Monolithic file structure for portability, using functional components and hooks.
- **Styling:** Tailwind CSS for responsive, mobile-first design.

## 2. State Management Strategy
- **App State:** `gameStatus` ('LOBBY', 'PLAYING', 'WON', 'LOST').
- **Player State:** `playerName`, `playerId`, `currentCard` (Array of 9 items).
- **Session State:** `roomCode`, `isHost`.
- **Sync Mechanism:** Since a real backend is unavailable in this environment, we use `localStorage` events and polling to simulate multiplayer synchronization across tabs/browsers on the same domain (conceptually).

## 3. Implementation Steps

### Step 1: Core Definitions & Content
- Define TypeScript interfaces (`BingoCard`, `GameState`).
- Create `constants.ts` with 40+ hardcoded German teacher conference clichés.
- Setup `types.ts`.

### Step 2: Service Layer
- **Gemini Service:** Implement `geminiService.ts` using `@google/genai` to allow users to generate *custom* topic cards (e.g., "Elternabend Bingo") if the default list is boring.
- **Game Service:** Implement `gameService.ts` to handle Room creation, Joining, and Win broadcasting via `localStorage`.

### Step 3: UI Components
- **BingoGrid:** A 3x3 responsive grid. Handles click events.
- **Tile:** Individual cell component with "marked" state styling.
- **Confetti:** A lightweight visual effect for the winner.

### Step 4: Main Logic (App.tsx)
- Integrate Game Service.
- Handle "Create Game" (Host) vs "Join Game" (Peer).
- **Refinement:** Split the "Room Code" input to allow manual entry (Joining) or Random Generation (Hosting) to improve UX.
- Implement Win Condition Logic (Rows, Cols, Diagonals).
- Render appropriate screens based on `gameStatus`.

### Step 5: Refinement
- Add "Lustige Animation" (Confetti + Modal).
- Ensure mobile responsiveness (Touch targets).
- Verify Gemini API integration follows strict guidelines.