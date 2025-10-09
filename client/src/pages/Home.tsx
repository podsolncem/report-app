import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, FileText, Sparkles, BarChart3, Clock } from "lucide-react";
import { Link } from "wouter";

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="py-20 md:py-28">
          <div className="text-center max-w-3xl mx-auto">
            <Badge variant="secondary" className="mb-6">
              <Sparkles className="w-3 h-3 mr-1" />
              AI-Powered Report Specification
            </Badge>
            
            <h1 className="text-4xl md:text-6xl font-heading font-bold text-foreground mb-6">
              Generate Detailed Report Specifications
            </h1>
            
            <p className="text-lg md:text-xl text-muted-foreground mb-8">
              Our interactive consultation guides you through a simple questionnaire to automatically create comprehensive report specifications with AI-powered analysis.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/consultation">
                <Button size="lg" className="gap-2 w-full sm:w-auto" data-testid="button-start-consultation">
                  Start New Consultation
                  <ArrowRight className="w-5 h-5" />
                </Button>
              </Link>
              <Button size="lg" variant="outline" className="w-full sm:w-auto" data-testid="button-learn-more">
                Learn More
              </Button>
            </div>

            <div className="flex items-center justify-center gap-6 mt-8 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4" />
                <span>5 min average</span>
              </div>
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4" />
                <span>Complete specs</span>
              </div>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-6 mt-20">
            <Card className="p-6">
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                <FileText className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-lg font-heading font-semibold text-foreground mb-2">
                Interactive Questions
              </h3>
              <p className="text-muted-foreground">
                Conversational flow that adapts to your answers, making the process simple and intuitive.
              </p>
            </Card>

            <Card className="p-6">
              <div className="w-12 h-12 bg-chart-2/10 rounded-lg flex items-center justify-center mb-4">
                <Sparkles className="w-6 h-6 text-chart-2" />
              </div>
              <h3 className="text-lg font-heading font-semibold text-foreground mb-2">
                AI Analysis
              </h3>
              <p className="text-muted-foreground">
                Smart extraction of requirements from your responses to create detailed specifications.
              </p>
            </Card>

            <Card className="p-6">
              <div className="w-12 h-12 bg-chart-3/10 rounded-lg flex items-center justify-center mb-4">
                <BarChart3 className="w-6 h-6 text-chart-3" />
              </div>
              <h3 className="text-lg font-heading font-semibold text-foreground mb-2">
                Visual Mockups
              </h3>
              <p className="text-muted-foreground">
                Automated generation of report layouts, charts, and detailed technical descriptions.
              </p>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
