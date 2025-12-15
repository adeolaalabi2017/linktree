'use client';

export function LinkSkeleton() {
  return (
    <div className="rounded-xl bg-white dark:bg-gray-800 p-5 shadow-md border border-gray-200 dark:border-gray-700 animate-pulse">
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-lg bg-gray-300 dark:bg-gray-700"></div>
        <div className="flex-1 space-y-2">
          <div className="h-5 w-3/4 rounded bg-gray-300 dark:bg-gray-700"></div>
          <div className="h-4 w-1/2 rounded bg-gray-300 dark:bg-gray-700"></div>
        </div>
        <div className="w-6 h-6 rounded bg-gray-300 dark:bg-gray-700"></div>
      </div>
    </div>
  );
}


