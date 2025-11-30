import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Trash2, GripVertical } from "lucide-react";

interface EdgeCaseData {
  id: string;
  title: string;
  impact: string;
  mitigation: string;
}

interface SortableEdgeCaseCardProps {
  scenario: EdgeCaseData;
  index: number;
  onUpdate: (id: string, field: string, value: string) => void;
  onRemove: (id: string) => void;
}

export default function SortableEdgeCaseCard({
  scenario,
  index,
  onUpdate,
  onRemove,
}: SortableEdgeCaseCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: scenario.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    zIndex: isDragging ? 1000 : ('auto' as any),
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="p-4 border rounded-xl bg-gradient-to-br from-orange-500/5 to-card shadow-sm space-y-3"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button
            type="button"
            {...attributes}
            {...listeners}
            className="cursor-grab active:cursor-grabbing p-1 -ml-1 rounded hover:bg-muted/50 text-muted-foreground/50 hover:text-muted-foreground transition-colors"
            title="Drag to reorder"
          >
            <GripVertical className="w-4 h-4" />
          </button>
          <span className="w-7 h-7 rounded-full bg-orange-500/20 text-orange-600 dark:text-orange-400 text-sm font-bold flex items-center justify-center">
            {index + 1}
          </span>
          <span className="text-sm font-semibold text-foreground truncate max-w-[120px]">
            {scenario.title || "Untitled"}
          </span>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => onRemove(scenario.id)}
          className="text-red-500 hover:text-red-700 hover:bg-red-500/10 h-7 w-7 p-0"
        >
          <Trash2 className="w-4 h-4" />
        </Button>
      </div>

      <div>
        <label className="text-sm font-medium text-muted-foreground mb-1.5 block">
          Title
        </label>
        <Input
          placeholder="e.g., No data matching filters"
          value={scenario.title}
          onChange={(e) => onUpdate(scenario.id, "title", e.target.value)}
          className="h-9"
        />
      </div>

      <div>
        <label className="text-sm font-medium text-muted-foreground mb-1.5 block">
          Impact
        </label>
        <Textarea
          placeholder="What happens in this scenario..."
          value={scenario.impact}
          onChange={(e) => onUpdate(scenario.id, "impact", e.target.value)}
          className="min-h-[60px] resize-none text-sm"
        />
      </div>

      <div>
        <label className="text-sm font-medium text-muted-foreground mb-1.5 block">
          Mitigation
        </label>
        <Textarea
          placeholder="How to handle this scenario..."
          value={scenario.mitigation}
          onChange={(e) => onUpdate(scenario.id, "mitigation", e.target.value)}
          className="min-h-[60px] resize-none text-sm"
        />
      </div>
    </div>
  );
}
