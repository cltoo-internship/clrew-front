export interface EnumEntry {
  optionLabel?: string;
  searchBoxLabel?: string;
  value: string;
  secondValue?: number | string;
  upperValue?: string;
  bgColor?: string;
  textColor?: string;
  tagClassName?: string;
  aspectClassName?: string;
  colorCount?: number;
  icon?: string;
}

export type EnumObject = Record<string, EnumEntry>;

// Get enum key from value
export function getEnumKeyByValue<E extends EnumObject>(
  obj: E,
  value?: string,
): keyof E | undefined {
  if (value === undefined) return undefined;
  const entry = (Object.keys(obj) as (keyof E)[]).find(
    key => obj[key].value === value,
  );
  return entry as keyof E | undefined;
}

export function getEnumKeyBySecondValue<E extends EnumObject>(
  obj: E,
  value?: number,
): keyof E | undefined {
  if (value === undefined) return undefined;
  const entry = (Object.keys(obj) as (keyof E)[]).find(
    key => obj[key].secondValue === value,
  );
  return entry as keyof E | undefined;
}

// Get optionLabel from value
export function getOptionLabel<E extends EnumObject>(
  obj: E,
  value?: string,
): string | undefined {
  const key = getEnumKeyByValue(obj, value);
  return key ? obj[key].optionLabel : undefined;
}

// Get searchBoxLabel from value
export function getSearchBoxLabelByValue<E extends EnumObject>(
  obj: E,
  value?: string,
): string | undefined {
  const key = getEnumKeyByValue(obj, value);
  return key ? obj[key].searchBoxLabel : undefined;
}

export function getSearchBoxLabelBySecondValue<E extends EnumObject>(
  obj: E,
  value?: number,
): string | undefined {
  const key = getEnumKeyBySecondValue(obj, value);
  return key ? obj[key].searchBoxLabel : undefined;
}

// Convert to option array for select boxes (optionLabel, value)
export function toOptionArray<E extends EnumObject>(
  obj: E,
): { label: string; value: string }[] {
  return (Object.keys(obj) as (keyof E)[])
    .filter(key => {
      const label = obj[key].optionLabel;
      return label !== undefined && label !== null && label !== "";
    })
    .map(key => ({
      label: obj[key].optionLabel as string,
      value: obj[key].value,
    }));
}

// Convert to searchBox array (searchBoxLabel, value)
export function toSearchBoxArray<E extends EnumObject>(
  obj: E,
): { label: string; value: string }[] {
  return (Object.keys(obj) as (keyof E)[])
    .filter(key => {
      const label = obj[key].searchBoxLabel;
      return label !== undefined && label !== null && label !== "";
    })
    .map(key => ({
      label: obj[key].searchBoxLabel as string,
      value: obj[key].value,
    }));
}

// Convert to searchBox array with secondValue (searchBoxLabel, secondValue)
export function toSearchBoxArrayWithSecondValue<E extends EnumObject>(
  obj: E,
): { label: string; value: string }[] {
  return (Object.keys(obj) as (keyof E)[])
    .filter(key => {
      const label = obj[key].searchBoxLabel;
      const secondVal = obj[key].secondValue;
      return (
        label !== undefined &&
        label !== null &&
        label !== "" &&
        secondVal !== undefined &&
        secondVal !== null &&
        secondVal !== ""
      );
    })
    .map(key => ({
      label: obj[key].searchBoxLabel as string,
      value: obj[key].secondValue!.toString(),
    }));
}

export function toOptionArrayWithSecondValue<E extends EnumObject>(
  obj: E,
): { label: string; value: string }[] {
  return (Object.keys(obj) as (keyof E)[])
    .filter(key => {
      const label = obj[key].optionLabel;
      const secondVal = obj[key].secondValue;
      return (
        label !== undefined &&
        label !== null &&
        label !== "" &&
        secondVal !== undefined &&
        secondVal !== null &&
        secondVal !== ""
      );
    })
    .map(key => ({
      label: obj[key].optionLabel as string,
      value: obj[key].secondValue!.toString(),
    }));
}

// Get full entry (optionLabel, colors, etc.)
export function getEntry<E extends EnumObject>(
  obj: E,
  valueOrKey?: string | keyof E,
): EnumEntry | undefined {
  if (valueOrKey === undefined) return undefined;
  let key: keyof E | undefined;
  if (typeof valueOrKey === "string") {
    key = getEnumKeyByValue(obj, valueOrKey);
  } else {
    key = valueOrKey as keyof E;
  }
  return key ? obj[key] : undefined;
}

// Get bgColor from value/key
export function getBgColor<E extends EnumObject>(
  obj: E,
  valueOrKey?: string | keyof E,
): string | undefined {
  return getEntry(obj, valueOrKey)?.bgColor;
}

// Get textColor from value/key
export function getTextColor<E extends EnumObject>(
  obj: E,
  valueOrKey?: string | keyof E,
): string | undefined {
  return getEntry(obj, valueOrKey)?.textColor;
}

// Get tagClassName from value/key
export function getTagClassName<E extends EnumObject>(
  obj: E,
  valueOrKey?: string | keyof E,
): string | undefined {
  return getEntry(obj, valueOrKey)?.tagClassName;
}

// Get composite UI config
export function getUIConfig<E extends EnumObject>(
  obj: E,
  valueOrKey?: string | keyof E,
): {
  label: string;
  bgColor?: string;
  textColor?: string;
  tagClassName?: string;
} | null {
  const entry = getEntry(obj, valueOrKey);
  if (!entry) return null;
  const { optionLabel, bgColor, textColor, tagClassName } = entry;
  return { label: optionLabel ?? "", bgColor, textColor, tagClassName };
}
