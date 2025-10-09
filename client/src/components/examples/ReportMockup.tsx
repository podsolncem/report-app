import ReportMockup from '../ReportMockup';

const sections = [
  { type: 'header' as const, label: 'Report Header with Title and Date' },
  { type: 'table' as const, label: 'Transaction Data Table' },
  { type: 'chart' as const, label: 'Summary Chart by Category' },
  { type: 'footer' as const, label: 'Totals and Signatures' },
];

export default function ReportMockupExample() {
  return (
    <div className="p-8 max-w-2xl">
      <ReportMockup 
        title="Monthly Transaction Report"
        sections={sections}
        format="PDF"
      />
    </div>
  );
}
