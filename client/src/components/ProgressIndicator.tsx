interface ProgressIndicatorProps {
  currentStep: number;
  totalSteps: number;
  steps: string[];
}

export default function ProgressIndicator({ currentStep, totalSteps, steps }: ProgressIndicatorProps) {
  const progressPercentage = ((currentStep - 1) / (totalSteps - 1)) * 100;
  
  return (
    <div className="w-full max-w-4xl mx-auto mb-6">
      {/* Simple Progress Bar */}
      <div className="relative">
        <div className="w-full bg-gray-200 rounded-full h-1">
          <div 
            className="bg-[#FF63E9] h-1 rounded-full transition-all duration-500 ease-out"
            style={{ width: `${progressPercentage}%` }}
          />
        </div>
        
        {/* Minimal Step Info */}
        <div className="flex justify-between items-center mt-2">
          <span className="text-sm text-gray-600">
            {steps[currentStep - 1]}
          </span>
          <span className="text-xs text-gray-400">
            {currentStep}/{totalSteps}
          </span>
        </div>
      </div>
    </div>
  );
}