import { useState } from "react";
import { type UseFormRegisterReturn } from "react-hook-form";
import { IconButton } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Field";
import { Eye, EyeOff } from "lucide-react";

export const PasswordField = ({
  field,
  label = "Password",
  autoComplete,
}: {
  field: UseFormRegisterReturn;
  label?: string;
  autoComplete?: "current-password" | "new-password";
}) => {
  const [visible, setVisible] = useState(false);
  return (
    <div className="relative">
      <Field label={label}>
        <Input
          placeholder={label}
          autoComplete={autoComplete}
          className="pr-12"
          required
          type={visible ? "text" : "password"}
          {...field}
        />
      </Field>
      <div className="absolute right-1.5 menu:right-1 bottom-1">
        <IconButton
          label={(visible ? "Hide " : "Show ") + label.toLowerCase()}
          onClick={() => setVisible(!visible)}
        >
          {visible ? <EyeOff /> : <Eye />}
        </IconButton>
      </div>
    </div>
  );
};
