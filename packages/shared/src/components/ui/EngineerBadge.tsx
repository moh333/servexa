import type { CSSProperties } from 'react';
import {
  engineerColorVar,
  engineerInitials,
} from '../../lib/engineerColor';
import './ui.css';

export interface EngineerBadgeProps {
  engineerId: number;
  name: string;
  size?: 'sm' | 'md';
  /** Show the name beside the initials; otherwise it is the accessible name only. */
  showName?: boolean;
  className?: string;
}

/**
 * Initials in a ring of the engineer's identity colour. The initials and
 * name use text colours; only the ring and tint carry the identity colour.
 */
export function EngineerBadge({
  engineerId,
  name,
  size = 'md',
  showName = false,
  className = '',
}: EngineerBadgeProps) {
  const style = { '--engineer-color': engineerColorVar(engineerId) } as CSSProperties;

  return (
    <span
      className={`ui-engineer-badge ui-engineer-badge--${size} ${className}`.trim()}
      style={style}
      title={showName ? undefined : name}
    >
      <span className="ui-engineer-badge__avatar" aria-hidden="true">
        {engineerInitials(name)}
      </span>
      <span className={showName ? 'ui-engineer-badge__name' : 'ui-visually-hidden'}>
        {name}
      </span>
    </span>
  );
}

export interface EngineerDotProps {
  engineerId: number;
  name: string;
  className?: string;
}

/** A small dot in the engineer's colour, for dense views such as a month grid. */
export function EngineerDot({ engineerId, name, className = '' }: EngineerDotProps) {
  const style = { '--engineer-color': engineerColorVar(engineerId) } as CSSProperties;

  return (
    <span
      className={`ui-engineer-dot ${className}`.trim()}
      style={style}
      title={name}
      aria-label={name}
      role="img"
    />
  );
}
