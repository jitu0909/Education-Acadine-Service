export type FieldErrors = Record<string, string>;

export function isBlank(value: string | null | undefined): boolean {
  return !value || !value.trim();
}

export function validateRequired(value: string, label: string): string | null {
  if (isBlank(value)) return `${label} is required`;
  return null;
}

export function validateEmail(value: string): string | null {
  if (isBlank(value)) return "Email is required";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())) {
    return "Enter a valid email address";
  }
  return null;
}

export function validateLoginIdentifier(value: string): string | null {
  if (isBlank(value)) return "Email or mobile is required";
  const trimmed = value.trim();
  if (trimmed.includes("@")) {
    return validateEmail(trimmed);
  }
  const digits = trimmed.replace(/\D/g, "");
  if (digits.length < 10 || digits.length > 15) {
    return "Enter a valid email or 10-digit mobile number";
  }
  return null;
}

export function validateMinLength(value: string, min: number, label: string): string | null {
  const required = validateRequired(value, label);
  if (required) return required;
  if (value.trim().length < min) {
    return `${label} must be at least ${min} characters`;
  }
  return null;
}

export function validatePositiveNumber(value: string, label: string): string | null {
  if (isBlank(value)) return `${label} is required`;
  const num = Number(value);
  if (Number.isNaN(num)) return `${label} must be a number`;
  if (num <= 0) return `${label} must be greater than zero`;
  return null;
}

export function validateNumberInRange(
  value: string,
  label: string,
  min: number,
  max: number
): string | null {
  if (isBlank(value)) return `${label} is required`;
  const num = Number(value);
  if (Number.isNaN(num)) return `${label} must be a number`;
  if (num < min) return `${label} cannot be less than ${min}`;
  if (num > max) return `${label} cannot be more than ${max}`;
  return null;
}

export function normalizeMobileDigits(value: string): string {
  let digits = value.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) {
    digits = digits.slice(2);
  }
  if (digits.length === 11 && digits.startsWith("0")) {
    digits = digits.slice(1);
  }
  return digits;
}

export function validateMobile(value: string, label = "Mobile"): string | null {
  if (isBlank(value)) return null;
  const digits = normalizeMobileDigits(value);
  if (digits.length !== 10) {
    return `${label} must be a 10-digit number`;
  }
  return null;
}

export function formatMobileForApi(value: string): string | null {
  if (isBlank(value)) return null;
  return normalizeMobileDigits(value);
}

export function hasFieldErrors(errors: FieldErrors): boolean {
  return Object.keys(errors).length > 0;
}

export function firstFieldError(errors: FieldErrors): string | null {
  const values = Object.values(errors);
  return values.length > 0 ? values[0] : null;
}

export function mergeFieldErrors(
  clientErrors: FieldErrors,
  serverFields?: Record<string, string>
): FieldErrors {
  if (!serverFields) return clientErrors;
  return { ...clientErrors, ...serverFields };
}

export type ApiErrorLike = Error & {
  code?: string;
  fields?: Record<string, string>;
};

export function getApiErrorMessage(error: unknown, fallback = "Something went wrong"): string {
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}

export function getApiFieldErrors(error: unknown): FieldErrors {
  const apiError = error as ApiErrorLike;
  return apiError.fields ?? {};
}
