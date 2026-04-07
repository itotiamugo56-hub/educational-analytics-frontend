import { useTheme } from '../../../design-tokens/ThemeProvider';

type AvatarSize = 'sm' | 'md' | 'lg' | 'xl';
type AvatarShape = 'circle' | 'rounded' | 'square';

interface AvatarProps {
  src?: string;
  alt?: string;
  size?: AvatarSize;
  shape?: AvatarShape;
  fallback?: string;
  className?: string;
}

const sizeMap: Record<AvatarSize, number> = {
  sm: 32,
  md: 40,
  lg: 48,
  xl: 64,
};

const shapeMap: Record<AvatarShape, string> = {
  circle: '50%',
  rounded: '12px',
  square: '4px',
};

export const Avatar = ({
  src,
  alt = 'Avatar',
  size = 'md',
  shape = 'circle',
  fallback,
  className = '',
}: AvatarProps) => {
  const { theme } = useTheme();
  const dimension = sizeMap[size];
  const borderRadius = shapeMap[shape];

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const fallbackChar = fallback ? getInitials(fallback) : '?';

  return (
    <div
      className={`relative overflow-hidden shrink-0 ${className}`}
      style={{
        width: dimension,
        height: dimension,
        borderRadius,
        backgroundColor: src ? 'transparent' : 'var(--color-surface-2)',
      }}
    >
      {src ? (
        <img
          src={src}
          alt={alt}
          className="w-full h-full object-cover"
          style={{ borderRadius }}
        />
      ) : (
        <div
          className="w-full h-full flex items-center justify-center text-sm font-medium"
          style={{ color: 'var(--color-on-surface)' }}
        >
          {fallbackChar}
        </div>
      )}
    </div>
  );
};