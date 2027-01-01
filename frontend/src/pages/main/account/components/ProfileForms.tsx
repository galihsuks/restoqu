import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useUpdateProfileMutation } from "@/api/auth/authQuery";
import { profileSchema, passwordSchema } from "@/schemas/authSchema";
import type { User } from "@/interfaces/auth";
import { Field, Input } from "@/components/ui/Field";
import { PasswordField } from "@/components/ui/PasswordField";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { RequestError } from "@/components/ui/RequestError";

type Actions = { onCancel: () => void; onSaved: () => void };

const FormActions = ({ busy, onCancel }: { busy: boolean; onCancel: () => void }) => (
  <div className="flex flex-wrap justify-end gap-2">
    <Button variant="plain" disabled={busy} onClick={onCancel}>
      Cancel
    </Button>
    <Button disabled={busy} type="submit">
      {busy ? "Saving…" : "Save changes"}
    </Button>
  </div>
);

export const ProfileForm = ({ user, onCancel, onSaved }: Actions & { user: User }) => {
  const update = useUpdateProfileMutation();
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(profileSchema),
    shouldUnregister: true,
    defaultValues: { full_name: user.full_name, email: user.email },
  });
  const changingEmail = (watch("email") ?? "").trim().toLowerCase() !== user.email.toLowerCase();
  return (
    <form
      className="space-y-4"
      onSubmit={handleSubmit((values) => update.mutate(values, { onSuccess: onSaved }))}
    >
      <RequestError error={update.error} />
      <Notice>{Object.values(errors)[0]?.message}</Notice>
      <Field label="Full name">
        <Input required autoComplete="name" {...register("full_name")} />
      </Field>
      <Field label="Email">
        <Input required type="email" autoComplete="email" maxLength={255} {...register("email")} />
      </Field>
      {changingEmail && (
        <>
          <PasswordField
            label="Current password"
            autoComplete="current-password"
            field={register("current_password")}
          />
          <p className="text-xs text-muted">Changing your email signs you out on other devices.</p>
        </>
      )}
      <FormActions busy={update.isPending} onCancel={onCancel} />
    </form>
  );
};

export const PasswordForm = ({ onSaved, onCancel }: Actions) => {
  const update = useUpdateProfileMutation();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(passwordSchema) });
  return (
    <form
      className="space-y-4"
      onSubmit={handleSubmit(({ current_password, new_password }) =>
        update.mutate({ current_password, new_password }, { onSuccess: onSaved }),
      )}
    >
      <RequestError error={update.error} />
      <Notice>{Object.values(errors)[0]?.message}</Notice>
      <PasswordField
        label="Current password"
        autoComplete="current-password"
        field={register("current_password")}
      />
      <PasswordField
        label="New password"
        autoComplete="new-password"
        field={register("new_password")}
      />
      <PasswordField
        label="Confirm new password"
        autoComplete="new-password"
        field={register("confirm_password")}
      />
      <p className="text-[11px] menu:text-xs text-muted">
        Use at least 8 characters. Saving signs you out on other devices.
      </p>
      <FormActions busy={update.isPending} onCancel={onCancel} />
    </form>
  );
};
