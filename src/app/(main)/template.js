// A template mounts again on every page change, so each page rises into place
export default function PageTemplate({ children }) {
  return <div className="animate-[page-enter_500ms_var(--ease-out)]">{children}</div>;
}
