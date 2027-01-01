import { usePageTitle } from "@/hooks/usePageTitle";
import { useAuthStore } from "@/store/authStore";
import { Heading, Panel } from "@/components/ui/Section";
import { AccountShell } from "@/components/ui/AccountShell";

export const AccountPage = () => {
  usePageTitle("Account");
  const user = useAuthStore((state) => state.session?.user);

  return (
    <AccountShell title="My account">
      <Panel>
        <Heading>Profile</Heading>
        <dl className="space-y-2">
          <dt className="text-sm text-muted">Full name</dt>
          <dd>{user?.full_name}</dd>
          <dt className="text-sm text-muted">Email</dt>
          <dd className="break-all">{user?.email}</dd>
        </dl>
      </Panel>
    </AccountShell>
  );
};
