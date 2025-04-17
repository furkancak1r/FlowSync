import { Droppable, Draggable } from "react-beautiful-dnd";
import { KanbanColumn as ColumnType, KanbanTask } from "@shared/schema";
import TaskCard from "./TaskCard";
import { Button } from "@/components/ui/button";
import { Plus, Edit, Trash } from "lucide-react";
import { useKanban } from "@/context/KanbanContext";

interface KanbanColumnProps {
  column: ColumnType;
  tasks: KanbanTask[];
  onAddTask: () => void;
  onEditTask: (task: KanbanTask) => void;
  onDeleteTask: (task: KanbanTask, confirmFn: () => Promise<void>) => void;
  onEditColumn: () => void;
  onDeleteColumn: (columnId: string, confirmFn: () => Promise<void>) => void;
  isManager: boolean;
}

export default function KanbanColumn({
  column,
  tasks,
  onAddTask,
  onEditTask,
  onDeleteTask,
  onEditColumn,
  onDeleteColumn,
  isManager
}: KanbanColumnProps) {
  const { removeColumn } = useKanban();
  
  const handleDeleteColumn = () => {
    onDeleteColumn(column.id, async () => {
      await removeColumn(column.id);
    });
  };
  
  return (
    <div className="kanban-column" data-column-id={column.id}>
      <div className="p-4 border-b border-gray-200 flex justify-between items-center">
        <div className="flex items-center">
          <h2 className="text-lg font-semibold text-gray-900">{column.title}</h2>
          <span className="ml-2 px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
            {tasks.length}
          </span>
        </div>
        
        {isManager && (
          <div className="flex space-x-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={onEditColumn}
              className="h-8 w-8 p-1 text-gray-500 hover:bg-gray-100"
            >
              <Edit className="h-5 w-5" />
              <span className="sr-only">Edit column</span>
            </Button>
            
            <Button
              variant="ghost"
              size="icon"
              onClick={handleDeleteColumn}
              className="h-8 w-8 p-1 text-gray-500 hover:bg-gray-100"
            >
              <Trash className="h-5 w-5" />
              <span className="sr-only">Delete column</span>
            </Button>
          </div>
        )}
      </div>
      
      <Droppable droppableId={column.id}>
        {(provided, snapshot) => (
          <div
            className={`flex-1 p-4 overflow-y-auto space-y-3 ${snapshot.isDraggingOver ? 'column-drop-active' : ''}`}
            ref={provided.innerRef}
            {...provided.droppableProps}
          >
            {tasks.map((task, index) => (
              <Draggable key={task.id} draggableId={task.id} index={index}>
                {(provided, snapshot) => (
                  <TaskCard
                    task={task}
                    provided={provided}
                    snapshot={snapshot}
                    onEdit={() => onEditTask(task)}
                    onDelete={onDeleteTask}
                  />
                )}
              </Draggable>
            ))}
            {provided.placeholder}
          </div>
        )}
      </Droppable>
      
      <div className="p-4 border-t border-gray-200">
        <Button
          variant="outline"
          className="w-full flex justify-center items-center"
          onClick={onAddTask}
        >
          <Plus className="h-5 w-5 mr-2 text-gray-400" />
          Add Task
        </Button>
      </div>
    </div>
  );
}
