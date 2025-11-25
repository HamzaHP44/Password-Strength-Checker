"use client";

import * as React from 'react';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';
import { Loader2 } from 'lucide-react';

type PasswordStrengthMeterProps = {
  strength: string | null;
  score: number;
  isLoading: boolean;
};

const strengthConfig = {
  weak: {
    colorClass: 'strength-weak',
    text: 'Weak',
  },
  medium: {
    colorClass: 'strength-medium',
    text: 'Medium',
  },
  strong: {
    colorClass: 'strength-strong',
    text: 'Strong',
  },
};

export function PasswordStrengthMeter({
  strength,
  score,
  isLoading,
}: PasswordStrengthMeterProps) {
  const config = strength && strength in strengthConfig ? strengthConfig[strength as keyof typeof strengthConfig] : null;

  return (
    <div className="mt-6">
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-medium">Password Strength</span>
        <div className="flex items-center gap-2">
          {isLoading && <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />}
          <span
            className={cn(
              'text-sm font-semibold transition-colors',
              config?.colorClass ? `text-${config.colorClass}`.replace('bg-', '') : 'text-muted-foreground'
            )}
          >
            {config?.text ?? '...'}
          </span>
        </div>
      </div>
      <Progress
        value={score}
        className={cn('h-2 transition-all', config?.colorClass)}
      />
    </div>
  );
}
