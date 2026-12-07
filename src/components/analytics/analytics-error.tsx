import { AlertCircle, RefreshCw } from "lucide-react";

interface AnalyticsErrorProps {
  message?: string;
  onRetry?: () => void;
}

export function AnalyticsError({
  message = "Failed to load analytics data. Please try again.",
  onRetry,
}: AnalyticsErrorProps) {
  return (
    <div className="rounded-2xl border border-[#DF6153]/30 bg-white p-8 text-center space-y-4 max-w-lg mx-auto my-12 shadow-[0_2px_10px_rgba(223,97,83,0.06)]">
      <div className="size-12 rounded-full bg-[#F4DAD5] text-[#DF6153] flex items-center justify-center mx-auto">
        <AlertCircle className="size-6" />
      </div>
      <div>
        <h3 className="text-base font-semibold text-[#141D18]">
          Error Loading Analytics
        </h3>
        <p className="text-xs md:text-sm text-[#6B7280] mt-1">{message}</p>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-2 rounded-lg bg-[#1C6440] hover:bg-[#165134] text-white px-4 py-2 text-xs md:text-sm font-medium transition-colors cursor-pointer"
        >
          <RefreshCw className="size-3.5 md:size-4" />
          <span>Try Again</span>
        </button>
      )}
    </div>
  );
}
