import { Link } from "react-router-dom";

export const ErrorPage = ({ title }: { title: string }) => (
  <main className="m-auto p-10 text-center">
    <h1 className="text-biru mb-4">{title}</h1>
    <Link className="btn-coklat" to="/">
      Home
    </Link>
  </main>
);
