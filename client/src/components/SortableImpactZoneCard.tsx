import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Trash2, GripVertical } from "lucide-react";

interface ImpactZoneData {
  id: string;
  zone: string;
  name: string;
  description: string;
}

interface SortableImpactZoneCardProps {
  zone: ImpactZoneData;
  index: number;
  onUpdate: (id: string, field: string, value: string) => void;
  onRemove: (id: string) => void;
}

export default function SortableImpactZoneCard({
  zone,
  index,
  onUpdate,
  onRemove,
}: SortableImpactZoneCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: zone.id });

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
      className="p-4 border rounded-xl bg-gradient-to-br from-purple-500/5 to-card shadow-sm space-y-3"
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
          <span className="w-7 h-7 rounded-full bg-purple-500/20 text-purple-600 dark:text-purple-400 text-sm font-bold flex items-center justify-center">
            {index + 1}
          </span>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => onRemove(zone.id)}
          className="text-red-500 hover:text-red-700 hover:bg-red-500/10 h-7 w-7 p-0"
        >
          <Trash2 className="w-4 h-4" />
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-sm font-medium text-muted-foreground mb-1.5 block">Type</label>
          <Select value={zone.zone} onValueChange={(v) => onUpdate(zone.id, "zone", v)}>
            <SelectTrigger className="h-9">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="module">Module</SelectItem>
              <SelectItem value="system">System</SelectItem>
              <SelectItem value="userGroup">User Group</SelectItem>
              <SelectItem value="process">Process</SelectItem>
              <SelectItem value="integration">Integration</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <label className="text-sm font-medium text-muted-foreground mb-1.5 block">Name</label>
          <Input
            placeholder="e.g., Reports Module"
            value={zone.name}
            onChange={(e) => onUpdate(zone.id, "name", e.target.value)}
            className="h-9"
          />
        </div>
      </div>

      <div>
        <label className="text-sm font-medium text-muted-foreground mb-1.5 block">Description</label>
        <Textarea
          placeholder="Describe the impact on this zone..."
          value={zone.description}
          onChange={(e) => onUpdate(zone.id, "description", e.target.value)}
          className="min-h-[60px] resize-none text-sm"
        />
      </div>
    </div>
  );
}
