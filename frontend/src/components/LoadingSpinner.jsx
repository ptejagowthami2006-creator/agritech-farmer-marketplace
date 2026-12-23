import { Loader2 } from 'lucide-react';

const LoadingSpinner = ({ message = 'Loading...', fullScreen = false }) => {
  if (fullScreen) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-cream-50 px-4">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-forest-100 text-forest-700 shadow-sm">
          <Loader2 className="h-7 w-7 animate-spin" />
        </div>
        <p className="mt-4 text-sm font-medium text-forest-800/80">{message}</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center py-14 text-center">
      <Loader2 className="h-8 w-8 animate-spin text-forest-600" />
      <p className="mt-3 text-sm font-medium text-forest-800/70">{message}</p>
    </div>
  );
};

export default LoadingSpinner;
