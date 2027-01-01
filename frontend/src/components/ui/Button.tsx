import { Link } from "react-router-dom";

type Variant = "primary" | "secondary" | "outline" | "light" | "lightOutline" | "danger" | "plain";
const variants: Record<Variant, string> = {
  primary: "bg-primary text-surface hover:bg-secondary",
  secondary: "bg-secondary text-surface hover:bg-primary",
  outline: "border border-primary text-primary hover:bg-primary hover:text-surface",
  light: "bg-surface text-primary hover:bg-accent hover:text-dark",
  lightOutline: "border border-surface text-surface hover:bg-surface hover:text-primary",
  danger: "bg-danger text-surface hover:bg-dark",
  plain: "text-primary hover:bg-primary/10",
};
type Options = { variant?: Variant; full?: boolean };
const classes = ({ variant = "primary", full }: Options) =>
  [
    "inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-xs md:text-sm font-medium transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-info disabled:opacity-50 disabled:cursor-not-allowed [&_svg]:size-4",
    variants[variant],
    full ? "w-full" : "w-fit",
  ].join(" ");

export const Button = ({
  variant,
  full,
  type = "button",
  ...props
}: Options & Omit<React.ComponentProps<"button">, "className">) => (
  <button type={type} className={classes({ variant, full })} {...props} />
);
export const ButtonLink = ({
  variant,
  full,
  ...props
}: Options & Omit<React.ComponentProps<typeof Link>, "className">) => (
  <Link className={classes({ variant, full })} {...props} />
);
export const IconButton = ({
  label,
  danger,
  ...props
}: { label: string; danger?: boolean } & React.ComponentProps<"button">) => (
  <button
    type="button"
    aria-label={label}
    title={label}
    className={
      "inline-grid size-6 menu:size-9 shrink-0 cursor-pointer place-items-center rounded-full transition-colors disabled:opacity-50 [&_svg]:size-4 " +
      (danger ? "text-danger hover:bg-danger/10" : "text-primary hover:bg-primary/10")
    }
    {...props}
  />
);
