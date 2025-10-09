import SpecificationPanel from '../SpecificationPanel';

const specifications = [
  {
    category: 'Workstations',
    items: [
      { label: 'Available on', value: 'DBO, TMON, PSWA' },
      { label: 'Menu placement', value: 'Reports > Financial > Monthly Transactions' }
    ]
  },
  {
    category: 'Output Format',
    items: [
      { label: 'Primary format', value: 'PDF' },
      { label: 'Additional formats', value: 'XLSX, HTML' }
    ]
  },
  {
    category: 'Parameters',
    items: [
      { label: 'Date Range', value: 'Mandatory, default: Current month' },
      { label: 'Transaction Type', value: 'Optional, multi-select dropdown' }
    ]
  }
];

export default function SpecificationPanelExample() {
  return (
    <div className="p-8 max-w-2xl">
      <SpecificationPanel specifications={specifications} />
    </div>
  );
}
