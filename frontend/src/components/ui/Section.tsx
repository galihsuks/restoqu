type Content = { children: React.ReactNode };
export const Container = ({ children }: Content) => (
  <div className="mx-auto w-full max-w-[1000px] px-5 menu:px-8">{children}</div>
);
export const Section = ({ children }: Content) => (
  <Container>
    <div className="space-y-6 py-8 menu:py-10">{children}</div>
  </Container>
);
export const Eyebrow = ({ children }: Content) => (
  <div className="mb-2 flex items-center gap-2">
    <span className="block bg-primary w-4 h-4 md:w-5 md:h-5 flex justify-center items-center rounded-full">
      <img
        className={"w-1.5 md:w-2 brightness-0 invert"}
        src="/img/restoqu-logo-r.png"
        alt="Home"
      />
    </span>
    <p className="text-primary text-xs md:text-sm font-semibold">{children}</p>
  </div>
);
export const Heading = ({ children }: Content) => (
  <h2 className="break-words font-display text-2xl leading-tight text-secondary menu:text-3xl">
    {children}
  </h2>
);
export const Panel = ({ children }: Content) => (
  <section className="min-w-0 space-y-4 menu:space-y-5 rounded-2xl border border-line bg-surface p-5 menu:p-7">
    {children}
  </section>
);
export const AdminHeading = ({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children?: React.ReactNode;
}) => (
  <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-5">
    <div>
      <h1 className="font-display text-3xl text-secondary lg:text-4xl">{title}</h1>
      <p className="mt-1 text-xs menu:text-sm text-muted">{subtitle}</p>
    </div>
    {children}
  </header>
);
export const Split = ({ children }: Content) => (
  <div className="grid items-start gap-6 menu:grid-cols-[minmax(0,1fr)_minmax(16rem,32%)]">
    {children}
  </div>
);
