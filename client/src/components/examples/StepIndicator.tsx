import StepIndicator from '../StepIndicator';

const steps = [
  { id: 1, label: 'Basic Info' },
  { id: 2, label: 'Report Details' },
  { id: 3, label: 'Parameters' },
  { id: 4, label: 'Review' },
];

export default function StepIndicatorExample() {
  return (
    <div className="p-8">
      <StepIndicator steps={steps} currentStep={2} />
    </div>
  );
}
