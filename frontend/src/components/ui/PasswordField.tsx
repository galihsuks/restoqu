import { useState } from "react";
import type { UseFormRegisterReturn } from "react-hook-form";
import { FaEyeSlash, FaEye } from "react-icons/fa6";
export const PasswordField = ({ field }: { field: UseFormRegisterReturn }) => {
  const [showPass, setShowPass] = useState(false);
  return (
    <div className="mb-7">
      <p className="text-sm mb-2 text-biru">Password</p>
      <div className="form-input">
        <input required placeholder="password" type={showPass ? "text" : "password"} {...field} />
        <span
          role="button"
          tabIndex={0}
          aria-label="Show password"
          aria-pressed={showPass}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              setShowPass((prev) => !prev);
            }
          }}
          onClick={() => {
            setShowPass((prev) => !prev);
          }}
          className={showPass ? "active" : ""}
        >
          {showPass ? <FaEyeSlash /> : <FaEye />}
        </span>
      </div>
    </div>
  );
};
