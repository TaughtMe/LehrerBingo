// This service simulates a backend using LocalStorage so multiple tabs can "play" together.
// In a real production app, this would use Firebase, Supabase, or WebSockets.

const WINNER_KEY_PREFIX = 'lehrer_bingo_winner_';

export const checkForRemoteWinner = (roomCode: string): string | null => {
  const key = `${WINNER_KEY_PREFIX}${roomCode}`;
  return localStorage.getItem(key);
};

export const broadcastWin = (roomCode: string, playerName: string) => {
  const key = `${WINNER_KEY_PREFIX}${roomCode}`;
  localStorage.setItem(key, playerName);
  // Dispatch a storage event manually for the current tab if needed (though storage events normally only fire on other tabs)
  window.dispatchEvent(new Event("storage"));
};

export const resetGameRoom = (roomCode: string) => {
    const key = `${WINNER_KEY_PREFIX}${roomCode}`;
    localStorage.removeItem(key);
};

export const joinRoom = (roomCode: string) => {
    // Reset any previous winner state for this room in local scope if re-joining
    // In a real app, we'd fetch the current room state.
    // For this mock, we assume joining just connects you to the event stream.
};
