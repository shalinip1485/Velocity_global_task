import React, { useRef, useState, useCallback, useEffect, useMemo, memo } from 'react';
import { useTaskStore } from '@/store/useTaskStore';
import { Task, SortField } from '@/types/task';
import { PriorityBadge } from './PriorityBadge';
import { Avatar } from './Avatar';
import { DueDate } from './DueDate';
import { StatusDropdown } from './StatusDropdown';

const ROW_HEIGHT = 56;
const BUFFER = 5;

const ListRow = memo(({ 
  task, 
  collaborators, 
  onStatusChange 
}: { 
  task: Task; 
  collaborators: any[]; 
  onStatusChange: (id: string, status: any) => void 
}) => {
  const viewers = collaborators.filter((c) => c.viewingTaskId === task.id);
  
  return (
    <div
      className="grid grid-cols-[minmax(200px,1.5fr)_140px_100px_140px_120px_80px] items-center gap-4 border-b border-border/50 px-6 transition-colors hover:bg-secondary/30"
      style={{ height: ROW_HEIGHT }}
    >
      <span className="truncate text-sm font-bold text-foreground tracking-tight">{task.title}</span>
      <div className="flex items-center gap-3">
        <Avatar user={task.assignee} size="sm" />
        <span className="truncate text-[10px] font-black uppercase tracking-widest text-muted-foreground">
          {task.assignee.initials}
        </span>
      </div>
      <PriorityBadge priority={task.priority} />
      <div className="flex justify-start">
        <StatusDropdown status={task.status} onStatusChange={(s) => onStatusChange(task.id, s)} />
      </div>
      <DueDate dueDate={task.dueDate} />
      <div className="flex -space-x-2">
        {viewers.slice(0, 3).map((v) => (
          <div
            key={v.id}
            className="h-6 w-6 rounded-full border-2 border-white flex items-center justify-center text-[10px] font-black shadow-sm"
            style={{ backgroundColor: `hsl(${v.user.color})`, color: 'white' }}
          >
            {v.user.initials}
          </div>
        ))}
        {viewers.length > 3 && (
          <div className="flex h-6 w-6 items-center justify-center rounded-full bg-secondary border-2 border-white text-[10px] font-black text-muted-foreground shadow-sm">
            +{viewers.length - 3}
          </div>
        )}
      </div>
    </div>
  );
});

ListRow.displayName = 'ListRow';

export const ListView: React.FC = () => {
  const { 
    getSortedTasks, 
    sortField, 
    sortDirection, 
    setSort, 
    updateTaskStatus, 
    collaborators,
    clearFilters 
  } = useTaskStore();
  
  const containerRef = useRef<HTMLDivElement>(null);
  const [scrollTop, setScrollTop] = useState(0);
  const [containerHeight, setContainerHeight] = useState(600);

  const tasks = useMemo(() => getSortedTasks(), [getSortedTasks, sortField, sortDirection]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    
    setContainerHeight(container.clientHeight);
    
    const observer = new ResizeObserver((entries) => {
      setContainerHeight(entries[0].contentRect.height);
    });
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  const handleScroll = useCallback((e: React.UIEvent<HTMLDivElement>) => {
    setScrollTop(e.currentTarget.scrollTop);
  }, []);

  const totalHeight = tasks.length * ROW_HEIGHT;
  const startIndex = Math.max(0, Math.floor(scrollTop / ROW_HEIGHT) - BUFFER);
  const endIndex = Math.min(tasks.length, Math.ceil((scrollTop + containerHeight) / ROW_HEIGHT) + BUFFER);
  const visibleTasks = tasks.slice(startIndex, endIndex);
  const offsetY = startIndex * ROW_HEIGHT;

  const SortHeader: React.FC<{ field: SortField; label: string }> = ({ field, label }) => (
    <button
      className="group flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.15em] text-muted-foreground transition-all hover:text-foreground"
      onClick={() => setSort(field)}
    >
      {label}
      <span className={`transition-transform duration-300 ${
        sortField === field ? 'opacity-100' : 'opacity-0 group-hover:opacity-40'
      } ${sortField === field && sortDirection === 'desc' ? 'rotate-180' : ''}`}>
        ↓
      </span>
    </button>
  );

  if (tasks.length === 0) {
    return (
      <div className="flex h-[400px] flex-col items-center justify-center rounded-xl border-2 border-dashed border-border bg-secondary/10">
        <div className="mb-4 text-2xl font-black">∅</div>
        <h3 className="mb-2 text-sm font-black uppercase tracking-widest text-foreground">No matches</h3>
        <button
          onClick={clearFilters}
          className="rounded-full border border-foreground/10 px-6 py-2 text-[10px] font-black uppercase tracking-widest transition-all hover:bg-foreground hover:text-background"
        >
          Clear All
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[calc(100vh-280px)] rounded-xl border border-border bg-card overflow-hidden shadow-sm">
      <div className="flex-1 overflow-x-auto scrollbar-thin">
        <div className="min-w-[800px]">
          {/* Header */}
          <div className="grid grid-cols-[minmax(200px,1.5fr)_140px_100px_140px_120px_80px] gap-4 border-b border-border bg-secondary/50 px-6 py-4 sticky top-0 z-10">
            <SortHeader field="title" label="Description" />
            <span className="text-[10px] font-black uppercase tracking-[0.15em] text-muted-foreground">Assignee</span>
            <SortHeader field="priority" label="Priority" />
            <span className="text-[10px] font-black uppercase tracking-[0.15em] text-muted-foreground">Status</span>
            <SortHeader field="dueDate" label="Due Date" />
            <span className="text-[10px] font-black uppercase tracking-[0.15em] text-muted-foreground">Live</span>
          </div>

          {/* Virtual scrolling container */}
          <div
            ref={containerRef}
            className="overflow-y-auto scroll-smooth"
            style={{ height: 'calc(100vh - 380px)' }}
            onScroll={handleScroll}
          >
            <div style={{ height: totalHeight, position: 'relative' }}>
              <div style={{ 
                position: 'absolute', 
                top: 0, 
                left: 0, 
                right: 0, 
                transform: `translateY(${offsetY}px)`,
                willChange: 'transform' 
              }}>
                {visibleTasks.map((task) => (
                  <ListRow 
                    key={task.id} 
                    task={task} 
                    collaborators={collaborators}
                    onStatusChange={updateTaskStatus}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="border-t border-border bg-secondary/30 px-6 py-3 flex flex-wrap justify-between items-center gap-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground">
        <span>Displaying {tasks.length} tasks</span>
        <div className="flex gap-4">
          <span>Sort: {sortField}</span>
          <span>Order: {sortDirection}</span>
        </div>
      </div>
    </div>
  );
};
