import { cn } from "@/lib/utils";

// Label, control and message, with the error tied to the control for screen readers
const Field = ({ label, htmlFor, error, hint, children, className, optional }) => (
  <div className={cn("flex flex-col gap-2", className)}>
    {label && (
      <label htmlFor={htmlFor} className="text-[0.92rem] text-ink">
        {label}
        {optional && <span className="ml-1.5 text-steel">(optional)</span>}
      </label>
    )}
    {children}
    {error ? (
      <p id={htmlFor ? `${htmlFor}-error` : undefined} className="text-sm text-danger" role="alert">{error}</p>
    ) : hint ? (
      <p className="text-sm text-steel">{hint}</p>
    ) : null}
  </div>
);

export default Field;
