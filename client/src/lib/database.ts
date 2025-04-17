import { ref, set, get, remove, update, onValue, off, push, serverTimestamp, DatabaseReference } from "firebase/database";
import { database } from "./firebase";
import { KanbanBoard, KanbanColumn, KanbanTask } from "@shared/schema";

// Column Operations
export const createColumn = async (title: string, order: number): Promise<string> => {
  try {
    const columnsRef = ref(database, "columns");
    const newColumnRef = push(columnsRef);
    
    const columnData: Omit<KanbanColumn, "id"> = {
      title,
      order
    };
    
    await set(newColumnRef, columnData);
    return newColumnRef.key as string;
  } catch (error) {
    console.error("Error creating column:", error);
    throw error;
  }
};

export const updateColumn = async (columnId: string, columnData: Partial<KanbanColumn>): Promise<void> => {
  try {
    const columnRef = ref(database, `columns/${columnId}`);
    await update(columnRef, columnData);
  } catch (error) {
    console.error("Error updating column:", error);
    throw error;
  }
};

export const deleteColumn = async (columnId: string): Promise<void> => {
  try {
    // First, delete all tasks in this column
    const tasksRef = ref(database, "tasks");
    const tasksSnapshot = await get(tasksRef);
    
    if (tasksSnapshot.exists()) {
      const tasks = tasksSnapshot.val();
      const deletePromises = Object.entries(tasks)
        .filter(([_, task]: [string, any]) => task.columnId === columnId)
        .map(([taskId]) => remove(ref(database, `tasks/${taskId}`)));
      
      if (deletePromises.length > 0) {
        await Promise.all(deletePromises);
      }
    }
    
    // Then delete the column
    const columnRef = ref(database, `columns/${columnId}`);
    await remove(columnRef);
  } catch (error) {
    console.error("Error deleting column:", error);
    throw error;
  }
};

// Task Operations
export const createTask = async (taskData: Omit<KanbanTask, "id" | "createdAt">): Promise<string> => {
  try {
    const tasksRef = ref(database, "tasks");
    const newTaskRef = push(tasksRef);
    
    const fullTaskData = {
      ...taskData,
      createdAt: serverTimestamp()
    };
    
    await set(newTaskRef, fullTaskData);
    return newTaskRef.key as string;
  } catch (error) {
    console.error("Error creating task:", error);
    throw error;
  }
};

export const updateTask = async (taskId: string, taskData: Partial<KanbanTask>): Promise<void> => {
  try {
    const taskRef = ref(database, `tasks/${taskId}`);
    await update(taskRef, taskData);
  } catch (error) {
    console.error("Error updating task:", error);
    throw error;
  }
};

export const deleteTask = async (taskId: string): Promise<void> => {
  try {
    const taskRef = ref(database, `tasks/${taskId}`);
    await remove(taskRef);
  } catch (error) {
    console.error("Error deleting task:", error);
    throw error;
  }
};

export const moveTask = async (taskId: string, targetColumnId: string, newOrder: number): Promise<void> => {
  try {
    const taskRef = ref(database, `tasks/${taskId}`);
    await update(taskRef, {
      columnId: targetColumnId,
      order: newOrder
    });
  } catch (error) {
    console.error("Error moving task:", error);
    throw error;
  }
};

// Board Operations
export const getBoard = async (): Promise<KanbanBoard> => {
  try {
    const columnsRef = ref(database, "columns");
    const tasksRef = ref(database, "tasks");
    
    const [columnsSnapshot, tasksSnapshot] = await Promise.all([
      get(columnsRef),
      get(tasksRef)
    ]);
    
    const columns: Record<string, KanbanColumn> = {};
    const tasks: Record<string, KanbanTask> = {};
    
    if (columnsSnapshot.exists()) {
      // Convert Firebase data to our schema
      const columnsData = columnsSnapshot.val();
      Object.entries(columnsData).forEach(([key, value]: [string, any]) => {
        columns[key] = {
          id: key,
          ...value
        };
      });
    } else {
      // Create default columns if none exist
      const defaultColumns = [
        { title: "To Do", order: 0 },
        { title: "In Progress", order: 1 },
        { title: "Done", order: 2 }
      ];
      
      for (const column of defaultColumns) {
        const newColumnId = await createColumn(column.title, column.order);
        columns[newColumnId] = {
          id: newColumnId,
          ...column
        };
      }
    }
    
    if (tasksSnapshot.exists()) {
      const tasksData = tasksSnapshot.val();
      Object.entries(tasksData).forEach(([key, value]: [string, any]) => {
        tasks[key] = {
          id: key,
          ...value,
          createdAt: value.createdAt ? new Date(value.createdAt) : new Date()
        };
      });
    }
    
    return { columns, tasks };
  } catch (error) {
    console.error("Error fetching board:", error);
    throw error;
  }
};

// Realtime listeners
export const subscribeToBoard = (
  callback: (board: KanbanBoard) => void
): (() => void) => {
  const columnsRef = ref(database, "columns");
  const tasksRef = ref(database, "tasks");
  
  const handleBoardUpdate = async () => {
    try {
      const board = await getBoard();
      callback(board);
    } catch (error) {
      console.error("Error in board subscription:", error);
    }
  };
  
  onValue(columnsRef, handleBoardUpdate);
  onValue(tasksRef, handleBoardUpdate);
  
  // Return a cleanup function
  return () => {
    off(columnsRef);
    off(tasksRef);
  };
};
