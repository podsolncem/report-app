import { Button } from "@/components/ui/button";
import { ArrowRight, FileEdit, FilePlus } from "lucide-react";
import { Link } from "wouter";
import JsonUploadZone from "@/components/JsonUploadZone";
import { useBundle } from "@/contexts/BundleContext";
import type { ReportBundle } from "@shared/bundleSchema";

export default function Home() {
  const { bundle, setBundle } = useBundle();

  const handleValidBundle = (bundle: ReportBundle) => {
    setBundle(bundle);
  };

  const handleResetBundle = () => {
    setBundle(null);
  };

  const hasBundleUploaded = bundle !== null && bundle !== undefined;

  return (
    <div className="min-h-screen bg-background flex items-center justify-center py-12 pb-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-heading font-bold text-foreground mb-4">
            Report Consultation Assistant
          </h1>
          
          <p className="text-lg text-muted-foreground">
            Generate comprehensive report specifications through a simple guided consultation.
          </p>
        </div>

        <JsonUploadZone onValidBundle={handleValidBundle} onReset={handleResetBundle} />

        <div className="grid md:grid-cols-2 gap-6 max-w-3xl mx-auto">
          {hasBundleUploaded ? (
            <Link href="/consultation/create">
              <div className="group p-8 border-2 rounded-2xl hover:border-primary hover:bg-accent/50 transition-all cursor-pointer h-full flex flex-col items-center text-center">
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                  <FilePlus className="w-8 h-8 text-primary" />
                </div>
                <h2 className="text-2xl font-semibold mb-3">Create New Report</h2>
                <p className="text-muted-foreground mb-6 flex-1">
                  Start from scratch with an interactive questionnaire to define your report specifications.
                </p>
                <Button size="lg" className="gap-2 w-full group-hover:bg-primary group-hover:text-primary-foreground">
                  Get Started
                  <ArrowRight className="w-5 h-5" />
                </Button>
              </div>
            </Link>
          ) : (
            <div className="p-8 border-2 border-dashed rounded-2xl bg-muted/30 opacity-60 cursor-not-allowed h-full flex flex-col items-center text-center pointer-events-none select-none">
              <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
                <FilePlus className="w-8 h-8 text-muted-foreground" />
              </div>
              <h2 className="text-2xl font-semibold mb-3 text-muted-foreground">Create New Report</h2>
              <p className="text-muted-foreground mb-6 flex-1">
                Upload a Customer Report Bundle above to create a new report.
              </p>
              <Button size="lg" className="gap-2 w-full" disabled>
                Upload Bundle First
                <ArrowRight className="w-5 h-5" />
              </Button>
            </div>
          )}

          {hasBundleUploaded ? (
            <Link href="/consultation/modify">
              <div className="group p-8 border-2 rounded-2xl hover:border-primary hover:bg-accent/50 transition-all cursor-pointer h-full flex flex-col items-center text-center">
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                  <FileEdit className="w-8 h-8 text-primary" />
                </div>
                <h2 className="text-2xl font-semibold mb-3">Modify Existing Report</h2>
                <p className="text-muted-foreground mb-6 flex-1">
                  Update and enhance an existing report with guided change requests and documentation.
                </p>
                <Button size="lg" className="gap-2 w-full group-hover:bg-primary group-hover:text-primary-foreground">
                  Get Started
                  <ArrowRight className="w-5 h-5" />
                </Button>
              </div>
            </Link>
          ) : (
            <div className="p-8 border-2 border-dashed rounded-2xl bg-muted/30 opacity-60 cursor-not-allowed h-full flex flex-col items-center text-center pointer-events-none select-none">
              <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
                <FileEdit className="w-8 h-8 text-muted-foreground" />
              </div>
              <h2 className="text-2xl font-semibold mb-3 text-muted-foreground">Modify Existing Report</h2>
              <p className="text-muted-foreground mb-6 flex-1">
                Upload a Customer Report Bundle above to modify an existing report.
              </p>
              <Button size="lg" className="gap-2 w-full" disabled>
                Upload Bundle First
                <ArrowRight className="w-5 h-5" />
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
