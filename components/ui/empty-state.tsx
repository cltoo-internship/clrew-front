import { Text } from "@/components/ui/textual";

interface EmptyStateProps {
  title: string;
  description?: string;
}

export const EmptyState = ({ title, description }: EmptyStateProps) => (
  <div className="py-10 text-center">
    <Text size="16_bold">{title}</Text>
    {description && (
      <Text size="14_normal_150%" className="mt-1.5 text-gray-500">
        {description}
      </Text>
    )}
  </div>
);
