import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import ComparisonTable, { type ComparisonRow } from "@/components/ComparisonTable";
import ExistingFieldsForm from "@/components/ExistingFieldsForm";

interface FieldChangeTabsProps {
  value: {
    addFields?: ComparisonRow[];
    modifyFields?: any[];
    removeFields?: any[];
  };
  onChange: (value: any) => void;
}

export default function FieldChangeTabs({ value, onChange }: FieldChangeTabsProps) {
  const [activeTab, setActiveTab] = useState("add");

  const comparisonSections = [
    { id: "fields", label: "Fields" },
    { id: "formulas", label: "Formula" },
    { id: "filters", label: "Filters" }
  ];

  const handleAddFieldsChange = (rows: ComparisonRow[]) => {
    onChange({
      ...value,
      addFields: rows
    });
  };

  const handleModifyFieldsChange = (fields: any[]) => {
    onChange({
      ...value,
      modifyFields: fields
    });
  };

  const handleRemoveFieldsChange = (fields: any[]) => {
    onChange({
      ...value,
      removeFields: fields
    });
  };

  return (
    <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
      <TabsList className="grid w-full grid-cols-3">
        <TabsTrigger value="add">Add new fields</TabsTrigger>
        <TabsTrigger value="modify">Modify fields</TabsTrigger>
        <TabsTrigger value="remove">Remove fields</TabsTrigger>
      </TabsList>

      <TabsContent value="add" className="mt-6">
        <ComparisonTable
          value={value.addFields || []}
          onChange={handleAddFieldsChange}
          sections={comparisonSections}
        />
      </TabsContent>

      <TabsContent value="modify" className="mt-6">
        <ExistingFieldsForm
          value={value.modifyFields || []}
          onChange={handleModifyFieldsChange}
          mode="modify"
        />
      </TabsContent>

      <TabsContent value="remove" className="mt-6">
        <ExistingFieldsForm
          value={value.removeFields || []}
          onChange={handleRemoveFieldsChange}
          mode="remove"
        />
      </TabsContent>
    </Tabs>
  );
}
