import { Loader2 } from "lucide-react";

import { Button, ButtonProps } from "@/components/ui/button";
import { cn } from "@/util/other-utils";

interface CertifyCtaButtonProps extends ButtonProps {
  isLoading?: boolean;
}

// 인증 단계의 하단 버튼
export const CertifyCtaButton = ({
  isLoading = false,
  disabled,
  children,
  ...props
}: CertifyCtaButtonProps) => (
  <Button
    variant="ink"
    size="lg"
    fontSize="16_bold"
    disabled={disabled || isLoading}
    aria-busy={isLoading}
    className={cn(
      "h-[52px] rounded-12 disabled:bg-gray-100 disabled:text-white",
      isLoading && "disabled:bg-gray-950",
    )}
    {...props}
  >
    {isLoading ? <Loader2 size={20} className="animate-spin" /> : children}
  </Button>
);
