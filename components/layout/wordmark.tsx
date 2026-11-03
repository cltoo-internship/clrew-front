import { cn } from "@/util/other-utils";

type WordmarkProps = {
  height?: number;
  tone?: "default" | "light";
  className?: string;
};

const LOGO_ASPECT_RATIO = 301 / 240;

export const Wordmark = ({
  height = 28,
  tone = "default",
  className,
}: WordmarkProps) => (
  <img
    src={tone === "light" ? "/images/logo-light.svg" : "/images/logo.svg"}
    alt="CLRUNNERS"
    width={Math.round(height * LOGO_ASPECT_RATIO)}
    height={height}
    className={cn("shrink-0", className)}
  />
);
