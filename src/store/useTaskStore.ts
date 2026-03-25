import { create } from 'zustand';
import { Task, Status, ViewMode, SortField, SortDirection, Filters, CollaborationUser, PRIORITY_ORDER } from '@/types/task';
import { generateTasks, USERS } from '@/data/seed';

interface TaskStore {
  tasks: Task[];
  viewMode: ViewMode;
  sortField: SortField;
  sortDirection: SortDirection;
  filters: Filters;
  collaborators: CollaborationUser[];

  setViewMode: (mode: ViewMode) => void;
  updateTaskStatus: (taskId: string, status: Status) => void;
  setSort: (field: SortField) => void;
  setFilters: (filters: Partial<Filters>) => void;
  clearFilters: () => void;
  setCollaborators: (collaborators: CollaborationUser[]) => void;

  getFilteredTasks: () => Task[];
  getSortedTasks: () => Task[];
  getTasksByStatus: (status: Status) => Task[];
}

const emptyFilters: Filters = {
  status: [],
  priority: [],
  assignee: [],
  dueDateFrom: '',
  dueDateTo: '',
};

export const useTaskStore = create<TaskStore>((set, get) => ({
  tasks: generateTasks(500),
  viewMode: 'kanban',
  sortField: 'dueDate',
  sortDirection: 'asc',
  filters: { ...emptyFilters },
  collaborators: [],

  setViewMode: (mode) => set({ viewMode: mode }),

  updateTaskStatus: (taskId, status) =>
    set((state) => ({
      tasks: state.tasks.map((t) => (t.id === taskId ? { ...t, status } : t)),
    })),

  setSort: (field) =>
    set((state) => ({
      sortField: field,
      sortDirection: state.sortField === field && state.sortDirection === 'asc' ? 'desc' : 'asc',
    })),

  setFilters: (partial) =>
    set((state) => ({ filters: { ...state.filters, ...partial } })),

  clearFilters: () => set({ filters: { ...emptyFilters } }),

  setCollaborators: (collaborators) => set({ collaborators }),

  getFilteredTasks: () => {
    const { tasks, filters } = get();
    return tasks.filter((t) => {
      if (filters.status.length && !filters.status.includes(t.status)) return false;
      if (filters.priority.length && !filters.priority.includes(t.priority)) return false;
      if (filters.assignee.length && !filters.assignee.includes(t.assignee.id)) return false;
      if (filters.dueDateFrom && t.dueDate < filters.dueDateFrom) return false;
      if (filters.dueDateTo && t.dueDate > filters.dueDateTo) return false;
      return true;
    });
  },

  getSortedTasks: () => {
    const { sortField, sortDirection } = get();
    const filtered = get().getFilteredTasks();
    const dir = sortDirection === 'asc' ? 1 : -1;

    return [...filtered].sort((a, b) => {
      if (sortField === 'title') return dir * a.title.localeCompare(b.title);
      if (sortField === 'priority')
        return dir * (PRIORITY_ORDER.indexOf(a.priority) - PRIORITY_ORDER.indexOf(b.priority));
      if (sortField === 'dueDate') return dir * a.dueDate.localeCompare(b.dueDate);
      return 0;
    });
  },

  getTasksByStatus: (status) => {
    return get().getFilteredTasks().filter((t) => t.status === status);
  },
}));
