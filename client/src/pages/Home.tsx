import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { Link } from "wouter";

export default function Home() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <h1 className="text-4xl md:text-5xl font-heading font-bold text-foreground mb-4">
            Report Consultation Assistant
          </h1>
          
          <p className="text-lg text-muted-foreground mb-8">
            Generate comprehensive report specifications through a simple guided consultation.
          </p>

          <Link href="/consultation">
            <Button size="lg" className="gap-2" data-testid="button-start-consultation">
              Start Consultation
              <ArrowRight className="w-5 h-5" />
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
