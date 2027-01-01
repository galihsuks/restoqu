const tones = {
  danger: "text-danger bg-danger/10",
  success: "text-success bg-success/10",
  info: "text-info bg-info/10",
  warning: "text-warning bg-warning/10",
};
export const Notice = ({
  children,
  tone = "danger",
}: {
  children: React.ReactNode;
  tone?: keyof typeof tones;
}) =>
  children ? (
    <p
      role={tone === "danger" ? "alert" : "status"}
      className={"rounded-xl px-4 py-3 text-xs menu:text-sm " + tones[tone]}
    >
      {children}
    </p>
  ) : null;
export const EmptyState = ({ children }: { children: React.ReactNode }) => (
  <div className="rounded-2xl bg-light px-5 py-6 menu:py-8 text-center text-xs menu:text-sm text-muted">
    {children}
  </div>
);
