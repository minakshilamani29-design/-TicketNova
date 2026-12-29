import type { User } from '../../types';

interface Props {
  user?: Pick<User, 'name' | 'avatar'> | null;
  className?: string;
}

/** Displays a user's uploaded profile photo or a gradient initials fallback. */
export function Avatar({ user, className = 'h-6 w-6 text-[11px]' }: Props) {
  const initial = (user?.name || 'U').charAt(0).toUpperCase();
  if (user?.avatar) {
    return (
      <img
        src={user.avatar}
        alt={user.name ? `${user.name}'s profile photo` : 'Profile photo'}
        className={`${className} rounded-full object-cover ring-1 ring-white/30`}
      />
    );
  }
  return (
    <span
      className={`${className} flex items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-cyan-400 font-bold text-white`}
      aria-hidden="true"
    >
      {initial}
    </span>
  );
}
