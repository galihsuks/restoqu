import { useLogoutMutation } from "@/api/auth/authQuery";
import { Button } from "@/components/ui/Button";
import { RequestError } from "@/components/ui/RequestError";
import { Section } from "@/components/ui/Section";
import { Hero } from "@/components/ui/Hero";
import { NavLink } from "react-router-dom";
import { LogOut, UserRound, ReceiptText } from "lucide-react";

const links = [
  { to: "/account", label: "My account", icon: UserRound },
  { to: "/order", label: "My orders", icon: ReceiptText },
];

export const AccountShell = ({ title, children }: { title: string; children: React.ReactNode }) => {
  const logout = useLogoutMutation();
  return (
    <>
      <Hero title={title} image="account" />
      <Section>
        <div className="grid items-start gap-5 menu:grid-cols-[12rem_minmax(0,1fr)] menu:gap-8 menu:grid-rows-[auto_1fr]">
          <nav
            aria-label="Account navigation"
            className="grid grid-cols-2 gap-1 rounded-2xl bg-light p-1.5 menu:grid-cols-1"
          >
            {links.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                className="flex items-center justify-center gap-2 rounded-xl px-2 py-3 text-xs font-medium text-muted transition-colors hover:text-primary aria-[current=page]:bg-primary aria-[current=page]:text-surface menu:justify-start menu:px-4 menu:text-sm"
              >
                <Icon className="size-4" />
                {label}
              </NavLink>
            ))}
          </nav>
          <div className="min-w-0 space-y-5 menu:col-start-2 menu:row-start-1 menu:row-span-2">
            {children}
          </div>
          <div className="flex flex-col items-center gap-2 menu:col-start-1 menu:row-start-2 menu:items-start">
            <Button variant="plain" disabled={logout.isPending} onClick={() => logout.mutate()}>
              <LogOut /> Log out
            </Button>
            <RequestError error={logout.error} />
          </div>
        </div>
      </Section>
    </>
  );
};
