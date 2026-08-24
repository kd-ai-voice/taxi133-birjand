interface AvatarProps {
  name: string;
  size?: number;
  className?: string;
}

const PALETTE = ['#FFC107', '#1FA654', '#2B2B2B', '#3B82F6', '#8B5CF6', '#EC4899'];

function hashName(name: string) {
  let h = 0;
  for (let i = 0; i < name.length; i += 1) h = (h * 31 + name.charCodeAt(i)) % PALETTE.length;
  return Math.abs(h);
}

export function Avatar({ name, size = 40, className = '' }: AvatarProps) {
  const initials = name
    .trim()
    .split(' ')
    .slice(0, 2)
    .map((p) => p[0])
    .join('');
  const bg = PALETTE[hashName(name)];
  return (
    <div
      className={`flex items-center justify-center rounded-full font-bold text-white shrink-0 ${className}`}
      style={{ width: size, height: size, backgroundColor: bg, fontSize: size * 0.38 }}
    >
      {initials}
    </div>
  );
}
