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
import { Eye, EyeOff, ShieldCheck, Sparkles } from 'lucide-react';
import {
  evaluatePasswordStrength,
  type EvaluatePasswordStrengthOutput,
} from '@/ai/flows/evaluate-password-strength';
import { PasswordStrengthMeter } from '@/components/password-strength-meter';
import { PasswordChecklist } from '@/components/password-checklist';
import { useToast } from '@/hooks/use-toast';

// Debounce utility function
function debounce<F extends (...args: any[]) => any>(func: F, waitFor: number) {
  let timeout: ReturnType<typeof setTimeout> | null = null;

  return (...args: Parameters<F>): Promise<ReturnType<F>> => {
    return new Promise(resolve => {
      if (timeout) {
        clearTimeout(timeout);
      }

      timeout = setTimeout(() => resolve(func(...args)), waitFor);
    });
  };
}


export function PasswordStrengthChecker() {
  const [password, setPassword] = React.useState('');
  const [isPasswordVisible, setIsPasswordVisible] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(false);
  const [aiResult, setAiResult] =
    React.useState<EvaluatePasswordStrengthOutput | null>(null);
  const { toast } = useToast();

  // Debounced version of the API call
  const debouncedEvaluate = React.useCallback(
    debounce(async (pwd: string) => {
      try {
        const result = await evaluatePasswordStrength({ password: pwd });
        setAiResult(result);
      } catch (error) {
        console.error('Error evaluating password:', error);
        toast({
          title: 'Evaluation Error',
          description: 'Could not evaluate password strength. Please try again later.',
          variant: 'destructive',
        });
      } finally {
        setIsLoading(false);
      }
    }, 1000), // 1 second debounce delay
    [toast]
  );


  const checks = React.useMemo(() => {
    return {
      length: password.length >= 8,
      uppercase: /[A-Z]/.test(password),
      lowercase: /[a-z]/.test(password),
      number: /[0-9]/.test(password),
      specialChar: /[^A-Za-z0-9]/.test(password),
    };
  }, [password]);

  const allChecksMet = React.useMemo(() => Object.values(checks).every(Boolean), [checks]);

  const handleEvaluate = async () => {
    if (isLoading) return;
    
    if (!password || !allChecksMet) {
      toast({
        title: 'Incomplete Password',
        description:
          'Please ensure your password meets all the criteria before evaluating.',
        variant: 'destructive',
      });
      return;
    }
    setIsLoading(true);
    setAiResult(null);
    await debouncedEvaluate(password);
  };

  const togglePasswordVisibility = () => {
    setIsPasswordVisible((prev) => !prev);
  };

  const overallScore = React.useMemo(() => {
    if (!aiResult) return 0;
    return (
      (aiResult.lengthScore +
        aiResult.characterDiversityScore +
        aiResult.patternScore) /
      3
    );
  }, [aiResult]);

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
        <div className="flex gap-2">
          <div className="relative flex-grow">
            <Input
              type={isPasswordVisible ? 'text' : 'password'}
              placeholder="Enter your password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setAiResult(null);
              }}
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
          <Button
            onClick={handleEvaluate}
            disabled={isLoading || !allChecksMet}
            className="h-12"
          >
            {isLoading ? null : <Sparkles className="mr-2 h-4 w-4" />}
            {isLoading ? 'Evaluating...' : 'Evaluate'}
          </Button>
        </div>

        <PasswordStrengthMeter
          strength={aiResult?.strength.toLowerCase() ?? null}
          score={overallScore}
          isLoading={isLoading}
        />

        <PasswordChecklist checks={checks} />
      </CardContent>
      {aiResult && (
        <CardFooter>
          <div className="text-sm text-muted-foreground w-full bg-muted/50 p-4 rounded-lg border">
            <p className="font-semibold text-foreground mb-1">AI Feedback:</p>
            <p>{aiResult.justification}</p>
          </div>
        </CardFooter>
      )}
    </Card>
  );
}
