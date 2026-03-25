import React, { useState, useRef, useEffect } from 'react';
import { useTaskStore } from '@/store/useTaskStore';
import { Status, Priority, STATUS_LABELS, PRIORITY_LABELS, STATUS_ORDER, PRIORITY_ORDER } from '@/types/task';
import { USERS } from '@/data/seed';

interface MultiSelectFilterProps {
  label: string;
  options: { value: string; label: string }[];
  selected: string[];
  onChange: (selected: string[]) => void;
}

const MultiSelectFilter: React.FC<MultiSelectFilterProps> = ({ label, options, selected, onChange }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const toggle = (value: string) => {
    onChange(
      selected.includes(value) ? selected.filter((v) => v !== value) : [...selected, value]
    );
  };

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-[10px] font-black uppercase tracking-widest transition-all ${
          selected.length > 0
            ? 'border-foreground bg-foreground text-background shadow-md'
            : 'border-border bg-card text-muted-foreground hover:border-foreground/40 hover:text-foreground'
        }`}
      >
        <span>{label}</span>
        {selected.length > 0 && (
          <span className="flex h-4 min-w-[16px] items-center justify-center rounded-full bg-background text-[8px] font-black text-foreground">
            {selected.length}
          </span>
        )}
        <svg className={`h-3 w-3 transition-transform duration-300 ${open ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      {open && (
        <div className="absolute left-0 z-50 mt-2 min-w-[200px] rounded-lg border border-border bg-card p-1.5 shadow-xl animate-fade-in translate-y-1">
          <div className="px-3 py-2 border-b border-border/50 mb-1">
            <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/60">{label} Options</span>
          </div>
          {options.map((opt) => (
            <button
              key={opt.value}
              className={`flex w-full items-center justify-between rounded-md px-3 py-2 text-[11px] font-bold transition-all ${
                selected.includes(opt.value) ? 'bg-secondary text-foreground' : 'text-muted-foreground hover:bg-secondary/50'
              }`}
              onClick={() => toggle(opt.value)}
            >
              <span>{opt.label}</span>
              {selected.includes(opt.value) && (
                <span className="h-1.5 w-1.5 rounded-full bg-foreground" />
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export const FilterBar: React.FC = () => {
  const { filters, setFilters, clearFilters } = useTaskStore();
  const hasFilters =
    filters.status.length > 0 ||
    filters.priority.length > 0 ||
    filters.assignee.length > 0 ||
    filters.dueDateFrom !== '' ||
    filters.dueDateTo !== '';

  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <MultiSelectFilter
          label="Status"
          options={STATUS_ORDER.map((s) => ({ value: s, label: STATUS_LABELS[s] }))}
          selected={filters.status}
          onChange={(status) => setFilters({ status: status as Status[] })}
        />
        <MultiSelectFilter
          label="Priority"
          options={PRIORITY_ORDER.map((p) => ({ value: p, label: PRIORITY_LABELS[p] }))}
          selected={filters.priority}
          onChange={(priority) => setFilters({ priority: priority as Priority[] })}
        />
        <MultiSelectFilter
          label="Assignee"
          options={USERS.map((u) => ({ value: u.id, label: u.name }))}
          selected={filters.assignee}
          onChange={(assignee) => setFilters({ assignee })}
        />
      </div>
      
      <div className="flex flex-wrap items-center gap-2">
        <label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/40 hidden sm:inline">Range:</label>
        <div className="flex items-center rounded-full border border-border bg-card px-3 py-1 gap-2 focus-within:border-foreground/20">
          <input
            type="date"
            value={filters.dueDateFrom}
            onChange={(e) => setFilters({ dueDateFrom: e.target.value })}
            className="bg-transparent text-[10px] font-bold text-foreground focus:outline-none w-24 sm:w-28"
          />
          <div className="h-3 w-[1px] bg-border" />
          <input
            type="date"
            value={filters.dueDateTo}
            onChange={(e) => setFilters({ dueDateTo: e.target.value })}
            className="bg-transparent text-[10px] font-bold text-foreground focus:outline-none w-24 sm:w-28"
          />
        </div>
      </div>

      {hasFilters && (
        <button
          onClick={clearFilters}
          className="group relative overflow-hidden rounded-full border border-foreground/10 px-6 py-2 transition-all hover:bg-foreground"
        >
          <span className="relative z-10 text-[10px] font-black uppercase tracking-widest text-foreground group-hover:text-background transition-colors whitespace-nowrap">
            Clear All
          </span>
        </button>
      )}
    </div>
  );
};
