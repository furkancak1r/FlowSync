import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { KanbanBoard, KanbanColumn, KanbanTask } from "@shared/schema";
import { subscribeToBoard, createTask, updateTask, deleteTask, createColumn, updateColumn, deleteColumn, moveTask } from "@/lib/database";
import { useToast } from "@/hooks/use-toast";
import { useOnlineStatus } from "@/hooks/useOnlineStatus";
import { auth } from "@/lib/firebase";

type KanbanContextType = {
  board: KanbanBoard;
  loading: boolean;
  error: Error | null;
  columnTasks: Record<string, KanbanTask[]>;
  addTask: (task: Omit<KanbanTask, "id" | "createdAt">) => Promise<string>;
  updateTaskItem: (taskId: string, taskData: Partial<KanbanTask>) => Promise<void>;
  removeTask: (taskId: string) => Promise<void>;
  addColumn: (title: string) => Promise<string>;
  updateColumnItem: (columnId: string, columnData: Partial<KanbanColumn>) => Promise<void>;
  removeColumn: (columnId: string) => Promise<void>;
  moveTaskItem: (taskId: string, sourceColumnId: string, destinationColumnId: string, newOrder: number) => Promise<void>;
  isOnline: boolean;
  pendingActions: PendingAction[];
};

type PendingAction = {
  id: string;
  type: 'addTask' | 'updateTask' | 'deleteTask' | 'addColumn' | 'updateColumn' | 'deleteColumn' | 'moveTask';
  payload: any;
};

const KanbanContext = createContext<KanbanContextType | undefined>(undefined);

type KanbanProviderProps = {
  children: ReactNode;
};

const initialBoard: KanbanBoard = {
  columns: {},
  tasks: {}
};

export const KanbanProvider = ({ children }: KanbanProviderProps) => {
  const [board, setBoard] = useState<KanbanBoard>(initialBoard);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [pendingActions, setPendingActions] = useState<PendingAction[]>([]);
  const [user, setUser] = useState(auth.currentUser);
  const { toast } = useToast();
  const isOnline = useOnlineStatus();
  
  // Listen for auth state changes
  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(currentUser => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  // Helper function to create initial columns
  const createInitialColumns = async () => {
    try {
      // Check if there are no columns
      if (Object.keys(board.columns).length === 0) {
        console.log("Creating initial columns...");
        
        // Create the three default columns in sequence
        await createColumn("To Do", 0);
        await createColumn("In Progress", 1);
        await createColumn("Done", 2);
        
        toast({
          title: "Board initialized",
          description: "Default columns have been created.",
          variant: "default"
        });
      }
    } catch (error) {
      console.error("Error creating initial columns:", error);
      toast({
        title: "Error",
        description: "Failed to create initial columns.",
        variant: "destructive"
      });
    }
  };

  // Initialize and subscribe to board updates
  useEffect(() => {
    if (!user) return;

    setLoading(true);
    
    const unsubscribe = subscribeToBoard((updatedBoard: KanbanBoard) => {
      setBoard(updatedBoard);
      setLoading(false);
      
      // Check if we need to create initial columns
      if (Object.keys(updatedBoard.columns).length === 0) {
        createInitialColumns();
      }
    });

    return () => unsubscribe();
  }, [user]);  // eslint-disable-line react-hooks/exhaustive-deps
  // We're intentionally not including all dependencies to avoid infinite loops

  // Process pending actions when online
  useEffect(() => {
    if (isOnline && pendingActions.length > 0) {
      const processPendingActions = async () => {
        const actionsToProcess = [...pendingActions];
        
        for (const action of actionsToProcess) {
          try {
            switch (action.type) {
              case 'addTask':
                await createTask(action.payload);
                break;
              case 'updateTask':
                await updateTask(action.payload.id, action.payload.data);
                break;
              case 'deleteTask':
                await deleteTask(action.payload);
                break;
              case 'addColumn':
                await createColumn(action.payload.title, action.payload.order);
                break;
              case 'updateColumn':
                await updateColumn(action.payload.id, action.payload.data);
                break;
              case 'deleteColumn':
                await deleteColumn(action.payload);
                break;
              case 'moveTask':
                await moveTask(action.payload.taskId, action.payload.columnId, action.payload.order);
                break;
            }
            
            // Remove processed action
            setPendingActions(prev => prev.filter(item => item.id !== action.id));
          } catch (error) {
            console.error(`Failed to process pending action: ${action.type}`, error);
          }
        }
        
        toast({
          title: "Changes synchronized",
          description: "Your offline changes have been synced.",
          variant: "default",
        });
      };
      
      processPendingActions();
    }
  }, [isOnline, pendingActions, toast]);

  // Compute an array of tasks for each column
  const columnTasks: Record<string, KanbanTask[]> = Object.values(board.columns).reduce((acc, column) => {
    acc[column.id] = Object.values(board.tasks)
      .filter(task => task.columnId === column.id)
      .sort((a, b) => a.order - b.order);
    return acc;
  }, {} as Record<string, KanbanTask[]>);

  // Action handlers with offline support
  const addTask = async (taskData: Omit<KanbanTask, "id" | "createdAt">): Promise<string> => {
    const tempId = `temp-${Date.now()}`;
    
    // Optimistic update
    const newTask: KanbanTask = {
      ...taskData,
      id: tempId,
      createdAt: new Date()
    };
    
    setBoard(prev => ({
      ...prev,
      tasks: {
        ...prev.tasks,
        [tempId]: newTask
      }
    }));

    try {
      if (!isOnline) {
        // Queue for later
        setPendingActions(prev => [
          ...prev,
          { id: tempId, type: 'addTask', payload: taskData }
        ]);
        return tempId;
      }

      // Online - perform the operation immediately
      const taskId = await createTask(taskData);
      return taskId;
    } catch (err) {
      console.error("Error adding task:", err);
      // Revert optimistic update
      setBoard(prev => {
        const { [tempId]: _, ...restTasks } = prev.tasks;
        return {
          ...prev,
          tasks: restTasks
        };
      });
      throw err;
    }
  };

  const updateTaskItem = async (taskId: string, taskData: Partial<KanbanTask>): Promise<void> => {
    // Optimistic update
    setBoard(prev => ({
      ...prev,
      tasks: {
        ...prev.tasks,
        [taskId]: {
          ...prev.tasks[taskId],
          ...taskData
        }
      }
    }));

    try {
      if (!isOnline) {
        // Queue for later
        setPendingActions(prev => [
          ...prev,
          { id: `update-${taskId}-${Date.now()}`, type: 'updateTask', payload: { id: taskId, data: taskData } }
        ]);
        return;
      }

      await updateTask(taskId, taskData);
    } catch (err) {
      console.error("Error updating task:", err);
      // Revert optimistic update if it's a real task (not a temp one)
      if (!taskId.startsWith('temp-')) {
        const originalTask = board.tasks[taskId];
        setBoard(prev => ({
          ...prev,
          tasks: {
            ...prev.tasks,
            [taskId]: originalTask
          }
        }));
      }
      throw err;
    }
  };

  const removeTask = async (taskId: string): Promise<void> => {
    // Store task in case we need to revert
    const taskToDelete = board.tasks[taskId];

    // Optimistic update
    setBoard(prev => {
      const { [taskId]: _, ...restTasks } = prev.tasks;
      return {
        ...prev,
        tasks: restTasks
      };
    });

    try {
      if (!isOnline) {
        // Queue for later
        setPendingActions(prev => [
          ...prev,
          { id: `delete-${taskId}-${Date.now()}`, type: 'deleteTask', payload: taskId }
        ]);
        return;
      }

      await deleteTask(taskId);
    } catch (err) {
      console.error("Error deleting task:", err);
      // Revert optimistic update
      setBoard(prev => ({
        ...prev,
        tasks: {
          ...prev.tasks,
          [taskId]: taskToDelete
        }
      }));
      throw err;
    }
  };

  const addColumn = async (title: string): Promise<string> => {
    const columnsCount = Object.keys(board.columns).length;
    const tempId = `temp-col-${Date.now()}`;
    
    // Optimistic update
    const newColumn: KanbanColumn = {
      id: tempId,
      title,
      order: columnsCount
    };
    
    setBoard(prev => ({
      ...prev,
      columns: {
        ...prev.columns,
        [tempId]: newColumn
      }
    }));

    try {
      if (!isOnline) {
        // Queue for later
        setPendingActions(prev => [
          ...prev,
          { id: tempId, type: 'addColumn', payload: { title, order: columnsCount } }
        ]);
        return tempId;
      }

      const columnId = await createColumn(title, columnsCount);
      return columnId;
    } catch (err) {
      console.error("Error adding column:", err);
      // Revert optimistic update
      setBoard(prev => {
        const { [tempId]: _, ...restColumns } = prev.columns;
        return {
          ...prev,
          columns: restColumns
        };
      });
      throw err;
    }
  };

  const updateColumnItem = async (columnId: string, columnData: Partial<KanbanColumn>): Promise<void> => {
    // Optimistic update
    setBoard(prev => ({
      ...prev,
      columns: {
        ...prev.columns,
        [columnId]: {
          ...prev.columns[columnId],
          ...columnData
        }
      }
    }));

    try {
      if (!isOnline) {
        // Queue for later
        setPendingActions(prev => [
          ...prev,
          { id: `update-col-${columnId}-${Date.now()}`, type: 'updateColumn', payload: { id: columnId, data: columnData } }
        ]);
        return;
      }

      await updateColumn(columnId, columnData);
    } catch (err) {
      console.error("Error updating column:", err);
      // Revert optimistic update
      const originalColumn = board.columns[columnId];
      setBoard(prev => ({
        ...prev,
        columns: {
          ...prev.columns,
          [columnId]: originalColumn
        }
      }));
      throw err;
    }
  };

  const removeColumn = async (columnId: string): Promise<void> => {
    // Store column in case we need to revert
    const columnToDelete = board.columns[columnId];
    const tasksToDelete = Object.values(board.tasks).filter(task => task.columnId === columnId);

    // Optimistic update
    setBoard(prev => {
      const { [columnId]: _, ...restColumns } = prev.columns;
      const filteredTasks = Object.fromEntries(
        Object.entries(prev.tasks).filter(([_, task]) => task.columnId !== columnId)
      );
      
      return {
        columns: restColumns,
        tasks: filteredTasks
      };
    });

    try {
      if (!isOnline) {
        // Queue for later
        setPendingActions(prev => [
          ...prev,
          { id: `delete-col-${columnId}-${Date.now()}`, type: 'deleteColumn', payload: columnId }
        ]);
        return;
      }

      await deleteColumn(columnId);
    } catch (err) {
      console.error("Error deleting column:", err);
      // Revert optimistic update
      setBoard(prev => {
        const updatedTasks = { ...prev.tasks };
        tasksToDelete.forEach(task => {
          updatedTasks[task.id] = task;
        });
        
        return {
          ...prev,
          columns: {
            ...prev.columns,
            [columnId]: columnToDelete
          },
          tasks: updatedTasks
        };
      });
      throw err;
    }
  };

  const moveTaskItem = async (
    taskId: string,
    sourceColumnId: string,
    destinationColumnId: string,
    newOrder: number
  ): Promise<void> => {
    // Store original task data for potential revert
    const originalTask = { ...board.tasks[taskId] };

    // Optimistic update
    setBoard(prev => {
      const updatedTasks = { ...prev.tasks };
      
      // Update the moved task
      updatedTasks[taskId] = {
        ...updatedTasks[taskId],
        columnId: destinationColumnId,
        order: newOrder
      };
      
      // Update order of other tasks in destination column
      Object.values(updatedTasks)
        .filter(task => 
          task.id !== taskId && 
          task.columnId === destinationColumnId && 
          task.order >= newOrder
        )
        .forEach(task => {
          updatedTasks[task.id] = {
            ...task,
            order: task.order + 1
          };
        });
      
      return {
        ...prev,
        tasks: updatedTasks
      };
    });

    try {
      if (!isOnline) {
        // Queue for later
        setPendingActions(prev => [
          ...prev,
          { 
            id: `move-${taskId}-${Date.now()}`, 
            type: 'moveTask', 
            payload: { 
              taskId, 
              columnId: destinationColumnId, 
              order: newOrder 
            } 
          }
        ]);
        return;
      }

      await moveTask(taskId, destinationColumnId, newOrder);
    } catch (err) {
      console.error("Error moving task:", err);
      // Revert optimistic update
      setBoard(prev => ({
        ...prev,
        tasks: {
          ...prev.tasks,
          [taskId]: originalTask
        }
      }));
      throw err;
    }
  };

  const value = {
    board,
    loading,
    error,
    columnTasks,
    addTask,
    updateTaskItem,
    removeTask,
    addColumn,
    updateColumnItem,
    removeColumn,
    moveTaskItem,
    isOnline,
    pendingActions
  };

  return <KanbanContext.Provider value={value}>{children}</KanbanContext.Provider>;
};

export const useKanban = () => {
  const context = useContext(KanbanContext);
  if (context === undefined) {
    throw new Error("useKanban must be used within a KanbanProvider");
  }
  return context;
};
