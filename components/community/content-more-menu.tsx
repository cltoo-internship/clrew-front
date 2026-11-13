"use client";

import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { EllipsisVertical } from "lucide-react";

import { cn } from "@/util/other-utils";

export interface ContentMoreMenuItem {
  label: string;
  onSelect: () => void;
  destructive?: boolean;
}

interface ContentMoreMenuProps {
  label: string;
  items: ContentMoreMenuItem[];
  iconSize?: number;
  className?: string;
}

export const ContentMoreMenu = ({
  label,
  items,
  iconSize = 22,
  className,
}: ContentMoreMenuProps) => (
  <DropdownMenu.Root modal={false}>
    <DropdownMenu.Trigger
      aria-label={label}
      className={cn(
        "flex shrink-0 items-center justify-center text-gray-950",
        className,
      )}
    >
      <EllipsisVertical size={iconSize} />
    </DropdownMenu.Trigger>
    <DropdownMenu.Portal>
      <DropdownMenu.Content
        align="end"
        sideOffset={4}
        className="z-50 min-w-28 rounded-12 bg-white p-1 shadow-lg"
      >
        {items.map(({ label: itemLabel, onSelect, destructive }) => (
          <DropdownMenu.Item
            key={itemLabel}
            onSelect={onSelect}
            className={cn(
              "cursor-pointer rounded-8 px-3 py-2 text-label-medium-14 outline-none data-[highlighted]:bg-gray-50",
              destructive && "text-red-500",
            )}
          >
            {itemLabel}
          </DropdownMenu.Item>
        ))}
      </DropdownMenu.Content>
    </DropdownMenu.Portal>
  </DropdownMenu.Root>
);
