import { useKanban } from "@/context/KanbanContext";

export default function ConnectionStatus() {
  const { isOnline, pendingActions } = useKanban();
  
  const hasPendingChanges = pendingActions.length > 0;
  
  if (isOnline && !hasPendingChanges) {
    return (
      <div className="mb-4 px-3 py-2 flex items-center justify-between bg-primary border border-primary/20 rounded-md shadow-sm">
        <div className="flex items-center">
          <svg className="h-5 w-5 text-primary-foreground" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 12h14M12 5l7 7-7 7" />
          </svg>
          <span className="ml-2 text-sm font-medium text-primary-foreground">
            Connected - Updates will sync in real-time
          </span>
        </div>
        <div>
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary-foreground text-primary">
            <svg className="-ml-0.5 mr-1.5 h-2 w-2 text-primary" fill="currentColor" viewBox="0 0 8 8">
              <circle cx="4" cy="4" r="3" />
            </svg>
            Online
          </span>
        </div>
      </div>
    );
  }
  
  if (isOnline && hasPendingChanges) {
    return (
      <div className="mb-4 px-3 py-2 flex items-center justify-between bg-yellow-50 border border-yellow-200 rounded-md shadow-sm">
        <div className="flex items-center">
          <svg className="h-5 w-5 text-yellow-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span className="ml-2 text-sm font-medium text-yellow-800">
            Syncing offline changes ({pendingActions.length} pending)
          </span>
        </div>
        <div>
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
            <svg className="-ml-0.5 mr-1.5 h-2 w-2 text-yellow-400" fill="currentColor" viewBox="0 0 8 8">
              <circle cx="4" cy="4" r="3" />
            </svg>
            Syncing
          </span>
        </div>
      </div>
    );
  }
  
  return (
    <div className="mb-4 px-3 py-2 flex items-center justify-between bg-red-50 border border-red-200 rounded-md shadow-sm">
      <div className="flex items-center">
        <svg className="h-5 w-5 text-red-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <span className="ml-2 text-sm font-medium text-red-800">
          Offline - Changes will be synced when back online
          {hasPendingChanges && ` (${pendingActions.length} pending)`}
        </span>
      </div>
      <div>
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
          <svg className="-ml-0.5 mr-1.5 h-2 w-2 text-red-400" fill="currentColor" viewBox="0 0 8 8">
            <circle cx="4" cy="4" r="3" />
          </svg>
          Offline
        </span>
      </div>
    </div>
  );
}
