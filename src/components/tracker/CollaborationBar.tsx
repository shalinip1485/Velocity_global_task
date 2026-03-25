import React, { useMemo } from 'react';
import { useTaskStore } from '@/store/useTaskStore';

export const CollaborationBar: React.FC = () => {
  const { collaborators } = useTaskStore();
  
  // Only show users currently viewing a task
  const activeCollabs = useMemo(() => 
    collaborators.filter((c) => c.viewingTaskId !== null),
    [collaborators]
  );

  return (
    <div className="flex items-center gap-6 animate-fade-in">
      {/* Active Avatars */}
      <div className="flex -space-x-3">
        {activeCollabs.map((c) => (
          <div
            key={c.id}
            className="group relative h-9 w-9 rounded-full border-[3px] border-background ring-1 ring-border/50 flex items-center justify-center text-[11px] font-black transition-all duration-700 hover:z-20 hover:scale-110 shadow-lg active:scale-95"
            style={{ 
              backgroundColor: `hsl(${c.user.color})`, 
              color: 'white',
              willChange: 'transform, left'
            }}
          >
            {c.user.initials}
            
            {/* Tooltip */}
            <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-foreground text-background text-[8px] px-2 py-0.5 rounded whitespace-nowrap font-black uppercase tracking-widest pointer-events-none">
              {c.user.name}
            </div>
          </div>
        ))}
      </div>

      {/* Status Indicators */}
      <div className="flex flex-col border-l border-border pl-6">
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-black uppercase tracking-[0.25em] text-foreground leading-none">
            {activeCollabs.length} Active {activeCollabs.length === 1 ? 'User' : 'Users'}
          </span>
        </div>
        <span className="mt-1 text-[8px] font-bold uppercase tracking-[0.15em] text-muted-foreground/40 leading-none">
          Live sync active
        </span>
      </div>
    </div>
  );
};
