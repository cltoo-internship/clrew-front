import { cn } from "@/util/other-utils";

interface ImagePickerProps {
  onSelect: (file: File) => void;
  className?: string;
  children: React.ReactNode;
  "aria-label"?: string;
}

export const ImagePicker = ({
  onSelect,
  className,
  children,
  "aria-label": ariaLabel,
}: ImagePickerProps) => (
  <label
    className={cn(
      "cursor-pointer focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2",
      className,
    )}
  >
    {children}
    <input
      type="file"
      accept="image/*"
      aria-label={ariaLabel}
      className="sr-only"
      onChange={e => {
        const file = e.target.files?.[0];
        if (file) onSelect(file);
        e.target.value = "";
      }}
    />
  </label>
);
