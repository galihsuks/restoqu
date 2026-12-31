import { PasswordField } from "@/components/ui/PasswordField";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRegisterMutation } from "@/api/auth/authQuery";
import { usePageTitle } from "@/hooks/usePageTitle";
import { useViewportWidth } from "@/hooks/useViewportWidth";
import { errorMessage } from "@/api/apiError";
import { registerSchema } from "@/schemas/authSchema";
import { FaArrowRightLong, FaArrowLeftLong } from "react-icons/fa6";

export const RegisterPage = () => {
  const width = useViewportWidth();
  usePageTitle("Register");

  const navigate = useNavigate();
  const mutation = useRegisterMutation();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(registerSchema) });

  const error = Object.values(errors)[0]?.message || errorMessage(mutation.error);
  const onSubmit = handleSubmit((values) =>
    mutation.mutate(values, { onSuccess: (message) => navigate("/login", { state: { message } }) }),
  );

  return (
    <div>
      {width <= 700 && (
        <Link
          to={"/product"}
          className="mb-2 bg-gray-100 py-2 px-5 text-ungu"
          style={{
            display: "block",
            width: "fit-content",
            borderRadius: "3em",
          }}
        >
          <FaArrowLeftLong />
        </Link>
      )}
      <div className="flex justify-end items-center gap-3 mb-5">
        <p className="text-sm">Already have an account?</p>
        <Link className="btn-outline-coklat" style={{ fontSize: "12px" }} to={"/login"}>
          <p>LOG IN</p>
          <FaArrowRightLong />
        </Link>
      </div>
      <h1 className="text-biru">Welcome to</h1>
      {width <= 700 ? (
        <img
          className="mb-3"
          src={`/img/restoqu-logo-text.png`}
          style={{ height: "60px" }}
          alt=""
        />
      ) : (
        <h1 className="mb-2 text-biru">Restoqu</h1>
      )}
      <p className="text-gray-500 mb-7" style={{ fontSize: "small" }}>
        Register your account
      </p>
      {error && <div className="message mb-3">{error}</div>}
      <form onSubmit={onSubmit}>
        <div className="mb-3">
          <p className="text-sm mb-2 text-biru">Name</p>
          <div className="form-input">
            <input required type="text" placeholder="Restoqu" {...register("full_name")} />
          </div>
        </div>
        <div className="mb-3">
          <p className="text-sm mb-2 text-biru">Email</p>
          <div className="form-input">
            <input required type="email" placeholder="restoqu@gmail.com" {...register("email")} />
          </div>
        </div>
        <PasswordField field={register("password")} />
        <button type="submit" disabled={mutation.isPending} className="btn-coklat">
          <p>Register</p>
          <FaArrowRightLong />
        </button>
      </form>
    </div>
  );
};
