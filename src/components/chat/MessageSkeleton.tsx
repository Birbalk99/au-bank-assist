import { cn } from '@/lib/utils';

interface MessageSkeletonProps {
  className?: string;
}

/**
 * Skeleton loader for AI message loading state
 */
export function MessageSkeleton({ className }: MessageSkeletonProps) {
  return (
    <div
      className={cn(
        "flex gap-3 animate-in fade-in-0 duration-300",
        className
      )}
    >
      {/* Avatar skeleton */}
      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-secondary animate-pulse" />
      
      {/* Message skeleton */}
      <div className="max-w-[70%] rounded-2xl rounded-tl-sm bg-secondary/50 px-4 py-3 space-y-2">
        <div className="h-4 bg-secondary rounded animate-pulse w-48" />
        <div className="h-4 bg-secondary rounded animate-pulse w-64" />
        <div className="h-4 bg-secondary rounded animate-pulse w-32" />
      </div>
    </div>
  );
}
