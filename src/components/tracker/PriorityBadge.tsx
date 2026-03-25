import React from 'react';
import { Priority, PRIORITY_LABELS } from '@/types/task';

interface PriorityBadgeProps {
  priority: Priority;
}

const priorityClasses: Record<Priority, string> = {
  critical: 'bg-foreground text-background font-black border-foreground',
  high: 'bg-foreground/20 text-foreground font-bold border-foreground/10',
  medium: 'bg-secondary text-muted-foreground font-semibold border-border',
  low: 'bg-transparent text-muted-foreground/60 font-medium border-border/50',
};

export const PriorityBadge: React.FC<PriorityBadgeProps> = ({ priority }) => (
  <span
    className={`inline-flex items-center rounded px-1.5 py-0.5 text-[10px] uppercase tracking-tighter border ${priorityClasses[priority]}`}
  >
    {PRIORITY_LABELS[priority]}
  </span>
);
