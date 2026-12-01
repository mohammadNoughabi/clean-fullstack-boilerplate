import { evaluatePasswordStrength } from '../../domain/password-strength';
import { cn } from '@/core/utils/cn';

const BAR_COLORS = ['', 'bg-danger', 'bg-warning', 'bg-secondary', 'bg-success'] as const;

export function PasswordStrengthMeter({ password }: { password: string }) {
  const { score, label } = evaluatePasswordStrength(password);

  return (
    <div className="flex flex-col gap-2" aria-live="polite">
      <div aria-hidden="true" className="grid grid-cols-4 gap-2">
        {[1, 2, 3, 4].map((segment) => (
          <span
            key={segment}
            className={cn(
              'h-2 border-2 border-black',
              segment <= score ? BAR_COLORS[score] : 'bg-white',
            )}
          />
        ))}
      </div>
      <p className="text-sm font-bold">
        Password strength: <span>{label}</span>
      </p>
    </div>
  );
}
