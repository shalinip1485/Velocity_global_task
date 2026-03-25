import React, { useState, useRef, useCallback, memo, useEffect } from 'react';
import { useTaskStore } from '@/store/useTaskStore';
import { Task, Status, STATUS_LABELS, STATUS_ORDER } from '@/types/task';
import { PriorityBadge } from './PriorityBadge';
import { Avatar } from './Avatar';
import { DueDate } from './DueDate';
import { CollaborationUser } from '@/types/task';

/* ───────────────────── Task Card ───────────────────── */

interface TaskCardProps {
  task: Task;
  collaborators: CollaborationUser[];
  onDragStart: (e: React.PointerEvent, task: Task, element: HTMLElement) => void;
  isDragging: boolean;
}

const TaskCard = memo(({ task, collaborators, onDragStart, isDragging }: TaskCardProps) => {
  const viewers = collaborators.filter((c) => c.viewingTaskId === task.id);

  return (
    <div
      onPointerDown={(e) => onDragStart(e, task, e.currentTarget)}
      className={`group relative cursor-grab rounded-lg border border-border bg-card p-4 shadow-sm transition-all hover:border-foreground/20 active:cursor-grabbing select-none touch-none ${
        isDragging ? 'opacity-0' : 'opacity-100'
      }`}
    >
      {viewers.length > 0 && (
        <div className="absolute -top-1.5 -right-1.5 flex -space-x-1.5">
          {viewers.slice(0, 3).map((v) => (
            <div
              key={v.id}
              className="h-6 w-6 rounded-full border-2 border-white flex items-center justify-center text-[10px] font-bold shadow-sm"
              style={{ backgroundColor: `hsl(${v.user.color})`, color: 'white' }}
              title={v.user.name}
            >
              {v.user.initials}
            </div>
          ))}
          {viewers.length > 3 && (
            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-secondary border-2 border-white text-[10px] font-bold text-muted-foreground shadow-sm">
              +{viewers.length - 3}
            </div>
          )}
        </div>
      )}

      <h3 className="mb-3 text-sm font-semibold leading-relaxed text-foreground line-clamp-2">
        {task.title}
      </h3>

      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Avatar user={task.assignee} size="sm" />
          <PriorityBadge priority={task.priority} />
        </div>
        <DueDate dueDate={task.dueDate} />
      </div>
    </div>
  );
});

TaskCard.displayName = 'TaskCard';

/* ───────────────────── Kanban View ───────────────────── */

export const KanbanView: React.FC = () => {
  const { getFilteredTasks, updateTaskStatus, collaborators } = useTaskStore();
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dragOverColumn, setDragOverColumn] = useState<Status | null>(null);
  
  const ghostRef = useRef<HTMLDivElement | null>(null);
  const draggingTaskRef = useRef<Task | null>(null);
  const offsetRef = useRef({ x: 0, y: 0 });
  const columnRefs = useRef<Map<Status, HTMLDivElement>>(new Map());
  const dragInfoRef = useRef<{ rect: DOMRect; element: HTMLElement } | null>(null);

  const filteredTasks = getFilteredTasks();

  const handlePointerMove = useCallback((e: PointerEvent) => {
    if (!draggingId || !ghostRef.current) return;

    const x = e.clientX - offsetRef.current.x;
    const y = e.clientY - offsetRef.current.y;
    ghostRef.current.style.transform = `translate(${x}px, ${y}px) rotate(1.5deg)`;

    // Find column under cursor
    let overStatus: Status | null = null;
    columnRefs.current.forEach((el, status) => {
      const rect = el.getBoundingClientRect();
      if (
        e.clientX >= rect.left && e.clientX <= rect.right &&
        e.clientY >= rect.top && e.clientY <= rect.bottom
      ) {
        overStatus = status;
      }
    });

    if (overStatus !== dragOverColumn) {
      setDragOverColumn(overStatus);
    }
  }, [draggingId, dragOverColumn]);

  const handlePointerUp = useCallback((e: PointerEvent) => {
    if (!draggingId || !draggingTaskRef.current || !ghostRef.current) return;

    window.removeEventListener('pointermove', handlePointerMove);
    window.removeEventListener('pointerup', handlePointerUp);

    const task = draggingTaskRef.current;
    let finalStatus: Status | null = null;
    
    columnRefs.current.forEach((el, status) => {
      const rect = el.getBoundingClientRect();
      if (
        e.clientX >= rect.left && e.clientX <= rect.right &&
        e.clientY >= rect.top && e.clientY <= rect.bottom
      ) {
        finalStatus = status;
      }
    });

    if (finalStatus && finalStatus !== task.status) {
      updateTaskStatus(task.id, finalStatus);
      if (ghostRef.current) {
        document.body.removeChild(ghostRef.current);
        ghostRef.current = null;
      }
      setDraggingId(null);
      setDragOverColumn(null);
    } else {
      // Snap back
      const ghost = ghostRef.current;
      const originalRect = dragInfoRef.current?.rect;
      
      if (ghost && originalRect) {
        ghost.style.transition = 'transform 0.4s cubic-bezier(0.19, 1, 0.22, 1)';
        ghost.style.transform = `translate(${originalRect.left}px, ${originalRect.top}px)`;
        ghost.style.boxShadow = 'none';
        
        const cleanup = () => {
          if (ghost && ghost.parentNode) {
            document.body.removeChild(ghost);
          }
          ghostRef.current = null;
          setDraggingId(null);
          setDragOverColumn(null);
          ghost.removeEventListener('transitionend', cleanup);
        };
        ghost.addEventListener('transitionend', cleanup);
        
        // Safety timeout
        setTimeout(cleanup, 500);
      } else {
        if (ghost && ghost.parentNode) document.body.removeChild(ghost);
        setDraggingId(null);
        setDragOverColumn(null);
      }
    }
    
    draggingTaskRef.current = null;
    dragInfoRef.current = null;
  }, [draggingId, handlePointerMove, updateTaskStatus]);

  const handleDragStart = useCallback((e: React.PointerEvent, task: Task, element: HTMLElement) => {
    if (e.button !== 0) return;
    
    const rect = element.getBoundingClientRect();
    dragInfoRef.current = { rect, element };
    draggingTaskRef.current = task;
    setDraggingId(task.id);

    offsetRef.current = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    };

    // Create ghost
    const ghost = element.cloneNode(true) as HTMLDivElement;
    ghost.style.position = 'fixed';
    ghost.style.top = '0';
    ghost.style.left = '0';
    ghost.style.width = `${rect.width}px`;
    ghost.style.height = `${rect.height}px`;
    ghost.style.transform = `translate(${rect.left}px, ${rect.top}px)`;
    ghost.style.pointerEvents = 'none';
    ghost.style.zIndex = '9999';
    ghost.style.opacity = '0.9';
    ghost.style.boxShadow = '0 20px 40px -10px rgba(0,0,0,0.15)';
    ghost.style.backgroundColor = 'white';
    ghost.style.transition = 'none';
    ghost.classList.remove('opacity-0');
    
    document.body.appendChild(ghost);
    ghostRef.current = ghost;

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
  }, [handlePointerMove, handlePointerUp]);

  const setColumnRef = (status: Status, el: HTMLDivElement | null) => {
    if (el) columnRefs.current.set(status, el);
    else columnRefs.current.delete(status);
  };

  return (
    <div className="h-[calc(100vh-280px)] overflow-x-auto pb-4 scrollbar-thin">
      <div className="flex gap-4 sm:gap-6 min-w-max pr-8">
        {STATUS_ORDER.map((status) => {
          const tasks = filteredTasks.filter((t) => t.status === status);
          const isOver = dragOverColumn === status;

          return (
            <div
              key={status}
              ref={(el) => setColumnRef(status, el)}
              className={`flex w-72 sm:w-80 flex-col rounded-xl transition-all duration-300 ${
                isOver ? 'bg-secondary/80 ring-2 ring-foreground/5 scale-[1.01]' : 'bg-secondary/40'
              }`}
            >
              <div className="flex items-center justify-between px-5 py-4 border-b border-white/40">
                <div className="flex items-center gap-3">
                  <span className="h-2 w-2 rounded-full bg-foreground/30" />
                  <h2 className="text-[10px] sm:text-[11px] font-black uppercase tracking-[0.2em] text-muted-foreground/80">
                    {STATUS_LABELS[status]}
                  </h2>
                </div>
                <span className="text-[10px] font-bold text-muted-foreground bg-white/60 px-2 py-0.5 rounded-full shadow-sm">
                  {tasks.length}
                </span>
              </div>

              <div className="flex-1 overflow-y-auto px-3 py-4 space-y-4 scrollbar-thin">
                {tasks.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-16 opacity-30 border-2 border-dashed border-foreground/5 rounded-lg m-2">
                    <span className="text-[10px] font-bold tracking-widest uppercase">Empty</span>
                  </div>
                ) : (
                  tasks.map((task) => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      collaborators={collaborators}
                      onDragStart={handleDragStart}
                      isDragging={draggingId === task.id}
                    />
                  ))
                )}

                {draggingId && draggingTaskRef.current?.status === status && (
                  <div 
                    className="rounded-lg border-2 border-dashed border-foreground/5 bg-foreground/[0.01]" 
                    style={{ height: dragInfoRef.current?.rect.height || 100 }}
                  />
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
