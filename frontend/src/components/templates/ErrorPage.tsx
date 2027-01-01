import { ButtonLink } from "@/components/ui/Button";
import { Heading } from "@/components/ui/Section";

export const ErrorPage = ({ title }: { title: string }) => (
  <main className="m-auto space-y-5 text-center">
    <Heading>{title}</Heading>
    <ButtonLink to="/">Home</ButtonLink>
  </main>
);
