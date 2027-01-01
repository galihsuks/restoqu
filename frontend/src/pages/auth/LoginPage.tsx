import { useForm } from "react-hook-form";
import { usePageMeta } from "@/hooks/usePageMeta";
import { useLocation } from "react-router-dom";
import { errorMessage } from "@/api/apiError";
import { useLoginMutation } from "@/api/auth/authQuery";
import { loginSchema } from "@/schemas/authSchema";
import { Field, Input } from "@/components/ui/Field";
import { Notice } from "@/components/ui/Notice";
import { PasswordField } from "@/components/ui/PasswordField";
import { AuthForm } from "@/components/ui/AuthForm";
import { zodResolver } from "@hookform/resolvers/zod";

export const LoginPage = () => {
  usePageMeta({ title: "Login" });

  const mutation = useLoginMutation();
  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm({ resolver: zodResolver(loginSchema) });
  const { state } = useLocation();
  const error = Object.values(errors)[0]?.message || errorMessage(mutation.error);
  const onSubmit = handleSubmit((values) => mutation.mutate(values));

  return (
    <AuthForm onSubmit={onSubmit} busy={mutation.isPending} error={error || undefined}>
      {!isDirty && state?.message && <Notice tone="success">{state.message}</Notice>}
      <Field label="Email">
        <Input
          placeholder="you@example.com"
          required
          type="email"
          autoComplete="email"
          {...register("email")}
        />
      </Field>
      <PasswordField autoComplete="current-password" field={register("password")} />
    </AuthForm>
  );
};
