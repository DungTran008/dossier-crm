interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  message?: string;
}

const SIZES = {
  sm: 'w-5 h-5 border-2',
  md: 'w-8 h-8 border-2',
  lg: 'w-12 h-12 border-3',
};

export default function LoadingSpinner({ size = 'md', message }: LoadingSpinnerProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-8">
      <div
        className={`${SIZES[size]} rounded-full border-surface-container-high border-t-primary animate-spin`}
      />
      {message && (
        <p className="font-body text-sm text-on-surface-variant">{message}</p>
      )}
    </div>
  );
}
