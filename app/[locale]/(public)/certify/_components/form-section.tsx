interface FormSectionProps {
  step: number;
  title: string;
  aside?: string;
  children: React.ReactNode;
}

export const FormSection = ({
  step,
  title,
  aside,
  children,
}: FormSectionProps) => (
  <section className="mt-6 px-5">
    <div className="mb-2 flex items-center justify-between">
      <h2 className="flex items-center gap-2 text-title-semibold-14 text-gray-800">
        <span className="grid size-5 place-items-center rounded-full bg-gray-950 text-[11px] font-extrabold tabular-nums text-brand-500">
          {step}
        </span>
        {title}
      </h2>
      {aside && (
        <span className="text-label-semibold-12 text-gray-500">{aside}</span>
      )}
    </div>
    {children}
  </section>
);
