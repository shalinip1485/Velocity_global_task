import React from 'react';
import { Status, STATUS_LABELS } from '@/types/task';
import { Dropdown, DropdownItem } from './Dropdown';

interface StatusDropdownProps {
  status: Status;
  onStatusChange: (status: Status) => void;
}

const statusColorMap: Record<Status, string> = {
  'todo': 'bg-foreground/10',
  'in-progress': 'bg-foreground/40',
  'in-review': 'bg-foreground/70',
  'done': 'bg-foreground',
};

export const StatusDropdown: React.FC<StatusDropdownProps> = ({ status, onStatusChange }) => {
  return (
    <Dropdown
      trigger={
        <button className="flex items-center gap-2 rounded-full border border-border px-3 py-1.5 text-[10px] font-black uppercase tracking-widest text-foreground transition-all hover:bg-secondary">
          <span className={`h-1.5 w-1.5 rounded-full ${statusColorMap[status]}`} />
          {STATUS_LABELS[status]}
          <svg className="h-3 w-3 text-muted-foreground opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M19 9l-7 7-7-7" />
          </svg>
        </button>
      }
    >
      {(['todo', 'in-progress', 'in-review', 'done'] as Status[]).map((s) => (
        <DropdownItem key={s} onClick={() => onStatusChange(s)} active={s === status}>
          <span className={`mr-2 h-1.5 w-1.5 rounded-full ${statusColorMap[s]}`} />
          {STATUS_LABELS[s]}
        </DropdownItem>
      ))}
    </Dropdown>
  );
};
