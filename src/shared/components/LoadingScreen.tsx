export function LoadingScreen() {
  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="text-center">
        <div className="h-12 w-12 border-4 border-gray-200 dark:border-gray-600 border-t-amber-500 rounded-full animate-spin mx-auto mb-4" />
        <p className="text-gray-500 dark:text-gray-400">Loading SiteFlow...</p>
      </div>
    </div>
  );
}