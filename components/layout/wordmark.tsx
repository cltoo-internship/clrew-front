import { cn } from "@/util/other-utils";

type WordmarkProps = {
  height?: number;
  className?: string;
};

const LOGO_ASPECT_RATIO = 301 / 240;

export const Wordmark = ({ height = 28, className }: WordmarkProps) => (
  <img
    src="/images/logo.svg"
    alt="CLRUNNERS"
    width={Math.round(height * LOGO_ASPECT_RATIO)}
    height={height}
    className={cn("shrink-0", className)}
  />
);
