import type { BotStrength } from './engine';

export interface Bot {
  id: string;
  name: string;
  elo: number;
  blurb: string;
  icon: string;
  strength: BotStrength;
  /** Chance (0-1) the bot plays a random legal move, to mimic beginner blunders. */
  randomMove: number;
}

export const BOTS: Bot[] = [
  { id: 'rookie', name: 'Rookie Rae', elo: 400, icon: '🐣', blurb: 'Just learned how the pieces move.', strength: { skill: 0, depth: 1 }, randomMove: 0.45 },
  { id: 'casual', name: 'Casual Cal', elo: 800, icon: '🙂', blurb: 'Plays for fun and hangs the odd piece.', strength: { skill: 2, depth: 2 }, randomMove: 0.2 },
  { id: 'club', name: 'Club Clara', elo: 1200, icon: '♟️', blurb: 'Knows tactics, misses deeper ideas.', strength: { skill: 7, depth: 4 }, randomMove: 0.05 },
  { id: 'steady', name: 'Steady Sam', elo: 1500, icon: '🧠', blurb: 'Solid and patient.', strength: { elo: 1500, movetime: 300 }, randomMove: 0 },
  { id: 'sharp', name: 'Sharp Sofia', elo: 1800, icon: '⚔️', blurb: 'Tactically alert tournament player.', strength: { elo: 1800, movetime: 400 }, randomMove: 0 },
  { id: 'expert', name: 'Expert Emil', elo: 2200, icon: '🎯', blurb: 'Rarely makes a mistake.', strength: { elo: 2200, movetime: 600 }, randomMove: 0 },
  { id: 'master', name: 'Master Mira', elo: 2600, icon: '👑', blurb: 'Grandmaster-level play.', strength: { elo: 2600, movetime: 800 }, randomMove: 0 },
  { id: 'stockfish', name: 'Stockfish', elo: 3200, icon: '🐟', blurb: 'Full strength. Good luck.', strength: { movetime: 1000 }, randomMove: 0 },
];

export const getBot = (id: string) => BOTS.find((b) => b.id === id) ?? BOTS[2];
