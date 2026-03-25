import { useEffect, useRef } from 'react';
import { useTaskStore } from '@/store/useTaskStore';
import { CollaborationUser } from '@/types/task';
import { USERS } from '@/data/seed';

const SIMULATED_USERS = USERS.slice(0, 4);

export function useCollaboration() {
  const { tasks, setCollaborators } = useTaskStore();
  const collaboratorsRef = useRef<CollaborationUser[]>([]);

  useEffect(() => {
    if (tasks.length === 0) return;

    // Initialize simulated collaborators (some start offline)
    const initial: CollaborationUser[] = SIMULATED_USERS.map((user, i) => ({
      id: `collab-${i}`,
      user,
      viewingTaskId: i < 2 ? tasks[Math.floor(Math.random() * tasks.length)].id : null,
    }));
    collaboratorsRef.current = initial;
    setCollaborators([...initial]);

    // Simulate movement with staggered intervals
    const timers: NodeJS.Timeout[] = [];

    SIMULATED_USERS.forEach((_, i) => {
      const move = () => {
        const collabs = [...collaboratorsRef.current];
        
        // Randomly go offline or move to a new task
        const isOffline = Math.random() < 0.2; // 20% chance to go offline
        const randomTask = tasks[Math.floor(Math.random() * tasks.length)];
        
        collabs[i] = {
          ...collabs[i],
          viewingTaskId: isOffline ? null : randomTask.id,
        };
        
        collaboratorsRef.current = collabs;
        setCollaborators(collabs);
        
        // Schedule next move for this user
        const nextTimeout = 5000 + Math.random() * 10000;
        timers[i] = setTimeout(move, nextTimeout);
      };
      
      timers[i] = setTimeout(move, 2000 + Math.random() * 8000);
    });

    return () => timers.forEach(clearTimeout);
  }, [tasks.length]);
}
