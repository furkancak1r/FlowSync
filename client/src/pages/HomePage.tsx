import Header from "@/components/layout/Header";
import KanbanBoard from "@/components/kanban/KanbanBoard";
import ConnectionStatus from "@/components/common/ConnectionStatus";
import { useKanban } from "@/context/KanbanContext";

export default function HomePage() {
  const { loading } = useKanban();
  
  return (
    <div className="flex flex-col h-screen">
      <Header />
      
      <main className="flex-1 overflow-auto py-6 px-4 sm:px-6 lg:px-8">
        <div id="kanban-container" className="h-full">
          {loading ? (
            <div className="flex items-center justify-center h-full">
              <div className="flex flex-col items-center space-y-4">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
                <p className="text-gray-500">Loading your board...</p>
              </div>
            </div>
          ) : (
            <>
              <ConnectionStatus />
              <KanbanBoard />
            </>
          )}
        </div>
      </main>
    </div>
  );
}
