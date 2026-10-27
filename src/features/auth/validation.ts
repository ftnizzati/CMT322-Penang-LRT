export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const normalizeEmail = (value: string) => value.trim().toLowerCase();

export function validateName(value: string): string | undefined {
  const v = value.trim();
  if (!v) return "Enter your full name.";
  if (v.length < 2) return "Your name must be at least 2 characters.";
  if (v.length > 80) return "Your name must be 80 characters or fewer.";
}

export function validateEmail(value: string): string | undefined {
  const v = value.trim();
  if (!v) return "Enter your email address.";
  if (!EMAIL_PATTERN.test(v)) return "Enter a valid email address, for example name@example.com.";
}

export function validateNewPassword(value: string): string | undefined {
  if (!value) return "Enter a password.";
  if (value.length < 8) return "Your password must be at least 8 characters.";
  if (!/[A-Za-z]/.test(value) || !/\d/.test(value)) {
    return "Your password must include at least one letter and one number.";
  }
}

export function validateConfirm(password: string, confirm: string): string | undefined {
  if (!confirm) return "Confirm your password.";
  if (password !== confirm) return "Passwords do not match.";
}