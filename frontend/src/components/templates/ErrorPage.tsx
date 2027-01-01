import { usePageMeta } from "@/hooks/usePageMeta";
import { ButtonLink } from "@/components/ui/Button";
import { Heading } from "@/components/ui/Section";

export const ErrorPage = ({ title }: { title: string }) => {
  usePageMeta({ title });
  return (
    <main className="m-auto space-y-5 text-center">
      <Heading>{title}</Heading>
      <ButtonLink to="/">Home</ButtonLink>
    </main>
  );
};
