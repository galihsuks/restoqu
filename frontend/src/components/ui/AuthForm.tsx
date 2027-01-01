import { Link, useLocation } from "react-router-dom";
import { ArrowRight, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";

export const AuthForm = ({
  registering = false,
  children,
  busy,
  onSubmit,
  error,
}: {
  registering?: boolean;
  children: React.ReactNode;
  busy: boolean;
  onSubmit: React.FormEventHandler<HTMLFormElement>;
  error?: string;
}) => {
  const { state } = useLocation();
  return (
    <div className="px-3 menu:px-0 space-y-6 md:space-y-7">
      <div className="space-y-1 menu:space-y-2">
        <h1 className="font-display text-2xl leading-tight text-secondary menu:text-3xl">
          {registering ? "Create your account" : "Welcome back"}
        </h1>
        <p className="text-xs menu:text-sm leading-relaxed text-muted">
          {registering
            ? "Save your delivery addresses and track your orders."
            : "Log in to manage your cart and orders."}
        </p>
      </div>
      <Notice>{error}</Notice>
      <form onSubmit={onSubmit} aria-busy={busy} className="space-y-4">
        {children}
        {registering && (
          <p className="-mt-2 text-xs text-muted">Use at least 8 characters for your password.</p>
        )}
        <div className="pt-2">
          <Button full type="submit" disabled={busy}>
            {registering ? "Create account" : "Log in"}
            {busy ? (
              <LoaderCircle aria-hidden="true" className="animate-spin" />
            ) : (
              <ArrowRight aria-hidden="true" />
            )}
          </Button>
        </div>
      </form>
      <p className="flex flex-wrap items-center justify-center gap-x-1.5 gap-y-1 border-t border-line pt-5 text-center text-xs menu:text-sm text-muted">
        {registering ? "Already have an account?" : "New to Restoqu?"}
        <Link
          state={{ returnTo: state?.returnTo }}
          className="font-semibold text-primary underline-offset-4 hover:underline"
          to={registering ? "/login" : "/regist"}
        >
          {registering ? "Log in" : "Create an account"}
        </Link>
      </p>
    </div>
  );
};
