import { Text } from "@/components/ui/textual";

interface EmptyStateProps {
  title: string;
  description?: string;
  action?: React.ReactNode;
}

export const EmptyState = ({ title, description, action }: EmptyStateProps) => (
  <div className="py-[60px] text-center">
    <p className="text-body-regular-15 text-gray-500">{title}</p>
    {description && (
      <Text size="14_normal_150%" className="mt-1 text-gray-400">
        {description}
      </Text>
    )}
    {action && <div className="mt-4 flex justify-center">{action}</div>}
  </div>
);
