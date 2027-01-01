import { useLogoutMutation } from "@/api/auth/authQuery";
import { Button } from "@/components/ui/Button";
import { RequestError } from "@/components/ui/RequestError";
import { Section } from "@/components/ui/Section";
import { Hero } from "@/components/ui/Hero";
import { NavLink } from "react-router-dom";
import { LogOut } from "lucide-react";

export const AccountShell = ({ title, children }: { title: string; children: React.ReactNode }) => {
  const logout = useLogoutMutation();
  return (
    <>
      <Hero title={title} image="account" />
      <Section>
        <div className="grid gap-6 menu:grid-cols-[12rem_minmax(0,1fr)]">
          <aside className="space-y-4">
            <nav className="flex flex-wrap gap-4 text-sm text-muted menu:flex-col">
              <NavLink
                className="aria-[current=page]:font-semibold aria-[current=page]:text-primary"
                to="/account"
              >
                My account
              </NavLink>
              <NavLink
                className="aria-[current=page]:font-semibold aria-[current=page]:text-primary"
                to="/order"
              >
                My orders
              </NavLink>
            </nav>
            <Button variant="outline" disabled={logout.isPending} onClick={() => logout.mutate()}>
              <LogOut />
              Log out
            </Button>
            <RequestError error={logout.error} />
          </aside>
          <div className="space-y-5">{children}</div>
        </div>
      </Section>
    </>
  );
};
