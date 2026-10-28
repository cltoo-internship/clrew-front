import { useTranslations } from "next-intl";

import {
  CertificationTemplate,
  CertificationTemplateTypes,
} from "@/core/challenge/enums";
import { cn } from "@/util/other-utils";

const TEMPLATE_SWATCHES: Record<CertificationTemplate, string> = {
  TRACK: "bg-gray-950 text-white",
  LIME: "bg-brand-500 text-gray-950",
  PAPER: "bg-gray-25 text-gray-950 border border-gray-100",
};

const TEMPLATES = Object.values(CertificationTemplateTypes);

interface TemplatePickerProps {
  value: CertificationTemplate;
  onChange: (template: CertificationTemplate) => void;
}

export const TemplatePicker = ({ value, onChange }: TemplatePickerProps) => {
  const t = useTranslations("Certify");
  const tTemplate = useTranslations("Enums.CertificationTemplate");
  return (
    <div
      role="radiogroup"
      aria-label={t("templateLabel")}
      className="flex gap-1.5"
    >
      {TEMPLATES.map(template => (
        <button
          key={template.value}
          type="button"
          role="radio"
          aria-checked={value === template.value}
          onClick={() => onChange(template.value)}
          className={cn(
            "h-9 flex-1 rounded-[10px] text-caption-semibold-11",
            TEMPLATE_SWATCHES[template.value],
            value === template.value && "ring-2 ring-gray-950 ring-offset-2",
          )}
        >
          {tTemplate(template.value)}
        </button>
      ))}
    </div>
  );
};
