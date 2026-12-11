import type { Bot } from './bots';
import { portraitSVG } from './portraits/draw';
import { LOOKS } from './portraits/looks';

const cache = new Map<string, string>();

/** Data-URI for a bot's portrait (memoised). */
export function portraitURL(bot: Bot): string {
  let url = cache.get(bot.id);
  if (!url) {
    url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(portraitSVG(LOOKS[bot.id], bot.tier.color));
    cache.set(bot.id, url);
  }
  return url;
}

export function Portrait({ bot, className, size }: { bot: Bot; className?: string; size?: number }) {
  return (
    <img
      className={className ? `portrait ${className}` : 'portrait'}
      src={portraitURL(bot)}
      alt={bot.name}
      width={size}
      height={size}
      draggable={false}
      decoding="async"
    />
  );
}
