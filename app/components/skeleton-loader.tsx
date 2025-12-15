'use client';

export function SkeletonLoader() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <main className="container mx-auto px-4 py-12 max-w-md animate-pulse">
        {/* Profile Section Skeleton */}
        <div className="text-center mb-10">
          <div className="w-32 h-32 mx-auto mb-4 rounded-full bg-gray-300 dark:bg-gray-700"></div>
          <div className="h-8 w-64 mx-auto mb-2 rounded bg-gray-300 dark:bg-gray-700"></div>
          <div className="h-5 w-80 mx-auto mb-4 rounded bg-gray-300 dark:bg-gray-700"></div>
          <div className="h-4 w-72 mx-auto rounded bg-gray-300 dark:bg-gray-700"></div>
        </div>

        {/* Links Skeleton */}
        <div className="space-y-8">
          {[1, 2, 3, 4].map((categoryIndex) => (
            <div key={categoryIndex}>
              {/* Category Header Skeleton */}
              <div className="h-4 w-24 mb-4 px-2 rounded bg-gray-300 dark:bg-gray-700"></div>
              
              {/* Link Cards Skeleton */}
              <div className="space-y-3">
                {[1, 2].map((linkIndex) => (
                  <div
                    key={linkIndex}
                    className="rounded-xl bg-white dark:bg-gray-800 p-5 shadow-md border border-gray-200 dark:border-gray-700"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-lg bg-gray-300 dark:bg-gray-700"></div>
                      <div className="flex-1 space-y-2">
                        <div className="h-5 w-3/4 rounded bg-gray-300 dark:bg-gray-700"></div>
                        <div className="h-4 w-1/2 rounded bg-gray-300 dark:bg-gray-700"></div>
                      </div>
                      <div className="w-6 h-6 rounded bg-gray-300 dark:bg-gray-700"></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}


