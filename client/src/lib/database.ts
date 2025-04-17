import { 
  collection,
  doc,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  serverTimestamp,
  DocumentData,
  onSnapshot,
  where
} from "firebase/firestore";
import { db } from "./firebase";
import { KanbanBoard, KanbanColumn, KanbanTask } from "@shared/schema";

// Column Operations
export const createColumn = async (title: string, order: number): Promise<string> => {
  try {
    const columnsRef = collection(db, "columns");
    const columnData: Omit<KanbanColumn, "id"> = {
      title,
      order
    };

    const docRef = await addDoc(columnsRef, columnData);
    return docRef.id;
  } catch (error) {
    console.error("Error creating column:", error);
    throw error;
  }
};

export const updateColumn = async (columnId: string, columnData: Partial<KanbanColumn>): Promise<void> => {
  try {
    const columnRef = doc(db, "columns", columnId);
    await updateDoc(columnRef, columnData);
  } catch (error) {
    console.error("Error updating column:", error);
    throw error;
  }
};

export const deleteColumn = async (columnId: string): Promise<void> => {
  try {
    // First, delete all tasks in this column
    const tasksRef = collection(db, "tasks");
    const tasksSnapshot = await getDocs(tasksRef);

    const deletePromises = tasksSnapshot.docs
      .filter(doc => doc.data().columnId === columnId)
      .map(doc => deleteDoc(doc.ref));

    if (deletePromises.length > 0) {
      await Promise.all(deletePromises);
    }

    // Then delete the column
    const columnRef = doc(db, "columns", columnId);
    await deleteDoc(columnRef);
  } catch (error) {
    console.error("Error deleting column:", error);
    throw error;
  }
};

// Task Operations
export const createTask = async (taskData: Omit<KanbanTask, "id" | "createdAt">): Promise<string> => {
  try {
    const tasksRef = collection(db, "tasks");
    const fullTaskData = {
      ...taskData,
      createdAt: serverTimestamp()
    };

    const docRef = await addDoc(tasksRef, fullTaskData);
    return docRef.id;
  } catch (error) {
    console.error("Error creating task:", error);
    throw error;
  }
};

export const updateTask = async (taskId: string, taskData: Partial<KanbanTask>): Promise<void> => {
  try {
    const taskRef = doc(db, "tasks", taskId);
    await updateDoc(taskRef, taskData);
  } catch (error) {
    console.error("Error updating task:", error);
    throw error;
  }
};

export const deleteTask = async (taskId: string): Promise<void> => {
  try {
    const taskRef = doc(db, "tasks", taskId);
    await deleteDoc(taskRef);
  } catch (error) {
    console.error("Error deleting task:", error);
    throw error;
  }
};

export const moveTask = async (taskId: string, targetColumnId: string, newOrder: number): Promise<void> => {
  try {
    const taskRef = doc(db, "tasks", taskId);
    await updateDoc(taskRef, {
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
    const columnsRef = collection(db, "columns");
    const tasksRef = collection(db, "tasks");

    const [columnsSnapshot, tasksSnapshot] = await Promise.all([
      getDocs(query(columnsRef, orderBy("order"))),
      getDocs(query(tasksRef, orderBy("order")))
    ]);

    const columns = columnsSnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as KanbanColumn[];

    const tasks = tasksSnapshot.docs.map(doc => {
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        createdAt: data.createdAt?.toDate() || new Date()
      };
    }) as KanbanTask[];

    return { 
      columns: columns.reduce((acc, column) => {
        acc[column.id] = column;
        return acc;
      }, {} as Record<string, KanbanColumn>),
      tasks: tasks.reduce((acc, task) => {
        acc[task.id] = task;
        return acc;
      }, {} as Record<string, KanbanTask>)
    };
  } catch (error) {
    console.error("Error getting board:", error);
    throw error;
  }
};

// Realtime listeners for Firestore using onSnapshot

export const subscribeToBoard = (
  callback: (board: KanbanBoard) => void
): (() => void) => {
  try {
    const columnsRef = collection(db, "columns");
    const tasksRef = collection(db, "tasks");
    
    // Subscribe to columns collection
    const columnsUnsubscribe = onSnapshot(
      query(columnsRef, orderBy("order")),
      (columnsSnapshot) => {
        // Subscribe to tasks collection
        const tasksUnsubscribe = onSnapshot(
          query(tasksRef, orderBy("order")),
          (tasksSnapshot) => {
            const columns = columnsSnapshot.docs.map(doc => ({
              id: doc.id,
              ...doc.data()
            })) as KanbanColumn[];
  
            const tasks = tasksSnapshot.docs.map(doc => {
              const data = doc.data();
              // Convert Firestore Timestamp to JavaScript Date
              return {
                id: doc.id,
                ...data,
                createdAt: data.createdAt?.toDate() || new Date()
              };
            }) as KanbanTask[];
  
            callback({ 
              columns: columns.reduce((acc, column) => {
                acc[column.id] = column;
                return acc;
              }, {} as Record<string, KanbanColumn>),
              tasks: tasks.reduce((acc, task) => {
                acc[task.id] = task;
                return acc;
              }, {} as Record<string, KanbanTask>)
            });
          },
          (error) => {
            console.error("Error subscribing to tasks:", error);
          }
        );
        
        // Return a combined unsubscribe function
        return () => {
          columnsUnsubscribe();
          tasksUnsubscribe();
        };
      },
      (error) => {
        console.error("Error subscribing to columns:", error);
        return () => {};
      }
    );
    
    return columnsUnsubscribe;
  } catch (error) {
    console.error("Error setting up board subscription:", error);
    return () => {};
  }
};