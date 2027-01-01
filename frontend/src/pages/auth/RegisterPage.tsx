import { useForm } from "react-hook-form";
import { usePageMeta } from "@/hooks/usePageMeta";
import { useLocation, useNavigate } from "react-router-dom";
import { errorMessage } from "@/api/apiError";
import { useRegisterMutation } from "@/api/auth/authQuery";
import { registerSchema } from "@/schemas/authSchema";
import { Field, Input } from "@/components/ui/Field";
import { PasswordField } from "@/components/ui/PasswordField";
import { AuthForm } from "@/components/ui/AuthForm";
import { zodResolver } from "@hookform/resolvers/zod";

export const RegisterPage = () => {
  usePageMeta({ title: "Register" });

  const { state } = useLocation();
  const navigate = useNavigate();
  const mutation = useRegisterMutation();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(registerSchema) });

  const error = Object.values(errors)[0]?.message || errorMessage(mutation.error);
  const onSubmit = handleSubmit((values) =>
    mutation.mutate(values, {
      onSuccess: (message) => navigate("/login", { state: { message, returnTo: state?.returnTo } }),
    }),
  );

  return (
    <AuthForm registering onSubmit={onSubmit} busy={mutation.isPending} error={error || undefined}>
      <Field label="Full name">
        <Input
          placeholder="Your full name"
          required
          autoComplete="name"
          {...register("full_name")}
        />
      </Field>
      <Field label="Email">
        <Input
          placeholder="you@example.com"
          required
          type="email"
          autoComplete="email"
          {...register("email")}
        />
      </Field>
      <PasswordField autoComplete="new-password" field={register("password")} />
    </AuthForm>
  );
};
