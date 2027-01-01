import { Container } from "@/components/ui/Section";

const images = {
  menu: "1598373182133-52452f7691ef",
  cart: "1639390150902-8f1b3916e14b",
  account: "1565299624946-b28f40a0ae38",
  invoice: "1623334044303-241021148842",
};
export const Hero = ({
  title,
  eyebrow = "Restoqu",
  image = "menu",
  src,
  children,
}: {
  title: string;
  eyebrow?: string;
  image?: keyof typeof images;
  src?: string;
  children?: React.ReactNode;
}) => (
  <header
    className={
      "relative isolate flex items-center overflow-hidden bg-secondary text-surface " +
      (children
        ? "min-h-[70svh] pb-16 pt-24"
        : "min-h-30 menu:min-h-64 pb-10 pt-20 menu:pb-16 menu:pt-24")
    }
  >
    <img
      referrerPolicy="no-referrer"
      onError={(event) => {
        event.currentTarget.hidden = true;
      }}
      onLoad={(event) => {
        event.currentTarget.hidden = false;
      }}
      alt=""
      src={
        src ||
        "https://images.unsplash.com/photo-" + images[image] + "?w=1600&auto=format&fit=crop&q=80"
      }
      className="absolute inset-0 -z-20 size-full object-cover"
    />
    <div className="absolute inset-0 -z-10 bg-linear-to-r from-dark/90 to-dark/40" />
    <Container>
      <div className={`px-5 ${children ? "" : "flex justify-center"}`}>
        <div className={`max-w-xl ${children ? "space-y-5" : "space-y-2"}`}>
          <p className="text-[10px] menu:text-xs font-semibold uppercase tracking-[0.2em]">
            {eyebrow}
          </p>
          <h1 className="font-display text-3xl leading-tight menu:text-5xl">{title}</h1>
          {children}
        </div>
      </div>
    </Container>
  </header>
);
