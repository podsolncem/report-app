import { motion } from "framer-motion";
import { ReactNode } from "react";
import { Card } from "./ui/card";

interface QuestionCardProps {
  question: string;
  description?: string;
  children: ReactNode;
}

export default function QuestionCard({ question, description, children }: QuestionCardProps) {
  const hasHeader = question && question.trim() !== "";
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3 }}
      className="w-full"
    >
      <Card className={hasHeader ? "p-8 md:p-12" : "p-4 md:p-6"}>
        {hasHeader && (
          <>
            <h2 className="text-2xl md:text-3xl font-heading font-semibold text-foreground mb-3" data-testid="text-question">
              {question}
            </h2>
            {description && (
              <p className="text-muted-foreground mb-8" data-testid="text-description">
                {description}
              </p>
            )}
          </>
        )}
        <div className="space-y-4">
          {children}
        </div>
      </Card>
    </motion.div>
  );
}
