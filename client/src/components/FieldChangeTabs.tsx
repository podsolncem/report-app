import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import ComparisonTable, { type ComparisonRow } from "@/components/ComparisonTable";
import FieldModificationSelector from "@/components/FieldModificationSelector";
import FieldRemovalSelector from "@/components/FieldRemovalSelector";

interface FieldChangeTabsProps {
  value: {
    addFields?: ComparisonRow[];
    modifyFields?: { fields: Record<string, string>; inputs: Record<string, string> };
    removeFields?: { fields: string[]; inputs: string[] };
  };
  onChange: (value: any) => void;
  selectedReportId: string;
}

export default function FieldChangeTabs({ value, onChange, selectedReportId }: FieldChangeTabsProps) {
  const [activeTab, setActiveTab] = useState("add");

  const comparisonSections = [
    { id: "fields", label: "Fields" },
    { id: "filters", label: "Filters" }
  ];

  const handleAddFieldsChange = (rows: ComparisonRow[]) => {
    onChange({
      ...value,
      addFields: rows
    });
  };

  const handleModifyFieldsChange = (modifyData: { fields: Record<string, string>; inputs: Record<string, string> }) => {
    onChange({
      ...value,
      modifyFields: modifyData
    });
  };

  const handleRemoveFieldsChange = (removalData: { fields: string[]; inputs: string[] }) => {
    onChange({
      ...value,
      removeFields: removalData
    });
  };

  return (
    <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
      <TabsList className="grid w-full grid-cols-3">
        <TabsTrigger value="add">Add new fields</TabsTrigger>
        <TabsTrigger value="modify">Modify fields</TabsTrigger>
        <TabsTrigger value="remove">Remove fields</TabsTrigger>
      </TabsList>

      <TabsContent value="add" className="mt-6 min-h-[400px]">
        <ComparisonTable
          value={value.addFields || []}
          onChange={handleAddFieldsChange}
          sections={comparisonSections}
        />
      </TabsContent>

      <TabsContent value="modify" className="mt-6 min-h-[400px]">
        <FieldModificationSelector
          value={value.modifyFields || { fields: {}, inputs: {} }}
          onChange={handleModifyFieldsChange}
          selectedReportId={selectedReportId}
        />
      </TabsContent>

      <TabsContent value="remove" className="mt-6 min-h-[400px]">
        <FieldRemovalSelector
          value={value.removeFields || { fields: [], inputs: [] }}
          onChange={handleRemoveFieldsChange}
          selectedReportId={selectedReportId}
        />
      </TabsContent>
    </Tabs>
  );
}
