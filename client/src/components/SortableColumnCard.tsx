import { useState, useRef, useEffect } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Trash2, GripVertical, Sparkles, Loader2 } from "lucide-react";

interface ColumnData {
  id: string;
  header: string;
  sample: string;
  description: string;
  alignment: string;
  isMergeColumn: boolean;
  childColumns: string[];
}

interface SortableColumnCardProps {
  col: ColumnData;
  index: number;
  isFirstColumn: boolean;
  isLastColumn: boolean;
  canBeMergeColumn: boolean;
  availableChildColumns: ColumnData[];
  onUpdate: (id: string, field: string, value: string | boolean | string[]) => void;
  onRemove: (id: string) => void;
  onToggleChildColumn: (parentId: string, childId: string) => void;
  onMergeChange: (colId: string, isChecked: boolean, colHeader: string) => void;
  onAIGenerate?: (id: string, header: string, sample: string) => Promise<string>;
}

export default function SortableColumnCard({
  col,
  index,
  isFirstColumn,
  isLastColumn,
  canBeMergeColumn,
  availableChildColumns,
  onUpdate,
  onRemove,
  onToggleChildColumn,
  onMergeChange,
  onAIGenerate,
}: SortableColumnCardProps) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const { toast } = useToast();
  
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: col.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    zIndex: isDragging ? 1000 : ('auto' as any),
  };
  
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.max(60, textareaRef.current.scrollHeight)}px`;
    }
  }, [col.description, isFocused]);
  
  const handleAIGenerate = async () => {
    if (!onAIGenerate || !col.header.trim()) {
      toast({
        title: "Header required",
        description: "Please enter a column header before generating a description.",
        variant: "destructive",
      });
      return;
    }
    
    setIsGenerating(true);
    try {
      const generated = await onAIGenerate(col.id, col.header, col.sample);
      onUpdate(col.id, "description", generated);
      toast({
        title: "Description generated",
        description: "AI has created a description for this column.",
      });
    } catch (error) {
      console.error("AI generation failed:", error);
      toast({
        title: "Generation failed",
        description: "Could not generate description. Please try again or enter manually.",
        variant: "destructive",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="p-4 border rounded-xl bg-gradient-to-br from-gray-500/10 to-card dark:from-gray-500/20 shadow-sm space-y-3"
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
          <span className="w-7 h-7 rounded-full bg-indigo-500/20 text-indigo-500 dark:text-indigo-400 text-sm font-bold flex items-center justify-center">
            {index + 1}
          </span>
          <span className="text-sm font-semibold text-foreground truncate max-w-[120px]">
            {col.header || "Untitled"}
          </span>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => onRemove(col.id)}
          className="text-red-500 hover:text-red-700 hover:bg-red-500/10 h-7 w-7 p-0"
        >
          <Trash2 className="w-4 h-4" />
        </Button>
      </div>

      {/* Header */}
      <div>
        <label className="text-sm font-medium text-muted-foreground mb-1.5 block">Header</label>
        <Input
          placeholder="e.g., Row Number, Name, Amount"
          value={col.header}
          onChange={(e) => onUpdate(col.id, "header", e.target.value)}
          className="h-9"
        />
      </div>

      {/* Sample */}
      <div>
        <label className="text-sm font-medium text-muted-foreground mb-1.5 block">Sample</label>
        <Input
          placeholder="e.g., 123,456.99 or DD.MM.YYYY"
          value={col.sample}
          onChange={(e) => onUpdate(col.id, "sample", e.target.value)}
          className="h-9"
        />
      </div>

      {/* Description with AI Helper */}
      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label className="text-sm font-medium text-muted-foreground">Description</label>
          {onAIGenerate && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleAIGenerate}
              disabled={isGenerating || !col.header.trim()}
              className="h-6 px-2 text-xs gap-1 text-indigo-500 hover:text-indigo-600 hover:bg-indigo-500/10"
            >
              {isGenerating ? (
                <Loader2 className="w-3 h-3 animate-spin" />
              ) : (
                <Sparkles className="w-3 h-3" />
              )}
              {isGenerating ? "Generating..." : "AI Improve"}
            </Button>
          )}
        </div>
        <Textarea
          ref={textareaRef}
          placeholder="Describe what data this column shows, its source, format, and any special notes..."
          value={col.description}
          onChange={(e) => onUpdate(col.id, "description", e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          className="min-h-[60px] resize-none text-sm transition-all duration-200"
          style={{ height: isFocused ? "auto" : "60px" }}
        />
      </div>

      {/* Alignment */}
      <div>
        <label className="text-sm font-medium text-muted-foreground mb-1.5 block">Alignment</label>
        <Select
          value={col.alignment}
          onValueChange={(value) => onUpdate(col.id, "alignment", value)}
        >
          <SelectTrigger className="h-9">
            <SelectValue placeholder="Select alignment" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="left">Left</SelectItem>
            <SelectItem value="center">Center</SelectItem>
            <SelectItem value="right">Right</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Merge Column */}
      {!isLastColumn && (
        <div className="pt-2 border-t border-border/50">
          <div className="flex items-center space-x-2 mb-2">
            <Checkbox
              id={`merge-${col.id}`}
              checked={col.isMergeColumn === true}
              disabled={!canBeMergeColumn && !col.isMergeColumn}
              onCheckedChange={(checked) => {
                onMergeChange(col.id, checked === true, col.header);
              }}
            />
            <label
              htmlFor={`merge-${col.id}`}
              className={`text-sm font-medium cursor-pointer ${!canBeMergeColumn && !col.isMergeColumn ? 'text-muted-foreground/40' : 'text-muted-foreground'}`}
            >
              Groups child columns
            </label>
            {!canBeMergeColumn && !col.isMergeColumn && (
              <span className="text-xs text-muted-foreground/50 italic">
                (previous column must group this one first)
              </span>
            )}
          </div>

          {col.isMergeColumn && availableChildColumns.length > 0 && (
            <div className="ml-6 space-y-1.5 p-2 bg-indigo-500/5 rounded-lg">
              <p className="text-xs text-muted-foreground mb-2">
                Select columns that belong to this group:
              </p>
              {availableChildColumns.map((childCol) => (
                <div key={childCol.id} className="flex items-center space-x-2">
                  <Checkbox
                    id={`child-${col.id}-${childCol.id}`}
                    checked={(col.childColumns || []).includes(childCol.id)}
                    onCheckedChange={() => onToggleChildColumn(col.id, childCol.id)}
                  />
                  <label
                    htmlFor={`child-${col.id}-${childCol.id}`}
                    className="text-xs cursor-pointer"
                  >
                    {childCol.header || "Untitled"}
                  </label>
                </div>
              ))}
            </div>
          )}

          {col.isMergeColumn && availableChildColumns.length === 0 && (
            <p className="text-xs text-muted-foreground/70 ml-6 italic">
              Add more columns after this one to group them
            </p>
          )}
        </div>
      )}
    </div>
  );
}
