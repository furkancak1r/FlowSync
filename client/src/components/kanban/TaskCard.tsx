import { useState } from "react";
import { DraggableProvided, DraggableStateSnapshot } from "react-beautiful-dnd";
import { KanbanTask } from "@shared/schema";
import { MoreVertical, Edit, Trash } from "lucide-react";
import { useKanban } from "@/context/KanbanContext";
import { motion } from "framer-motion";

interface TaskCardProps {
  task: KanbanTask;
  provided: DraggableProvided;
  snapshot: DraggableStateSnapshot;
  onEdit: () => void;
  onDelete: (task: KanbanTask, confirmFn: () => Promise<void>) => void;
}

export default function TaskCard({
  task,
  provided,
  snapshot,
  onEdit,
  onDelete
}: TaskCardProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const { removeTask } = useKanban();
  
  const handleMenuToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    setMenuOpen(!menuOpen);
  };
  
  const handleClickOutside = () => {
    if (menuOpen) setMenuOpen(false);
  };
  
  const handleEdit = (e: React.MouseEvent) => {
    e.stopPropagation();
    setMenuOpen(false);
    onEdit();
  };
  
  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    setMenuOpen(false);
    onDelete(task, async () => {
      await removeTask(task.id);
    });
  };

  // Get category badge color
  const getCategoryColor = (category?: string) => {
    switch (category) {
      case 'Design':
        return 'bg-blue-100 text-blue-800';
      case 'Frontend':
        return 'bg-green-100 text-green-800';
      case 'Backend':
        return 'bg-purple-100 text-purple-800';
      case 'Research':
        return 'bg-yellow-100 text-yellow-800';
      case 'Setup':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };
  
  return (
    <div
      ref={provided.innerRef}
      {...provided.draggableProps}
      {...provided.dragHandleProps}
      onClick={handleClickOutside}
      className={`task-card ${snapshot.isDragging ? 'card-dragging' : ''}`}
      style={{
        ...provided.draggableProps.style,
      }}
    >
      <div className="flex justify-between items-start">
        <h3 className="text-sm font-medium text-gray-900">{task.title}</h3>
        <div className="dropdown relative">
          <button
            className="p-1 rounded-full text-gray-500 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
            onClick={handleMenuToggle}
          >
            <MoreVertical className="h-4 w-4" />
          </button>
          
          {menuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-50 border border-gray-200"
            >
              <button
                className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                onClick={handleEdit}
              >
                <div className="flex items-center">
                  <Edit className="h-4 w-4 mr-2" />
                  Edit
                </div>
              </button>
              <button
                className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-100"
                onClick={handleDelete}
              >
                <div className="flex items-center">
                  <Trash className="h-4 w-4 mr-2" />
                  Delete
                </div>
              </button>
            </motion.div>
          )}
        </div>
      </div>
      
      {task.description && (
        <p className="mt-2 text-sm text-gray-600">{task.description}</p>
      )}
      
      <div className="mt-3 flex items-center justify-between">
        {task.category && (
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getCategoryColor(task.category)}`}>
            {task.category}
          </span>
        )}
        
        {task.assigneeId && (
          <div className="flex -space-x-1">
            <div className="h-6 w-6 rounded-full ring-2 ring-white bg-gray-200 flex items-center justify-center text-xs text-gray-600 font-medium">
              {task.assigneeId.slice(0, 2).toUpperCase()}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
