import { useState } from "react";
import { DraggableProvided, DraggableStateSnapshot } from "react-beautiful-dnd";
import { KanbanTask } from "@shared/schema";
import { MoreVertical, Edit, Trash } from "lucide-react";
import { useKanban } from "@/context/KanbanContext";
import { motion } from "framer-motion";
import { createPortal } from "react-dom";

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

  // Get category badge color and glow
  const getCategoryColor = (category?: string) => {
    switch (category) {
      case 'Design':
        return {
          bg: 'bg-blue-900/40 border border-blue-600/30',
          text: 'text-blue-300',
          glow: 'shadow-[0_0_10px_rgba(37,99,235,0.5)]'
        };
      case 'Frontend':
        return {
          bg: 'bg-green-900/40 border border-green-600/30',
          text: 'text-green-300',
          glow: 'shadow-[0_0_10px_rgba(34,197,94,0.5)]'
        };
      case 'Backend':
        return {
          bg: 'bg-purple-900/40 border border-purple-600/30',
          text: 'text-purple-300',
          glow: 'shadow-[0_0_10px_rgba(147,51,234,0.5)]'
        };
      case 'Research':
        return {
          bg: 'bg-yellow-900/40 border border-yellow-600/30',
          text: 'text-yellow-300',
          glow: 'shadow-[0_0_10px_rgba(234,179,8,0.5)]'
        };
      case 'Setup':
        return {
          bg: 'bg-gray-900/40 border border-gray-600/30',
          text: 'text-gray-300',
          glow: 'shadow-[0_0_10px_rgba(107,114,128,0.5)]'
        };
      default:
        return {
          bg: 'bg-gray-900/40 border border-gray-600/30',
          text: 'text-gray-300',
          glow: 'shadow-[0_0_10px_rgba(107,114,128,0.5)]'
        };
    }
  };
  
  const categoryStyles = task.category ? getCategoryColor(task.category) : { bg: '', text: '', glow: '' };
  const [hovered, setHovered] = useState(false);

  const card = (
    <div
      ref={provided.innerRef}
      {...provided.draggableProps}
      {...provided.dragHandleProps}
      onClick={handleClickOutside}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={`task-card gradient-border ${snapshot.isDragging ? 'card-dragging' : ''} ${hovered ? categoryStyles.glow : ''}`}
      style={{
        ...provided.draggableProps.style,
        transition: snapshot.isDragging 
          ? 'transform 0.01s linear' 
          : 'all 0.3s ease-in-out',
        ...(snapshot.isDragging && {
          transformOrigin: 'center center',
          position: 'relative',
        })
      }}
    >
      <div className="flex justify-between items-start">
        <h3 className="text-sm font-medium text-white glow-text">{task.title}</h3>
        <div className="dropdown relative">
          <button
            className="p-1 rounded-full text-purple-300 hover:bg-purple-800/40 hover:text-white transition-colors focus:outline-none"
            onClick={handleMenuToggle}
          >
            <MoreVertical className="h-4 w-4" />
          </button>
          
          {menuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="absolute right-0 mt-2 w-48 bg-gray-900/95 backdrop-blur-sm rounded-md shadow-lg py-1 z-50 border border-purple-800/30"
            >
              <button
                className="block w-full text-left px-4 py-2 text-sm text-purple-200 hover:bg-purple-800/30"
                onClick={handleEdit}
              >
                <div className="flex items-center">
                  <Edit className="h-4 w-4 mr-2" />
                  Edit
                </div>
              </button>
              <button
                className="block w-full text-left px-4 py-2 text-sm text-red-400 hover:bg-purple-800/30"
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
        <p className="mt-2 text-sm text-gray-300/90">{task.description}</p>
      )}
      
      <div className="mt-3 flex items-center justify-between">
        {task.category && (
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${categoryStyles.bg} ${categoryStyles.text}`}>
            {task.category}
          </span>
        )}
        
        {task.assigneeId && (
          <div className="flex -space-x-1">
            <div className="h-6 w-6 rounded-full bg-purple-900/60 border border-purple-500/50 flex items-center justify-center text-xs text-purple-200 font-medium shadow-[0_0_10px_rgba(147,51,234,0.3)]">
              {task.assigneeId.slice(0, 2).toUpperCase()}
            </div>
          </div>
        )}
      </div>
    </div>
  );

  // Eğer sürükleniyorsa, portalla body'e render et
  if (snapshot.isDragging) {
    return createPortal(card, document.body);
  }
  return card;
}
