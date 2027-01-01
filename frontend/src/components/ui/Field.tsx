export const Field = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <label className="flex min-w-0 flex-1 flex-col gap-1.5 text-xs menu:text-sm font-medium text-secondary">
    {label}
    {children}
  </label>
);

const control =
  "w-full min-w-0 rounded-xl border border-line bg-surface px-3 py-2.5 text-xs menu:text-sm font-normal text-dark outline-none placeholder:text-muted focus:border-primary focus:ring-2 focus:ring-primary/15 disabled:bg-light disabled:text-muted";
export const Input = ({ className = "", ...props }: React.ComponentProps<"input">) => (
  <input className={control + " " + className} {...props} />
);
export const Textarea = (props: React.ComponentProps<"textarea">) => (
  <textarea className={control} {...props} />
);
