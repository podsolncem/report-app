import WorkstationSelector from '../WorkstationSelector';
import { useState } from 'react';

const workstations = [
  { id: 'dbo', name: 'DBO', description: 'Central Bank admin interface' },
  { id: 'tmon', name: 'TMON', description: 'Transaction monitoring' },
  { id: 'pswa', name: 'PSWA', description: 'Payment system workstation' },
  { id: 'tmsx', name: 'TMSX', description: 'Treasury management' },
  { id: 'api', name: 'API', description: 'REST API access' },
  { id: 'dmon', name: 'DMON', description: 'Data monitoring' },
];

export default function WorkstationSelectorExample() {
  const [selected, setSelected] = useState<string[]>(['dbo', 'tmon']);
  
  return (
    <div className="p-8 max-w-4xl">
      <WorkstationSelector options={workstations} selected={selected} onChange={setSelected} />
    </div>
  );
}
