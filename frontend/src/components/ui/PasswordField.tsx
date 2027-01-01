import { useState } from "react";
import { type UseFormRegisterReturn } from "react-hook-form";
import { IconButton } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Field";
import { Eye, EyeOff } from "lucide-react";

export const PasswordField = ({ field }: { field: UseFormRegisterReturn }) => {
  const [visible, setVisible] = useState(false);
  return (
    <div className="relative">
      <Field label="Password">
        <Input
          placeholder="Password"
          className="pr-12"
          required
          type={visible ? "text" : "password"}
          {...field}
        />
      </Field>
      <div className="absolute right-1 bottom-1">
        <IconButton
          label={visible ? "Hide password" : "Show password"}
          onClick={() => setVisible(!visible)}
        >
          {visible ? <EyeOff /> : <Eye />}
        </IconButton>
      </div>
    </div>
  );
};
