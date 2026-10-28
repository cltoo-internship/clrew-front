import { cva, type VariantProps } from "class-variance-authority";
import { type LucideIcon } from "lucide-react";

import { cn } from "@/util/other-utils";

const noticeVariants = cva(
  "flex items-start gap-2 rounded-12 px-3 py-2.5 text-body-regular-12",
  {
    variants: {
      tone: {
        gray: "bg-gray-25 text-gray-700",
        blue: "bg-blue-50 text-blue-700",
        yellow: "bg-yellow-50 text-yellow-700",
      },
    },
    defaultVariants: { tone: "gray" },
  },
);

interface NoticeProps extends VariantProps<typeof noticeVariants> {
  icon: LucideIcon;
  children: React.ReactNode;
  className?: string;
}

export const Notice = ({
  icon: Icon,
  tone,
  children,
  className,
}: NoticeProps) => (
  <div className={cn(noticeVariants({ tone }), className)}>
    <Icon size={16} className="mt-0.5 shrink-0" />
    <div>{children}</div>
  </div>
);
