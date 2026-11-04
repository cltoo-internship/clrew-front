import { Button, ButtonProps } from "@/components/ui/button";

// 인증 단계의 하단 버튼
export const CertifyCtaButton = (props: ButtonProps) => (
  <Button
    variant="ink"
    size="lg"
    fontSize="16_bold"
    className="h-[52px] rounded-12 disabled:bg-gray-100 disabled:text-white"
    {...props}
  />
);
