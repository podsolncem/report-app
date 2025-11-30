import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Trash2, GripVertical } from "lucide-react";

interface AcceptanceCriterionData {
  id: string;
  criterion: string;
  verificationMethod: string;
}

interface SortableAcceptanceCriterionCardProps {
  criterion: AcceptanceCriterionData;
  index: number;
  onUpdate: (id: string, field: string, value: string) => void;
  onRemove: (id: string) => void;
}

export default function SortableAcceptanceCriterionCard({
  criterion,
  index,
  onUpdate,
  onRemove,
}: SortableAcceptanceCriterionCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: criterion.id });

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
      className="p-4 border rounded-xl bg-gradient-to-br from-green-500/5 to-card shadow-sm space-y-3"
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
          <span className="w-7 h-7 rounded-full bg-green-500/20 text-green-600 dark:text-green-400 text-sm font-bold flex items-center justify-center">
            {index + 1}
          </span>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => onRemove(criterion.id)}
          className="text-red-500 hover:text-red-700 hover:bg-red-500/10 h-7 w-7 p-0"
        >
          <Trash2 className="w-4 h-4" />
        </Button>
      </div>

      <div>
        <label className="text-sm font-medium text-muted-foreground mb-1.5 block">Criterion</label>
        <Textarea
          placeholder="Describe the acceptance criterion..."
          value={criterion.criterion}
          onChange={(e) => onUpdate(criterion.id, "criterion", e.target.value)}
          className="min-h-[60px] resize-none text-sm"
        />
      </div>

      <div>
        <label className="text-sm font-medium text-muted-foreground mb-1.5 block">Verification Method</label>
        <Textarea
          placeholder="How to verify this criterion..."
          value={criterion.verificationMethod}
          onChange={(e) => onUpdate(criterion.id, "verificationMethod", e.target.value)}
          className="min-h-[60px] resize-none text-sm"
        />
      </div>
    </div>
  );
}
