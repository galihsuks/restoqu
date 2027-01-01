import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { Heading } from "@/components/ui/Section";
import { ArrowRight } from "lucide-react";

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
    <div className="space-y-7">
      <p className="text-sm text-muted">
        {registering ? "Already have an account?" : "New to Restoqu?"}{" "}
        <Link
          state={{ returnTo: state?.returnTo }}
          className="font-medium text-primary underline"
          to={registering ? "/login" : "/regist"}
        >
          {registering ? "Log in" : "Create an account"}
        </Link>
      </p>
      <Heading>{registering ? "Create your account" : "Welcome back"}</Heading>
      <Notice>{error}</Notice>
      <form onSubmit={onSubmit} className="space-y-5">
        {children}
        <Button full type="submit" disabled={busy}>
          {registering ? "Create account" : "Log in"}
          <ArrowRight />
        </Button>
      </form>
    </div>
  );
};
