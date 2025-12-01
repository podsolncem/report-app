import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Columns, Filter, Database } from "lucide-react";
import { WizardStepContent, WizardSection, WizardHint } from "../WizardStepContent";
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors, DragEndEvent } from "@dnd-kit/core";
import { arrayMove, SortableContext, sortableKeyboardCoordinates, rectSortingStrategy } from "@dnd-kit/sortable";
import SortableColumnCard from "@/components/SortableColumnCard";
import SortableFilterCard from "@/components/SortableFilterCard";

interface DataStepProps {
  formData: {
    columns: any[];
    filters: any[];
    dataSearchDepth: string;
  };
  onInputChange: (field: string, value: any) => void;
}

export default function DataStep({ formData, onInputChange }: DataStepProps) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const addColumn = () => {
    const newColumn = {
      id: `col-${Date.now()}`,
      header: "",
      sample: "",
      description: "",
      alignment: "left",
      isMergeColumn: false,
      childColumns: [] as string[]
    };
    onInputChange("columns", [...formData.columns, newColumn]);
  };

  const updateColumn = (id: string, field: string, value: string | boolean | string[]) => {
    const updated = formData.columns.map((col: any) =>
      col.id === id ? { ...col, [field]: value } : col
    );
    onInputChange("columns", updated);
  };

  const removeColumn = (id: string) => {
    onInputChange("columns", formData.columns.filter((col: any) => col.id !== id));
  };

  const handleColumnDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = formData.columns.findIndex((c: any) => c.id === active.id);
    const newIndex = formData.columns.findIndex((c: any) => c.id === over.id);
    if (oldIndex === -1 || newIndex === -1) return;
    onInputChange("columns", arrayMove(formData.columns, oldIndex, newIndex));
  };

  const addFilter = () => {
    const newFilter = {
      id: `filter-${Date.now()}`,
      name: "",
      description: "",
      dataType: "text",
      isRequired: false,
      defaultValue: ""
    };
    onInputChange("filters", [...formData.filters, newFilter]);
  };

  const updateFilter = (id: string, field: string, value: any) => {
    const updated = formData.filters.map((f: any) =>
      f.id === id ? { ...f, [field]: value } : f
    );
    onInputChange("filters", updated);
  };

  const removeFilter = (id: string) => {
    onInputChange("filters", formData.filters.filter((f: any) => f.id !== id));
  };

  const handleFilterDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = formData.filters.findIndex((f: any) => f.id === active.id);
    const newIndex = formData.filters.findIndex((f: any) => f.id === over.id);
    if (oldIndex === -1 || newIndex === -1) return;
    onInputChange("filters", arrayMove(formData.filters, oldIndex, newIndex));
  };

  const toggleChildColumn = (parentId: string, childId: string) => {
    const parent = formData.columns.find((col: any) => col.id === parentId);
    if (!parent) return;

    const childColumns = parent.childColumns || [];
    const newChildColumns = childColumns.includes(childId)
      ? childColumns.filter((id: string) => id !== childId)
      : [...childColumns, childId];

    updateColumn(parentId, "childColumns", newChildColumns);
  };

  const getAvailableChildColumns = (parentId: string) => {
    const parentIndex = formData.columns.findIndex((col: any) => col.id === parentId);
    if (parentIndex === -1) return [];
    const nextCol = formData.columns[parentIndex + 1];
    if (!nextCol) return [];
    return [nextCol];
  };

  const handleMergeChange = (colId: string, isChecked: boolean, _colHeader: string) => {
    let updatedColumns = formData.columns.map((c: any) =>
      c.id === colId
        ? { ...c, isMergeColumn: isChecked, childColumns: isChecked ? c.childColumns : [] }
        : c
    );

    if (!isChecked) {
      const thisColIndex = formData.columns.findIndex((c: any) => c.id === colId);
      updatedColumns = updatedColumns.map((c: any, idx: number) => {
        if (idx > thisColIndex && c.isMergeColumn) {
          return { ...c, isMergeColumn: false, childColumns: [] };
        }
        return c;
      });
    }

    onInputChange("columns", updatedColumns);
  };

  return (
    <WizardStepContent>
      <WizardHint>
        Define what data your report will display. Add columns for data fields and
        filters for user-selectable parameters.
      </WizardHint>

      {/* Columns Section */}
      <WizardSection
        title="Report Columns"
        description="Define the columns that will appear in the report"
        icon={<Columns className="w-4 h-4 text-indigo-500" />}
        variant="card"
      >
        <div className="flex justify-end mb-4">
          <Button type="button" onClick={addColumn} size="sm" className="gap-1">
            <Plus className="w-4 h-4" />
            Add Column
          </Button>
        </div>

        {formData.columns.length > 0 ? (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleColumnDragEnd}
          >
            <SortableContext
              items={formData.columns.map((c: any) => c.id)}
              strategy={rectSortingStrategy}
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {formData.columns.map((col: any, colIndex: number) => {
                  const isFirstColumn = colIndex === 0;
                  const prevColumn = colIndex > 0 ? formData.columns[colIndex - 1] : null;
                  const isPrevMergeColumn = prevColumn?.isMergeColumn && prevColumn?.childColumns?.includes(col.id);
                  const canBeMergeColumn = isFirstColumn || isPrevMergeColumn;
                  const isLastColumn = colIndex === formData.columns.length - 1;

                  return (
                    <SortableColumnCard
                      key={col.id}
                      col={col}
                      index={colIndex}
                      isFirstColumn={isFirstColumn}
                      isLastColumn={isLastColumn}
                      canBeMergeColumn={canBeMergeColumn}
                      availableChildColumns={getAvailableChildColumns(col.id)}
                      onUpdate={updateColumn}
                      onRemove={removeColumn}
                      onToggleChildColumn={toggleChildColumn}
                      onMergeChange={handleMergeChange}
                    />
                  );
                })}
              </div>
            </SortableContext>
          </DndContext>
        ) : (
          <div className="p-8 border-2 border-dashed rounded-xl text-center">
            <Columns className="w-10 h-10 mx-auto mb-3 text-muted-foreground/50" />
            <p className="text-sm font-medium text-muted-foreground">No columns defined</p>
            <p className="text-xs text-muted-foreground/70 mt-1">
              Click "Add Column" to start defining report columns
            </p>
          </div>
        )}
      </WizardSection>

      {/* Filters Section */}
      <WizardSection
        title="Report Filters"
        description="Define parameters that users can filter by"
        icon={<Filter className="w-4 h-4 text-orange-500" />}
        variant="card"
      >
        <div className="flex justify-end mb-4">
          <Button type="button" onClick={addFilter} variant="outline" size="sm" className="gap-1">
            <Plus className="w-4 h-4" />
            Add Filter
          </Button>
        </div>

        {formData.filters.length > 0 ? (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleFilterDragEnd}
          >
            <SortableContext
              items={formData.filters.map((f: any) => f.id)}
              strategy={rectSortingStrategy}
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {formData.filters.map((filter: any, index: number) => (
                  <SortableFilterCard
                    key={filter.id}
                    filter={filter}
                    index={index}
                    onUpdate={updateFilter}
                    onRemove={removeFilter}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        ) : (
          <div className="p-6 border-2 border-dashed rounded-xl text-center">
            <Filter className="w-8 h-8 mx-auto mb-2 text-muted-foreground/50" />
            <p className="text-sm text-muted-foreground">No filters defined (optional)</p>
          </div>
        )}
      </WizardSection>

      {/* Data Coverage */}
      <WizardSection
        title="Data Search Depth"
        description="How far back should the report search for data?"
        icon={<Database className="w-4 h-4 text-cyan-500" />}
        variant="card"
      >
        <div className="flex flex-wrap gap-2">
          {[
            { value: "oneDay", label: "One Day", desc: "Current day only" },
            { value: "activeSchema", label: "Active Schema", desc: "Days in active period" },
            { value: "allData", label: "All Data", desc: "Full historical data" },
          ].map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => onInputChange("dataSearchDepth", option.value)}
              className={`px-4 py-3 rounded-lg border text-left transition-all ${
                formData.dataSearchDepth === option.value
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border hover:bg-muted/50"
              }`}
            >
              <p className="text-sm font-medium">{option.label}</p>
              <p className="text-xs text-muted-foreground">{option.desc}</p>
            </button>
          ))}
        </div>
      </WizardSection>
    </WizardStepContent>
  );
}
