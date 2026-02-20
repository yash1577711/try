import { Lock, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useLocation } from 'wouter';
import { colors } from '@/lib/colors';

interface FeatureLockProps {
  featureName?: string;
  description?: string;
  className?: string;
  showOverlay?: boolean;
}

export default function FeatureLock({ 
  featureName = 'pro Feature', 
  description = 'Upgrade to pro to unlock this feature',
  className = '',
  showOverlay = true
}: FeatureLockProps) {
  const [, setLocation] = useLocation();

  const handleUpgrade = () => {
    // Navigate to subscription/upgrade page
    setLocation('/subscription-selection');
  };

  if (!showOverlay) {
    return (
      <div className={`flex flex-col items-center justify-center p-8 bg-white rounded-lg ${className}`} style={{ border: 'none' }}>
        <div className="w-16 h-16 rounded-full flex items-center justify-center mb-4" style={{ backgroundColor: 'rgba(255, 99, 233, 0.1)' }}>
          <Lock className="w-8 h-8" style={{ color: colors.pink }} />
        </div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">{featureName}</h3>
        <p className="text-sm text-gray-600 mb-6 text-center max-w-sm">{description}</p>
        <Button 
          onClick={handleUpgrade}
          style={{ backgroundColor: colors.pink, color: 'white' }}
          onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#E452E1'}
          onMouseLeave={(e) => e.currentTarget.style.backgroundColor = colors.pink}
        >
          <Sparkles className="w-4 h-4 mr-2" />
          Upgrade to pro
        </Button>
      </div>
    );
  }

  return (
    <div className={`relative ${className}`}>
      {/* Blurred content overlay */}
      <div className="absolute inset-0 bg-white/80 backdrop-blur-sm z-10 flex flex-col items-center justify-center rounded-lg">
        <div className="flex flex-col items-center p-6">
          <div className="w-12 h-12 rounded-full flex items-center justify-center mb-3" style={{ backgroundColor: 'rgba(255, 99, 233, 0.1)' }}>
            <Lock className="w-6 h-6" style={{ color: colors.pink }} />
          </div>
          <div className="bg-white px-3 py-1 rounded-full mb-3">
            <span className="text-xs font-semibold uppercase tracking-wide" style={{ color: colors.pink }}>pro Feature</span>
          </div>
          <h3 className="text-base font-semibold text-gray-900 mb-1">{featureName}</h3>
          <p className="text-xs text-gray-600 mb-4 text-center max-w-xs">{description}</p>
          <Button 
            onClick={handleUpgrade}
            size="sm"
            style={{ backgroundColor: colors.pink, color: 'white' }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#E452E1'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = colors.pink}
          >
            <Sparkles className="w-3 h-3 mr-2" />
            Upgrade to pro
          </Button>
        </div>
      </div>
    </div>
  );
}

