import { NavBar } from "@/components/layout/nav-bar";
import { cn } from "@/util/other-utils";

const PROGRESS_WIDTH_CLASS_NAMES = {
  1: "w-1/3",
  2: "w-2/3",
  3: "w-full",
};

interface CertifyProgressProps {
  title: string;
  current: keyof typeof PROGRESS_WIDTH_CLASS_NAMES;
  onBack?: () => void;
}

export const CertifyProgress = ({
  title,
  current,
  onBack,
}: CertifyProgressProps) => (
  <>
    <NavBar
      title={title}
      onBack={onBack}
      right={
        <span className="pr-4 text-label-medium-13 text-gray-400">
          {current}/3
        </span>
      }
    />
    <div className="mx-5 mt-2 h-[3px] shrink-0 rounded-[2px] bg-gray-100">
      <div
        className={cn(
          "h-full rounded-[2px] bg-gray-950",
          PROGRESS_WIDTH_CLASS_NAMES[current],
        )}
      />
    </div>
  </>
);
