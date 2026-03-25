import React from 'react';
import { User } from '@/types/task';

interface AvatarProps {
  user: User;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  isCollaborator?: boolean;
}

const sizes = {
  sm: 'h-6 w-6 text-[10px]',
  md: 'h-8 w-8 text-xs',
  lg: 'h-10 w-10 text-sm',
};

export const Avatar: React.FC<AvatarProps> = ({ user, size = 'md', className = '', isCollaborator = false }) => (
  <div
    className={`inline-flex items-center justify-center rounded-full font-black ring-1 ring-border shadow-sm border border-white shrink-0 ${sizes[size]} ${className}`}
    style={{ 
      backgroundColor: isCollaborator ? `hsl(${user.color})` : 'black', 
      color: 'white' 
    }}
    title={user.name}
  >
    {user.initials}
  </div>
);

interface AvatarStackProps {
  users: User[];
  max?: number;
  size?: 'sm' | 'md';
}

export const AvatarStack: React.FC<AvatarStackProps> = ({ users, max = 3, size = 'sm' }) => {
  const visible = users.slice(0, max);
  const overflow = users.length - max;

  return (
    <div className="flex items-center -space-x-2">
      {visible.map((user) => (
        <Avatar key={user.id} user={user} size={size} isCollaborator={true} />
      ))}
      {overflow > 0 && (
        <div
          className={`inline-flex items-center justify-center rounded-full bg-secondary font-black text-muted-foreground ring-1 ring-border shadow-sm border border-white ${
            size === 'sm' ? 'h-6 w-6 text-[10px]' : 'h-8 w-8 text-xs'
          }`}
        >
          +{overflow}
        </div>
      )}
    </div>
  );
};
