// Password rules from the brief: at least 6 characters, one uppercase and one lowercase letter.
// Shared by the register form (live checks) and the auth server (final check).
export const passwordRules = [
  { id: "length", label: "At least 6 characters", test: (value) => value.length >= 6 },
  { id: "upper", label: "One uppercase letter", test: (value) => /[A-Z]/.test(value) },
  { id: "lower", label: "One lowercase letter", test: (value) => /[a-z]/.test(value) },
];

export const passwordError = (value = "") => {
  const failed = passwordRules.find((rule) => !rule.test(value));
  return failed ? `Password needs ${failed.label.toLowerCase()}.` : null;
};

export const isValidEmail = (value = "") => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());
