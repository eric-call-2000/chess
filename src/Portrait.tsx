import type { Bot } from './bots';
import { portraitSVG, type ArtStyle } from './portraits/draw';
import { LOOKS } from './portraits/looks';

const cache = new Map<string, string>();

/** Data-URI for a bot's portrait in the given art style (memoised). */
export function portraitURL(bot: Bot, style: ArtStyle): string {
  const key = `${bot.id}:${style}`;
  let url = cache.get(key);
  if (!url) {
    url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(portraitSVG(bot.id, LOOKS[bot.id], bot.tier.color, style));
    cache.set(key, url);
  }
  return url;
}

export function Portrait({ bot, art, className, size }: { bot: Bot; art: ArtStyle; className?: string; size?: number }) {
  return (
    <img
      className={className ? `portrait ${className}` : 'portrait'}
      src={portraitURL(bot, art)}
      alt={bot.name}
      width={size}
      height={size}
      draggable={false}
      decoding="async"
    />
  );
}
