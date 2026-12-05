import { useAvatarImage } from '../../avatars/useAvatarImage';
import './ui.css';

export interface AvatarProps {
  name: string;
  /** The user's avatar_url: fetched with the session, since photos are never public. */
  src?: string | null;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2);
  return `${parts[0][0] ?? ''}${parts[parts.length - 1][0] ?? ''}`;
}

/** The photo when there is one, the initials until it loads and when there is none. */
export function Avatar({ name, src, size = 'md', className = '' }: AvatarProps) {
  const image = useAvatarImage(src);

  return (
    <div
      className={`ui-avatar ui-avatar--${size} ${className}`.trim()}
      aria-label={name}
      title={name}
    >
      {image ? (
        <img src={image} alt={name} className="ui-avatar__img" />
      ) : (
        <span>{getInitials(name)}</span>
      )}
    </div>
  );
}
