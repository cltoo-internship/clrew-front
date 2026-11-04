import { describe, expect, it } from "vitest";

import { CertificationTemplateTypes } from "@/core/challenge/enums";
import messages from "@/localization/messages/ko.json";

describe("CertificationTemplateTypes", () => {
  it("모든 템플릿의 이름이 문구에 있다", () => {
    expect(Object.keys(messages.Enums.CertificationTemplate).sort()).toEqual(
      Object.keys(CertificationTemplateTypes).sort(),
    );
  });
});
