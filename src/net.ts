// Peer-to-peer transport for online games (WebRTC via PeerJS).
// PeerJS's free public broker is only used to set up the connection; moves
// travel directly between the two browsers, so no backend of our own is needed.
// Everything is behind the small `Room` interface so the transport can be swapped
// (e.g. for Supabase/Firebase Realtime) without touching the UI.
import Peer, { type DataConnection } from 'peerjs';

export type Msg =
  | { t: 'hello'; name: string; avatar: string; pgn: string; hostColor?: 'w' | 'b' }
  | { t: 'move'; from: string; to: string; promotion?: string; ply: number }
  | { t: 'resign' }
  | { t: 'draw-offer' }
  | { t: 'draw-accept' }
  | { t: 'draw-decline' }
  | { t: 'rematch' };

export interface Room {
  code: string;
  role: 'host' | 'guest';
  send(m: Msg): void;
  close(): void;
  onOpen: () => void; // opponent connected (or reconnected)
  onMessage: (m: Msg) => void;
  onClose: () => void; // opponent connection lost
  onError: (text: string) => void;
}

const PREFIX = 'jjk-chess-';
const ALPHABET = 'abcdefghjkmnpqrstuvwxyz23456789';

export const newCode = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(6)), (b) => ALPHABET[b % ALPHABET.length]).join('');

export const normalizeCode = (s: string) => s.trim().toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 12);

/** Loose structural check: peers are untrusted, so never assume a message is well-formed. */
export function parseMsg(d: unknown): Msg | null {
  if (!d || typeof d !== 'object') return null;
  const m = d as Record<string, unknown>;
  const str = (v: unknown, max: number) => typeof v === 'string' && v.length <= max;
  switch (m.t) {
    case 'hello':
      return str(m.name, 40) && str(m.avatar, 40) && str(m.pgn, 20000) && (m.hostColor == null || m.hostColor === 'w' || m.hostColor === 'b')
        ? ({ ...m, hostColor: m.hostColor ?? undefined } as unknown as Msg) : null;
    case 'move':
      return str(m.from, 2) && str(m.to, 2) && (m.promotion == null || str(m.promotion, 1)) && Number.isInteger(m.ply)
        ? ({ ...m, promotion: m.promotion ?? undefined } as unknown as Msg) : null;
    case 'resign': case 'draw-offer': case 'draw-accept': case 'draw-decline': case 'rematch':
      return { t: m.t } as Msg;
    default:
      return null;
  }
}

export function openRoom(role: 'host' | 'guest', code: string): Room {
  let peer: Peer | null = null;
  let conn: DataConnection | null = null;
  let closed = false;
  let hostRetries = 0;

  const room: Room = {
    code,
    role,
    send: (m) => { if (conn?.open) conn.send(m); },
    close: () => { closed = true; conn?.close(); peer?.destroy(); },
    onOpen: () => {},
    onMessage: () => {},
    onClose: () => {},
    onError: () => {},
  };

  const attach = (c: DataConnection) => {
    // A reconnecting opponent replaces the old connection.
    if (conn && conn !== c) { const old = conn; conn = null; old.close(); }
    conn = c;
    c.on('open', () => { if (conn === c) room.onOpen(); });
    c.on('data', (d) => { const m = parseMsg(d); if (m && conn === c) room.onMessage(m); });
    c.on('close', () => { if (conn === c) { conn = null; room.onClose(); } });
    c.on('error', () => { if (conn === c) room.onError('Connection problem with your opponent.'); });
    if (c.open) room.onOpen();
  };

  const start = () => {
    if (closed) return;
    peer = new Peer(role === 'host' ? PREFIX + code : undefined as unknown as string);
    peer.on('error', (err: { type?: string }) => {
      if (closed) return;
      if (role === 'host' && err.type === 'unavailable-id' && hostRetries++ < 6) {
        // our own previous tab's id may not have been released yet
        peer?.destroy();
        setTimeout(start, 2500);
      } else if (role === 'guest' && err.type === 'peer-unavailable') {
        room.onError('Room not found. Check the link, and make sure the host still has the game open.');
      } else {
        room.onError('Could not reach the matchmaking service or your opponent. Check your connection and try again.');
      }
    });
    if (role === 'host') {
      peer.on('connection', attach);
    } else {
      peer.on('open', () => attach(peer!.connect(PREFIX + code, { reliable: true })));
    }
  };
  start();
  return room;
}
