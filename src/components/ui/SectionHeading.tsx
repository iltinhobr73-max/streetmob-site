import { LedLine } from "./LedLine";

export function SectionHeading({
  id,
  title,
  intro,
  action,
}: {
  id?: string;
  title: string;
  intro?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
      <div>
        <h2 id={id} className="display max-w-[18ch] text-[clamp(2.3rem,6vw,4rem)] text-chalk uppercase">
          {title}
        </h2>
        {/* Sublinhado de LED que acende ao aparecer */}
        <span className="relative mt-4 block h-0.5 w-28">
          <LedLine className="static w-full" />
        </span>
        {intro && <p className="mt-5 max-w-[52ch] text-lg text-fog">{intro}</p>}
      </div>
      {action}
    </div>
  );
}
