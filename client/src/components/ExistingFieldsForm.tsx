interface ExistingFieldsFormProps {
  value: any[];
  onChange: (value: any[]) => void;
  mode: "modify" | "remove";
}

export default function ExistingFieldsForm({ value, onChange, mode }: ExistingFieldsFormProps) {
  const title = mode === "modify" ? "Modify Existing Fields" : "Remove Existing Fields";
  const description = mode === "modify" 
    ? "Select and modify the fields you want to change in the existing report."
    : "Select the fields you want to remove from the existing report.";

  return (
    <div className="space-y-4">
      <div className="text-center py-12 border-2 border-dashed rounded-lg bg-muted/20">
        <div className="max-w-md mx-auto">
          <h3 className="text-lg font-semibold mb-2">{title}</h3>
          <p className="text-sm text-muted-foreground mb-4">
            {description}
          </p>
          <p className="text-xs text-muted-foreground italic">
            This form will be implemented in the next iteration.
          </p>
        </div>
      </div>
    </div>
  );
}
