export interface BingoItem {
  id: string;
  text: string;
}

export interface Player {
  id: string;
  name: string;
}

export interface GameState {
  roomCode: string;
  items: BingoItem[]; // The selected 9 items for this player
  markedIds: string[];
  hasWon: boolean;
  winnerName?: string;
}

export enum AppStatus {
  LOBBY = 'LOBBY',
  PLAYING = 'PLAYING',
  GAME_OVER = 'GAME_OVER'
}
