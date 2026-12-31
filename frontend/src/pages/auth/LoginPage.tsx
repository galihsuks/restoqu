import { PasswordField } from "@/components/ui/PasswordField";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useLoginMutation } from "@/api/auth/authQuery";
import { usePageTitle } from "@/hooks/usePageTitle";
import { useViewportWidth } from "@/hooks/useViewportWidth";
import { errorMessage } from "@/api/apiError";
import { loginSchema } from "@/schemas/authSchema";
import { FaArrowRightLong, FaArrowLeftLong } from "react-icons/fa6";

export const LoginPage = () => {
  const width = useViewportWidth();
  usePageTitle("Login");

  const navigate = useNavigate();
  const mutation = useLoginMutation();
  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm({ resolver: zodResolver(loginSchema) });
  const { state } = useLocation();
  const error =
    Object.values(errors)[0]?.message ||
    errorMessage(mutation.error) ||
    (!isDirty && state?.message);
  const onSubmit = handleSubmit((values) =>
    mutation.mutate(values, {
      onSuccess: (session) =>
        navigate(session.user.role === "admin" ? "/admin/product" : "/", { replace: true }),
    }),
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
        <p className="text-sm">Don't have an account yet?</p>
        <Link className="btn-outline-coklat" style={{ fontSize: "12px" }} to={"/regist"}>
          <p>REGISTER</p>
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
        Login to your account
      </p>
      {error && <div className="message mb-3">{error}</div>}
      <form onSubmit={onSubmit}>
        <div className="mb-3">
          <p className="text-sm mb-2 text-biru">Email</p>
          <div className="form-input">
            <input required type="email" placeholder="restoqu@gmail.com" {...register("email")} />
          </div>
        </div>
        <PasswordField field={register("password")} />
        <button type="submit" disabled={mutation.isPending} className="btn-coklat">
          <p>LOGIN</p>
          <FaArrowRightLong />
        </button>
      </form>
    </div>
  );
};
