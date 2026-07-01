import { Inbox } from "lucide-react";

type EmptyStateProps = {
  title?: string;
  description?: string;
};

export default function EmptyState({
  title = "No results found",
  description = "Try adjusting your search or filters.",
}: EmptyStateProps) {
  return (
    <tr>
      <td colSpan={100} className="py-16 text-center">
        <Inbox className="mx-auto mb-3 h-10 w-10 text-slate-300" />
        <p className="font-medium text-slate-600">{title}</p>
        <p className="mt-1 text-sm text-slate-400">{description}</p>
      </td>
    </tr>
  );
}
