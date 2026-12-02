import type { GameReview } from './review';

export interface SavedGame {
  id: string;
  date: number;
  title: string;
  pgn: string;
  result: string;
  playerColor: 'w' | 'b';
  review?: GameReview;
}

const KEY = 'chess-practice.games.v1';

export function loadGames(): SavedGame[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '[]');
  } catch {
    return [];
  }
}

function persist(games: SavedGame[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(games.slice(0, 50)));
  } catch {
    /* storage full or unavailable: history just won't persist */
  }
}

export function saveGame(g: SavedGame) {
  const games = loadGames().filter((x) => x.id !== g.id);
  persist([g, ...games]);
}

export function deleteGame(id: string) {
  persist(loadGames().filter((x) => x.id !== id));
}

export function attachReview(id: string, review: GameReview) {
  persist(loadGames().map((g) => (g.id === id ? { ...g, review } : g)));
}
