import { Icons } from "@/components/icons";
import { cn } from "@/util/other-utils";

export function LoadingFullPage() {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/10">
      <Icons.spinner className="size-20 animate-spin-slow text-blue-500" />
    </div>
  );
}

export function Loading({
  className,
}: {
  className?: React.HTMLAttributes<HTMLDivElement>["className"];
}) {
  return (
    <div className={cn("flex items-center justify-center", className)}>
      <Icons.spinner className="size-10 animate-spin-slow text-blue-500" />
    </div>
  );
}
