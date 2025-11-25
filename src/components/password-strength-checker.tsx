"use client";

import * as React from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Eye, EyeOff, ShieldCheck } from 'lucide-react';
import { PasswordStrengthMeter } from '@/components/password-strength-meter';
import { PasswordChecklist } from '@/components/password-checklist';

type Strength = 'weak' | 'medium' | 'strong' | null;

export function PasswordStrengthChecker() {
  const [password, setPassword] = React.useState('');
  const [isPasswordVisible, setIsPasswordVisible] = React.useState(false);

  const checks = React.useMemo(() => {
    return {
      length: password.length >= 8,
      uppercase: /[A-Z]/.test(password),
      lowercase: /[a-z]/.test(password),
      number: /[0-9]/.test(password),
      specialChar: /[^A-Za-z0-9]/.test(password),
    };
  }, [password]);

  const { strength, score } = React.useMemo(() => {
    let satisfiedChecks = 0;
    for (const key in checks) {
      if (checks[key as keyof typeof checks]) {
        satisfiedChecks++;
      }
    }
    
    let score = (satisfiedChecks / Object.keys(checks).length) * 100;
    let strength: Strength = null;

    if (password.length === 0) {
      score = 0;
      strength = null;
    } else if (score < 50) {
      strength = 'weak';
    } else if (score < 100) {
      strength = 'medium';
    } else {
      strength = 'strong';
    }
    
    return { strength, score };

  }, [password, checks]);

  const togglePasswordVisibility = () => {
    setIsPasswordVisible((prev) => !prev);
  };

  return (
    <Card className="w-full max-w-2xl shadow-2xl">
      <CardHeader>
        <div className="flex items-center gap-3">
          <ShieldCheck className="h-8 w-8 text-primary" />
          <div>
            <CardTitle className="text-2xl font-headline">
              Password Strength Checker
            </CardTitle>
            <CardDescription>
              Enter a password to evaluate its strength.
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="relative">
            <Input
              type={isPasswordVisible ? 'text' : 'password'}
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="pr-12 text-lg h-12"
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="absolute top-1/2 right-2 -translate-y-1/2 h-8 w-8"
              onClick={togglePasswordVisibility}
              aria-label={
                isPasswordVisible ? 'Hide password' : 'Show password'
              }
            >
              {isPasswordVisible ? (
                <EyeOff className="h-5 w-5" />
              ) : (
                <Eye className="h-5 w-5" />
              )}
            </Button>
        </div>

        <PasswordStrengthMeter
          strength={strength}
          score={score}
          isLoading={false}
        />

        <PasswordChecklist checks={checks} />
      </CardContent>
       <CardFooter>
          <div className="text-sm text-muted-foreground w-full bg-muted/50 p-4 rounded-lg border">
            <p className="font-semibold text-foreground mb-1">How is strength calculated?</p>
            <p>Strength is determined by how many of the basic criteria your password meets. A stronger password is longer and contains a mix of uppercase letters, lowercase letters, numbers, and special characters.</p>
          </div>
        </CardFooter>
    </Card>
  );
}
