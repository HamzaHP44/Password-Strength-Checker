"use client";

import * as React from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

type PasswordChecklistProps = {
  checks: {
    length: boolean;
    uppercase: boolean;
    lowercase: boolean;
    number: boolean;
    specialChar: boolean;
  };
};

const criteria = [
  { key: 'length', label: 'At least 8 characters' },
  { key: 'uppercase', label: 'Contains an uppercase letter' },
  { key: 'lowercase', label: 'Contains a lowercase letter' },
  { key: 'number', label: 'Contains a number' },
  { key: 'specialChar', label: 'Contains a special character' },
] as const;

export function PasswordChecklist({ checks }: PasswordChecklistProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2 mt-4">
      {criteria.map((item) => {
        const met = checks[item.key];
        return (
          <div key={item.key} className="flex items-center gap-2">
            {met ? (
              <CheckCircle2 className="h-5 w-5 text-success" />
            ) : (
              <XCircle className="h-5 w-5 text-muted-foreground" />
            )}
            <span
              className={cn(
                'text-sm',
                met ? 'text-foreground' : 'text-muted-foreground'
              )}
            >
              {item.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}
