import { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTaskStore } from '@/store/useTaskStore';
import { Status, Priority, ViewMode } from '@/types/task';

export function useURLSync() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { filters, viewMode, setFilters, setViewMode, clearFilters } = useTaskStore();

  // Read URL params on mount
  useEffect(() => {
    const status = searchParams.get('status');
    const priority = searchParams.get('priority');
    const assignee = searchParams.get('assignee');
    const from = searchParams.get('from') || '';
    const to = searchParams.get('to') || '';
    const view = searchParams.get('view') as ViewMode;

    if (view && ['kanban', 'list', 'timeline'].includes(view)) {
      setViewMode(view);
    }

    const newFilters: Record<string, any> = {};
    if (status) newFilters.status = status.split(',') as Status[];
    if (priority) newFilters.priority = priority.split(',') as Priority[];
    if (assignee) newFilters.assignee = assignee.split(',');
    if (from) newFilters.dueDateFrom = from;
    if (to) newFilters.dueDateTo = to;

    if (Object.keys(newFilters).length > 0) {
      setFilters(newFilters);
    }
  }, []);

  // Write state to URL
  useEffect(() => {
    const params = new URLSearchParams();

    if (viewMode !== 'kanban') params.set('view', viewMode);
    if (filters.status.length) params.set('status', filters.status.join(','));
    if (filters.priority.length) params.set('priority', filters.priority.join(','));
    if (filters.assignee.length) params.set('assignee', filters.assignee.join(','));
    if (filters.dueDateFrom) params.set('from', filters.dueDateFrom);
    if (filters.dueDateTo) params.set('to', filters.dueDateTo);

    setSearchParams(params, { replace: true });
  }, [filters, viewMode]);
}
