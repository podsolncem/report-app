import QuestionCard from '../QuestionCard';
import { Button } from '../ui/button';

export default function QuestionCardExample() {
  return (
    <div className="p-8">
      <QuestionCard 
        question="Is this a new report request or a change to an existing one?"
        description="This helps us understand the scope of your requirements"
      >
        <div className="flex flex-col gap-3">
          <Button variant="outline" className="justify-start h-auto py-4" data-testid="button-new-report">
            New Report
          </Button>
          <Button variant="outline" className="justify-start h-auto py-4" data-testid="button-change-existing">
            Change to Existing Report
          </Button>
        </div>
      </QuestionCard>
    </div>
  );
}
