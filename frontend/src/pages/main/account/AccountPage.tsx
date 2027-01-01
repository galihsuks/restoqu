import { useState } from "react";
import { Pencil, KeyRound } from "lucide-react";
import { usePageMeta } from "@/hooks/usePageMeta";
import { useAuthStore } from "@/store/authStore";
import { Heading, Panel } from "@/components/ui/Section";
import { AccountShell } from "@/components/ui/AccountShell";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { AddressBook } from "@/components/shared/AddressBook";
import { ProfileForm, PasswordForm } from "./components/ProfileForms";

export const AccountPage = () => {
  usePageMeta({ title: "My account" });
  const user = useAuthStore((state) => state.session?.user);
  const [editing, setEditing] = useState<"profile" | "password">();
  const [message, setMessage] = useState("");
  if (!user) return null;
  const actions = {
    onCancel: () => setEditing(undefined),
    onSaved: () => {
      setMessage(editing === "password" ? "Password changed." : "Profile updated.");
      setEditing(undefined);
    },
  };
  return (
    <AccountShell title="My account">
      <Panel>
        <Heading>{editing === "password" ? "Change password" : "Profile"}</Heading>
        {editing === "profile" ? (
          <ProfileForm user={user} {...actions} />
        ) : editing === "password" ? (
          <PasswordForm {...actions} />
        ) : (
          <>
            <Notice tone="success">{message}</Notice>
            <div className="flex items-center gap-3 menu:gap-4">
              <span
                aria-hidden="true"
                className="grid size-10 menu:size-12 shrink-0 place-items-center rounded-full bg-primary/10 font-display text-lg md:text-xl text-primary"
              >
                {user.full_name?.trim().charAt(0).toUpperCase() ||
                  user.email.charAt(0).toUpperCase()}
              </span>
              <div className="min-w-0 wrap-anywhere">
                <p className="text-sm menu:text-base font-semibold text-secondary">
                  {user.full_name}
                </p>
                <p className="text-xs menu:text-sm text-muted">{user.email}</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 border-t border-line pt-4">
              <Button
                variant="outline"
                onClick={() => {
                  setMessage("");
                  setEditing("profile");
                }}
              >
                <Pencil />
                Edit profile
              </Button>
              <Button
                variant="plain"
                onClick={() => {
                  setMessage("");
                  setEditing("password");
                }}
              >
                <KeyRound />
                Change password
              </Button>
            </div>
          </>
        )}
      </Panel>
      <Panel>
        <Heading>Delivery addresses</Heading>
        <AddressBook />
      </Panel>
    </AccountShell>
  );
};
