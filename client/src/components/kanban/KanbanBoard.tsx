import { useState } from "react";
import { DragDropContext, DropResult } from "react-beautiful-dnd";
import { useKanban } from "@/context/KanbanContext";
import { useAuth } from "@/context/AuthContext";
import KanbanColumn from "./KanbanColumn";
import TaskModal from "@/components/modals/TaskModal";
import ColumnModal from "@/components/modals/ColumnModal";
import ConfirmModal from "@/components/modals/ConfirmModal";
import { KanbanTask } from "@shared/schema";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

export default function KanbanBoard() {
  const { board, columnTasks, moveTaskItem, addColumn } = useKanban();
  const { userData } = useAuth();
  const { toast } = useToast();
  
  // State for modals
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [columnModalOpen, setColumnModalOpen] = useState(false);
  const [confirmModalOpen, setConfirmModalOpen] = useState(false);
  
  // State for modal data
  const [selectedTask, setSelectedTask] = useState<KanbanTask | null>(null);
  const [selectedColumnId, setSelectedColumnId] = useState<string | null>(null);
  const [confirmAction, setConfirmAction] = useState<(() => Promise<void>) | null>(null);
  const [confirmMessage, setConfirmMessage] = useState<string>("");
  const [confirmTitle, setConfirmTitle] = useState<string>("");
  
  // Handle drag and drop
  const onDragEnd = async (result: DropResult) => {
    const { source, destination, draggableId } = result;
    
    // Dropped outside of a droppable area
    if (!destination) return;
    
    // Dropped in the same position
    if (
      source.droppableId === destination.droppableId &&
      source.index === destination.index
    ) {
      return;
    }
    
    try {
      await moveTaskItem(
        draggableId,
        source.droppableId,
        destination.droppableId,
        destination.index
      );
      
      toast({
        title: "Task moved",
        description: "Task position updated successfully",
      });
    } catch (error) {
      console.error("Error moving task:", error);
      toast({
        title: "Error",
        description: "Failed to update task position",
        variant: "destructive",
      });
    }
  };
  
  // Open task modal for adding a new task
  const handleAddTask = (columnId: string) => {
    setSelectedTask(null);
    setSelectedColumnId(columnId);
    setTaskModalOpen(true);
  };
  
  // Open task modal for editing an existing task
  const handleEditTask = (task: KanbanTask) => {
    setSelectedTask(task);
    setSelectedColumnId(task.columnId);
    setTaskModalOpen(true);
  };
  
  // Open column modal for editing a column
  const handleEditColumn = (columnId: string) => {
    setSelectedColumnId(columnId);
    setColumnModalOpen(true);
  };
  
  // Setup confirm modal for deleting a task
  const handleDeleteTask = (task: KanbanTask, onConfirm: () => Promise<void>) => {
    setConfirmTitle("Delete Task");
    setConfirmMessage("Are you sure you want to delete this task? This action cannot be undone.");
    setConfirmAction(() => onConfirm);
    setConfirmModalOpen(true);
  };
  
  // Setup confirm modal for deleting a column
  const handleDeleteColumn = (columnId: string, onConfirm: () => Promise<void>) => {
    setConfirmTitle("Delete Column");
    setConfirmMessage("Are you sure you want to delete this column and all its tasks? This action cannot be undone.");
    setConfirmAction(() => onConfirm);
    setConfirmModalOpen(true);
  };

  // Add a new column
  const handleAddColumn = async () => {
    try {
      await addColumn("New Column");
      toast({
        title: "Column added",
        description: "New column has been created successfully",
      });
    } catch (error) {
      console.error("Error adding column:", error);
      toast({
        title: "Error",
        description: "Failed to create new column",
        variant: "destructive",
      });
    }
  };
  
  return (
    <>
      <DragDropContext onDragEnd={onDragEnd}>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 h-full pb-6" style={{ overflow: 'visible' }}>
          {Object.values(board.columns)
            .sort((a, b) => a.order - b.order)
            .map((column) => (
              <KanbanColumn
                key={column.id}
                column={column}
                tasks={columnTasks[column.id] || []}
                onAddTask={() => handleAddTask(column.id)}
                onEditTask={handleEditTask}
                onDeleteTask={handleDeleteTask}
                onEditColumn={() => handleEditColumn(column.id)}
                onDeleteColumn={handleDeleteColumn}
                isManager={userData?.isManager || false}
              />
            ))}
          
          {userData?.isManager && (
            <div 
              className="flex items-center justify-center h-full min-h-[200px] bg-gray-900/40 backdrop-blur-sm border-2 border-dashed border-purple-800/40 rounded-xl animate-pulse-glow"
            >
              <Button 
                variant="outline" 
                className="glow-button flex items-center space-x-2"
                onClick={handleAddColumn}
              >
                <Plus className="h-5 w-5" />
                <span>Add Column</span>
              </Button>
            </div>
          )}
        </div>
      </DragDropContext>
      
      {/* Floating action button for mobile */}
      <div className="fixed right-6 bottom-6 md:hidden">
        <Button
          size="lg"
          className="h-14 w-14 rounded-full glow-button flex items-center justify-center animate-pulse-glow"
          onClick={() => handleAddTask(Object.values(board.columns)[0]?.id || "")}
        >
          <Plus className="h-6 w-6" />
        </Button>
      </div>
      
      {/* Modals */}
      <TaskModal
        open={taskModalOpen}
        onClose={() => setTaskModalOpen(false)}
        task={selectedTask}
        columnId={selectedColumnId}
      />
      
      <ColumnModal
        open={columnModalOpen}
        onClose={() => setColumnModalOpen(false)}
        columnId={selectedColumnId}
      />
      
      <ConfirmModal
        open={confirmModalOpen}
        onClose={() => setConfirmModalOpen(false)}
        onConfirm={confirmAction}
        title={confirmTitle}
        message={confirmMessage}
      />
    </>
  );
}
