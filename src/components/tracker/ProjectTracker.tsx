import React from 'react';
import { useTaskStore } from '@/store/useTaskStore';
import { ViewMode } from '@/types/task';
import { FilterBar } from './FilterBar';
import { KanbanView } from './KanbanView';
import { ListView } from './ListView';
import { TimelineView } from './TimelineView';
import { CollaborationBar } from './CollaborationBar';
import { useCollaboration } from '@/hooks/useCollaboration';
import { useURLSync } from '@/hooks/useURLSync';

const viewIcons: Record<ViewMode, React.ReactNode> = {
  kanban: (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7" />
    </svg>
  ),
  list: (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
    </svg>
  ),
  timeline: (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
    </svg>
  ),
};

const viewLabels: Record<ViewMode, string> = {
  kanban: 'Board',
  list: 'List',
  timeline: 'Timeline',
};

export const ProjectTracker: React.FC = () => {
  const { viewMode, setViewMode } = useTaskStore();
  useCollaboration();
  useURLSync();

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-30 border-b border-border bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-4 px-4 sm:px-8 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-foreground shadow-lg">
              <svg className="h-4 w-4 text-background" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <h1 className="text-xl font-black text-foreground tracking-tighter uppercase">ViewSync</h1>
          </div>
          <CollaborationBar />
        </div>
      </header>

      <main className="mx-auto max-w-[1600px] px-4 sm:px-8 py-6">
        {/* View Switcher + Filters */}
        <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center rounded-xl bg-secondary p-1">
            {(['kanban', 'list', 'timeline'] as ViewMode[]).map((mode) => (
              <button
                key={mode}
                onClick={() => setViewMode(mode)}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-all ${
                  viewMode === mode
                    ? 'bg-card text-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {viewIcons[mode]}
                {viewLabels[mode]}
              </button>
            ))}
          </div>

          <FilterBar />
        </div>

        {/* Views */}
        {viewMode === 'kanban' && <KanbanView />}
        {viewMode === 'list' && <ListView />}
        {viewMode === 'timeline' && <TimelineView />}
      </main>
    </div>
  );
};
