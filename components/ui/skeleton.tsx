import { cn } from "@/util/other-utils";

export function Skeleton({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "animate-pulse rounded-md bg-gray-300 opacity-80",
        className,
      )}
      {...props}
    />
  );
}
