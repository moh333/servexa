import './ui.css';

export interface AvatarProps {
  name: string;
  src?: string | null;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '؟';
  if (parts.length === 1) return parts[0].slice(0, 2);
  return `${parts[0][0] ?? ''}${parts[parts.length - 1][0] ?? ''}`;
}

export function Avatar({ name, src, size = 'md', className = '' }: AvatarProps) {
  return (
    <div
      className={`ui-avatar ui-avatar--${size} ${className}`.trim()}
      aria-label={name}
      title={name}
    >
      {src ? (
        <img src={src} alt={name} className="ui-avatar__img" />
      ) : (
        <span>{getInitials(name)}</span>
      )}
    </div>
  );
}
