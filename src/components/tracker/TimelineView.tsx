import React, { useMemo, useRef } from 'react';
import { useTaskStore } from '@/store/useTaskStore';
import { Priority } from '@/types/task';

const priorityOpacity: Record<Priority, string> = {
  critical: 'bg-foreground opacity-100',
  high: 'bg-foreground opacity-70',
  medium: 'bg-foreground opacity-40',
  low: 'bg-foreground opacity-20',
};

export const TimelineView: React.FC = () => {
  const { getFilteredTasks } = useTaskStore();
  const containerRef = useRef<HTMLDivElement>(null);
  const tasks = getFilteredTasks();

  const { days, startDate, endDate } = useMemo(() => {
    const now = new Date();
    const start = new Date(now.getFullYear(), now.getMonth(), 1);
    const end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    const daysArr: Date[] = [];
    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      daysArr.push(new Date(d));
    }
    return { days: daysArr, startDate: start, endDate: end };
  }, []);

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const totalDays = days.length;
  const dayWidth = 48;
  const totalWidth = totalDays * dayWidth;

  const todayIndex = days.findIndex(
    (d) => d.getFullYear() === today.getFullYear() && d.getMonth() === today.getMonth() && d.getDate() === today.getDate()
  );

  const getBarStyle = (startStr: string | null, dueStr: string): { left: number; width: number } | null => {
    const due = new Date(dueStr + 'T00:00:00');
    // If no start date, use due date as start (single day marker)
    const start = startStr ? new Date(startStr + 'T00:00:00') : due;

    const effectiveStart = new Date(Math.max(start.getTime(), startDate.getTime()));
    const effectiveEnd = new Date(Math.min(due.getTime(), endDate.getTime()));

    if (effectiveStart > endDate || effectiveEnd < startDate) return null;

    const startDay = Math.max(0, Math.floor((effectiveStart.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)));
    const endDay = Math.min(totalDays - 1, Math.floor((effectiveEnd.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)));
    const barDuration = Math.max(1, endDay - startDay + 1);

    // If no start date, width should be small (single day dot/marker)
    const width = startStr ? (barDuration * dayWidth - 8) : 12;
    const leftBuffer = startStr ? 4 : (dayWidth / 2 - 6);

    return {
      left: startDay * dayWidth + leftBuffer,
      width: width,
    };
  };

  if (tasks.length === 0) {
    return (
      <div className="flex h-[400px] flex-col items-center justify-center rounded-xl border-2 border-dashed border-border bg-secondary/10">
        <div className="mb-4 text-2xl font-black">∅</div>
        <h3 className="mb-2 text-sm font-black uppercase tracking-widest text-foreground">No data for timeline</h3>
        <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Adjust your filters</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[calc(100vh-220px)] rounded-xl border border-border bg-card overflow-hidden shadow-sm">
      <div ref={containerRef} className="flex-1 overflow-x-auto overflow-y-auto scrollbar-thin">
        <div style={{ minWidth: totalWidth + 280 }} className="relative">
          {/* Header */}
          <div className="sticky top-0 z-20 flex border-b border-border bg-secondary/80 backdrop-blur-md">
            <div className="w-[280px] flex-shrink-0 border-r border-border px-6 py-4">
              <span className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Task Overview</span>
            </div>
            <div className="relative flex">
              {days.map((day, i) => {
                const isToday = i === todayIndex;
                const isWeekend = day.getDay() === 0 || day.getDay() === 6;
                return (
                  <div
                    key={i}
                    className={`flex flex-shrink-0 flex-col items-center justify-center border-r border-border/20 py-3 ${
                      isToday ? 'bg-foreground/[0.03]' : isWeekend ? 'bg-secondary/40' : ''
                    }`}
                    style={{ width: dayWidth }}
                  >
                    <span className="text-[9px] font-bold uppercase text-muted-foreground/60">
                      {day.toLocaleDateString('en-US', { weekday: 'short' }).charAt(0)}
                    </span>
                    <span className={`text-[11px] font-black ${isToday ? 'text-foreground underline underline-offset-4 decoration-2' : 'text-foreground/80'}`}>
                      {day.getDate()}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Rows */}
          <div className="relative pb-10">
            {/* Today line */}
            {todayIndex >= 0 && (
              <div
                className="absolute top-0 bottom-0 z-10 w-[1px] bg-foreground/10 pointer-events-none"
                style={{ left: 280 + todayIndex * dayWidth + dayWidth / 2 }}
              />
            )}

            {tasks.map((task) => {
              const bar = getBarStyle(task.startDate, task.dueDate);

              return (
                <div key={task.id} className="flex border-b border-border/30 hover:bg-secondary/20 transition-colors" style={{ height: 44 }}>
                  <div className="flex w-[280px] flex-shrink-0 items-center border-r border-border px-6">
                    <span className="truncate text-[11px] font-bold text-foreground/80 tracking-tight">{task.title}</span>
                  </div>
                  <div className="relative flex-1">
                    {bar && (
                      <div
                        className={`absolute top-3 h-4 rounded-sm ${priorityOpacity[task.priority]} transition-all hover:scale-y-110 cursor-help flex items-center justify-center`}
                        style={{ left: bar.left, width: bar.width }}
                        title={`${task.title} | Priority: ${task.priority}`}
                      >
                        {!task.startDate && <div className="h-1.5 w-1.5 rounded-full bg-white shadow-sm" />}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="border-t border-border bg-secondary/50 px-6 py-3">
        <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
          {tasks.length} tasks scheduled for {format(startDate, 'MMMM yyyy')}
        </span>
      </div>
    </div>
  );
};

// Helper since I don't want to import format again if I can avoid it in this file
const format = (date: Date, str: string) => {
  return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
};
