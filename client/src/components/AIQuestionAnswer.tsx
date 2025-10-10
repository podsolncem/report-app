import { motion } from "framer-motion";
import { Card } from "./ui/card";
import { Textarea } from "./ui/textarea";
import { Label } from "./ui/label";
import { Loader2, Brain, MessageCircle } from "lucide-react";

interface Question {
  question: string;
  answer: string;
}

interface AIQuestionAnswerProps {
  questions: Question[];
  onUpdateAnswer: (index: number, answer: string) => void;
  loading?: boolean;
}

export default function AIQuestionAnswer({ questions, onUpdateAnswer, loading }: AIQuestionAnswerProps) {
  if (loading) {
    return (
      <Card className="p-8 flex items-center justify-center min-h-[300px]">
        <div className="text-center space-y-4">
          <Loader2 className="w-12 h-12 animate-spin text-primary mx-auto" />
          <p className="text-muted-foreground">Analyzing report and generating questions...</p>
        </div>
      </Card>
    );
  }

  if (questions.length === 0) {
    return (
      <Card className="p-8 flex items-center justify-center min-h-[300px]">
        <div className="text-center space-y-4">
          <Brain className="w-16 h-16 text-emerald-500 mx-auto" />
          <h3 className="text-xl font-heading font-semibold">Perfect!</h3>
          <p className="text-muted-foreground max-w-md">
            The information provided is sufficient to create a technical specification. 
            You can proceed to the final review.
          </p>
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start gap-3 p-4 bg-indigo-50 dark:bg-indigo-950/30 rounded-lg border border-indigo-200 dark:border-indigo-800">
        <Brain className="w-6 h-6 text-indigo-600 dark:text-indigo-400 flex-shrink-0 mt-0.5" />
        <div>
          <h3 className="font-heading font-semibold text-indigo-900 dark:text-indigo-100 mb-1">
            AI Assistant Found Gaps
          </h3>
          <p className="text-sm text-indigo-700 dark:text-indigo-300">
            Answer the questions below to complete the technical specification with important details
          </p>
        </div>
      </div>

      <div className="space-y-4">
        {questions.map((q, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card className="p-6 space-y-4">
              <div className="flex items-start gap-3">
                <MessageCircle className="w-5 h-5 text-primary flex-shrink-0 mt-1" />
                <Label className="text-base font-medium leading-relaxed">
                  {q.question}
                </Label>
              </div>
              
              <Textarea
                placeholder="Your answer..."
                value={q.answer}
                onChange={(e) => onUpdateAnswer(index, e.target.value)}
                className="min-h-[100px] resize-none"
                data-testid={`textarea-ai-question-${index}`}
              />
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="flex items-center gap-2 text-sm text-muted-foreground p-4 bg-muted/50 rounded-lg">
        <Brain className="w-4 h-4" />
        <p>
          Tip: The more detailed your answers, the better the technical specification will be
        </p>
      </div>
    </div>
  );
}
