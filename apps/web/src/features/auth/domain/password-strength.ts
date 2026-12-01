export type PasswordStrengthScore = 0 | 1 | 2 | 3 | 4;

export interface PasswordStrength {
  readonly score: PasswordStrengthScore;
  readonly label: string;
}

const LABELS = ['Too weak', 'Weak', 'Fair', 'Good', 'Strong'] as const;

/** Scores a password on four independent checks: length, length+, mixed case, and digit+symbol. */
export function evaluatePasswordStrength(password: string): PasswordStrength {
  if (password.length === 0) {
    return { score: 0, label: 'Not set' };
  }

  let score = 0;
  if (password.length >= 8) score += 1;
  if (password.length >= 12) score += 1;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score += 1;
  if (/\d/.test(password) && /[^A-Za-z0-9]/.test(password)) score += 1;

  // Passwords shorter than the minimum never score above "Weak", regardless of variety.
  if (password.length < 8) score = Math.min(score, 1);

  const clamped = Math.min(score, 4) as PasswordStrengthScore;
  return { score: clamped, label: LABELS[clamped] };
}
