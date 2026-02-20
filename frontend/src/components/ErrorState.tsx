

interface Props {
  message: string;
  onRetry: () => void;
}

export function ErrorState({ message, onRetry }: Props) {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <div className="text-6xl mb-4">⚠️</div>
      <h3 className="text-white/80 text-xl font-semibold mb-2">Something went wrong</h3>
      <p className="text-white/40 text-sm max-w-sm mb-6 leading-relaxed">{message}</p>
      <button
        onClick={onRetry}
        className="px-6 py-2.5 rounded-full bg-grass-500 hover:bg-grass-600 text-white font-semibold text-sm transition-colors duration-200 shadow-lg shadow-grass-500/25"
      >
        Try Again
      </button>
    </div>
  );
}
