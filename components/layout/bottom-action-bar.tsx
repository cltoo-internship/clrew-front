import { cn } from "@/util/other-utils";

export const BottomActionBar = ({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) => (
  <div
    className={cn(
      "sticky bottom-0 z-20 flex gap-2 border-t border-gray-100 bg-white px-5 pb-[max(20px,env(safe-area-inset-bottom))] pt-3",
      className,
    )}
  >
    {children}
  </div>
);
