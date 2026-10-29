import { cn } from "@/util/other-utils";

const Skeleton = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn("animate-pulse rounded-md bg-gray-300 opacity-80", className)}
    {...props}
  />
);

export { Skeleton };
