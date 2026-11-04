import type { FormikProps } from "formik";

// 값 변경 시 setFieldTouched 를 setFieldValue 보다 먼저 부른다 (touched 가 먼저 반영돼야 에러가 바로 보인다)
export const changeFormikField = <V, K extends keyof V & string>(
  formik: Pick<FormikProps<V>, "setFieldTouched" | "setFieldValue">,
  field: K,
  value: V[K],
  shouldValidate?: boolean,
) => {
  formik.setFieldTouched(field, true, false);
  formik.setFieldValue(field, value, shouldValidate);
};

export const getFormikFieldError = <V>(
  formik: Pick<FormikProps<V>, "touched" | "errors">,
  field: keyof V & string,
) => {
  const message = formik.errors[field];
  return formik.touched[field] && typeof message === "string"
    ? { type: "validate", message }
    : undefined;
};
