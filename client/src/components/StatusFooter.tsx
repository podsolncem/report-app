import { useLocation } from "wouter";
import { useBundle } from "@/contexts/BundleContext";

export default function StatusFooter() {
  const { bundle, setBundle, selectedReportId } = useBundle();
  const [location] = useLocation();
  const isHomePage = location === "/";

  const handleClearBundle = () => {
    setBundle(null);
  };

  if (!bundle) {
    return null;
  }

  const selectedReport = selectedReportId 
    ? bundle.reports.find(r => r.report_id === selectedReportId)
    : null;

  return (
    <>
      <div className="h-10" />
      <footer className="border-t border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-950/20 fixed bottom-0 left-0 right-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2">
          <div className="flex items-center justify-between">
            <span className="text-sm text-green-700 dark:text-green-400 font-medium">
              ✓ Bundle: {bundle.bundle_name}
              {selectedReport && (
                <span className="ml-2">→ Report: {selectedReport.report_name}</span>
              )}
            </span>
            {isHomePage && (
              <button
                onClick={handleClearBundle}
                className="text-sm text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 underline font-medium"
              >
                Clear Bundle
              </button>
            )}
          </div>
        </div>
      </footer>
    </>
  );
}
