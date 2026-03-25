import React from 'react';
import { format, isToday, isPast, differenceInDays, parseISO } from 'date-fns';

interface DueDateProps {
  dueDate: string;
  className?: string;
}

export const DueDate: React.FC<DueDateProps> = ({ dueDate, className = '' }) => {
  const date = parseISO(dueDate);
  const today = isToday(date);
  const past = isPast(date) && !today;
  const overdueDays = differenceInDays(new Date(), date);

  let label = format(date, 'MMM d');
  if (today) label = 'Due Today';
  else if (overdueDays > 7) label = `${overdueDays} days overdue`;

  return (
    <span
      className={`text-[10px] font-black uppercase tracking-tight ${
        past || today ? 'text-foreground ring-1 ring-foreground/20 px-1.5 py-0.5 rounded-sm' : 'text-muted-foreground'
      } ${className}`}
    >
      {label}
    </span>
  );
};
