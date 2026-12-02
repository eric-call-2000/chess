// Small built-in opening book: used to label "Book" moves and show the opening name.
const LINES: [string, string][] = [
  ['e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6 c3 O-O h3', 'Ruy Lopez: Closed'],
  ['e4 e5 Nf3 Nc6 Bb5 Nf6 O-O Nxe4 d4 Nd6', 'Ruy Lopez: Berlin Defense'],
  ['e4 e5 Nf3 Nc6 Bb5 a6', 'Ruy Lopez: Morphy Defense'],
  ['e4 e5 Nf3 Nc6 Bb5', 'Ruy Lopez'],
  ['e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4', 'Italian Game: Giuoco Piano'],
  ['e4 e5 Nf3 Nc6 Bc4 Bc5 b4', 'Italian Game: Evans Gambit'],
  ['e4 e5 Nf3 Nc6 Bc4 Bc5', 'Italian Game: Giuoco Piano'],
  ['e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Na5', 'Italian Game: Two Knights, Main Line'],
  ['e4 e5 Nf3 Nc6 Bc4 Nf6', 'Italian Game: Two Knights Defense'],
  ['e4 e5 Nf3 Nc6 Bc4', 'Italian Game'],
  ['e4 e5 Nf3 Nc6 d4 exd4 Nxd4', 'Scotch Game'],
  ['e4 e5 Nf3 Nc6 d4', 'Scotch Game'],
  ['e4 e5 Nf3 Nc6 Nc3 Nf6', 'Four Knights Game'],
  ['e4 e5 Nf3 Nf6 Nxe5 d6 Nf3 Nxe4', 'Petrov Defense'],
  ['e4 e5 Nf3 Nf6', 'Petrov Defense'],
  ['e4 e5 Nf3 d6', 'Philidor Defense'],
  ['e4 e5 f4 exf4', "King's Gambit Accepted"],
  ['e4 e5 f4', "King's Gambit"],
  ['e4 e5 Nc3', 'Vienna Game'],
  ['e4 e5 Bc4', "Bishop's Opening"],
  ['e4 e5 Nf3 Nc6', "King's Knight Opening"],
  ['e4 e5 Nf3', "King's Knight Opening"],
  ['e4 e5', "King's Pawn Game"],
  ['e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6', 'Sicilian Defense: Najdorf'],
  ['e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6', 'Sicilian Defense: Dragon'],
  ['e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 Nf6 Nc3 e5', 'Sicilian Defense: Sveshnikov'],
  ['e4 c5 Nf3 e6 d4 cxd4 Nxd4 a6', 'Sicilian Defense: Kan'],
  ['e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3', 'Sicilian Defense: Open'],
  ['e4 c5 Nf3 d6', 'Sicilian Defense: Modern'],
  ['e4 c5 Nf3 Nc6', 'Sicilian Defense: Old Sicilian'],
  ['e4 c5 Nf3 e6', 'Sicilian Defense: French Variation'],
  ['e4 c5 c3', 'Sicilian Defense: Alapin'],
  ['e4 c5 Nc3', 'Sicilian Defense: Closed'],
  ['e4 c5', 'Sicilian Defense'],
  ['e4 e6 d4 d5 Nc3 Bb4', 'French Defense: Winawer'],
  ['e4 e6 d4 d5 Nd2', 'French Defense: Tarrasch'],
  ['e4 e6 d4 d5 e5', 'French Defense: Advance'],
  ['e4 e6 d4 d5 exd5', 'French Defense: Exchange'],
  ['e4 e6 d4 d5', 'French Defense'],
  ['e4 e6', 'French Defense'],
  ['e4 c6 d4 d5 e5', 'Caro-Kann Defense: Advance'],
  ['e4 c6 d4 d5 Nc3 dxe4 Nxe4', 'Caro-Kann Defense: Classical'],
  ['e4 c6 d4 d5', 'Caro-Kann Defense'],
  ['e4 c6', 'Caro-Kann Defense'],
  ['e4 d5 exd5 Qxd5 Nc3 Qa5', 'Scandinavian Defense: Main Line'],
  ['e4 d5', 'Scandinavian Defense'],
  ['e4 d6 d4 Nf6 Nc3 g6', 'Pirc Defense'],
  ['e4 g6', 'Modern Defense'],
  ['e4 Nf6 e5 Nd5 d4 d6', 'Alekhine Defense'],
  ['e4 Nf6', 'Alekhine Defense'],
  ["d4 d5 c4 e6 Nc3 Nf6 Bg5", "Queen's Gambit Declined: Orthodox"],
  ["d4 d5 c4 e6 Nc3 Nf6", "Queen's Gambit Declined"],
  ["d4 d5 c4 e6", "Queen's Gambit Declined"],
  ["d4 d5 c4 dxc4", "Queen's Gambit Accepted"],
  ["d4 d5 c4 c6", 'Slav Defense'],
  ["d4 d5 c4", "Queen's Gambit"],
  ['d4 d5 Nf3 Nf6 Bf4', 'London System'],
  ['d4 d5 Bf4', 'London System'],
  ['d4 d5', "Queen's Pawn Game"],
  ['d4 Nf6 c4 e6 Nc3 Bb4', 'Nimzo-Indian Defense'],
  ['d4 Nf6 c4 e6 Nf3 b6', "Queen's Indian Defense"],
  ['d4 Nf6 c4 e6', 'Indian Defense'],
  ['d4 Nf6 c4 g6 Nc3 Bg7 e4 d6', "King's Indian Defense"],
  ['d4 Nf6 c4 g6 Nc3 d5', 'Grünfeld Defense'],
  ['d4 Nf6 c4 g6', "King's Indian Defense"],
  ['d4 Nf6 Bf4', 'London System'],
  ['d4 Nf6', 'Indian Defense'],
  ['d4 f5', 'Dutch Defense'],
  ['d4', "Queen's Pawn Opening"],
  ['c4 e5', 'English Opening: Reversed Sicilian'],
  ['c4 c5', 'English Opening: Symmetrical'],
  ['c4 Nf6', 'English Opening'],
  ['c4', 'English Opening'],
  ['Nf3 d5 g3', "King's Indian Attack"],
  ['Nf3 d5 c4', 'Réti Opening'],
  ['Nf3', 'Réti Opening'],
  ['f4', "Bird's Opening"],
  ['b3', 'Nimzo-Larsen Attack'],
  ['g3', 'Hungarian Opening'],
  ['b4', 'Polish Opening'],
];

const stripped = (san: string) => san.replace(/[+#!?]/g, '');

const parsed = LINES.map(([moves, name]) => ({ moves: moves.split(' '), name }));

/** Opening name for a list of SAN moves (longest matching known line), or null if out of book. */
export function identifyOpening(sans: string[]): { name: string; inBook: boolean } | null {
  const s = sans.map(stripped);
  let best: { name: string; len: number } | null = null;
  let inBook = false;
  for (const l of parsed) {
    const n = Math.min(l.moves.length, s.length);
    // Is the game prefix a prefix of this line (still in theory)?
    if (s.length <= l.moves.length && s.every((m, i) => m === l.moves[i])) inBook = true;
    // Is this line a prefix of the game (opening reached)?
    if (l.moves.length <= s.length && l.moves.every((m, i) => m === s[i])) {
      if (!best || l.moves.length > best.len) best = { name: l.name, len: l.moves.length };
    }
    void n;
  }
  if (!best && !inBook) return null;
  return { name: best?.name ?? '', inBook };
}
