import { colors } from '@/lib/colors';

interface ProgressIndicatorProps {
    steps: string[];
    stepLabels: string[];
    currentStepIndex: number;
}

export function ProgressIndicator({ steps, stepLabels, currentStepIndex }: ProgressIndicatorProps) {
    return (
        <div className="flex items-center justify-center mb-6">
            <div className="flex space-x-2">
                {steps.map((s, index) => (
                    <div
                        key={s}
                        className={`h-2 w-2 rounded-full ${
                            index <= currentStepIndex ? '' : 'bg-gray-300'
                        } transition-colors duration-200`}
                        style={index <= currentStepIndex ? { backgroundColor: colors.pink } : {}}
                        title={stepLabels[index]}
                    />
                ))}
            </div>
        </div>
    );
}

