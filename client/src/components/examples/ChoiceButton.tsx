import ChoiceButton from '../ChoiceButton';
import { FileText, Edit } from 'lucide-react';
import { useState } from 'react';

export default function ChoiceButtonExample() {
  const [selected, setSelected] = useState<string | null>(null);
  
  return (
    <div className="p-8 space-y-3 max-w-2xl">
      <ChoiceButton
        label="New Report"
        description="Create a completely new report from scratch"
        icon={<FileText className="w-5 h-5" />}
        selected={selected === 'new'}
        onClick={() => setSelected('new')}
      />
      <ChoiceButton
        label="Change to Existing Report"
        description="Modify an already existing report"
        icon={<Edit className="w-5 h-5" />}
        selected={selected === 'existing'}
        onClick={() => setSelected('existing')}
      />
    </div>
  );
}
