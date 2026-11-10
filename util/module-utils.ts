export interface TabItem {
  name: string;
  link: string;
  default?: boolean; // Optional default field
}
export interface MemoizedSelectProps {
  name?: string;
  className?: string;
  placeholder: string;
  data: { label: string; value: string }[];
  value: string | string[];
  onChange: (value: string) => void;
  styles?: object;
  error?: string;
  touched?: boolean;
  disabled?: boolean;
  onBlur?: (event: React.FocusEvent<HTMLInputElement>) => void;
}

/*
 *   value : 서버와 약속된 값은 다음 3개 타입을 벗어나지 않는다. (각종 예시들은 pages 의 각 meta/schema.ts 에서 확인)
 */
export type ModuleItemValueType = string | boolean | number;

/*
 *   label : display 되는 UI 로써, 따라서 string 이다.
 *   value : 서버와 약속된 값 (각종 예시들은 pages 의 각 meta/schema.ts 에서 확인)
 */
export interface BaseCommonModuleItemType<
  T extends ModuleItemValueType = ModuleItemValueType,
> {
  label?: string;
  value?: T;
  color?: string;
}

export type BaseCommonModuleType<
  ItemType extends BaseCommonModuleItemType = BaseCommonModuleItemType,
> = Record<string, ItemType>;

export type CommonModuleItemType<
  T extends ModuleItemValueType = ModuleItemValueType,
> = BaseCommonModuleItemType<T>;
export type CommonModuleType<
  T extends ModuleItemValueType = ModuleItemValueType,
> = BaseCommonModuleType<CommonModuleItemType<T>>;

export interface LabelValueMandatoryModuleItemType<
  T extends ModuleItemValueType = ModuleItemValueType,
> extends BaseCommonModuleItemType<T> {
  label: string;
  value: T;
}
export type LabelValueMandatoryModuleType<
  T extends ModuleItemValueType = ModuleItemValueType,
> = BaseCommonModuleType<LabelValueMandatoryModuleItemType<T>>;

/*
 *   link : 위 value 에 따른 tab 의 경로들. link 가 있을 경우, label 과 value 는 당연히 필수 (link 에 맞는 value 에 해당하는 tab 으로 이동하므로...) 이므로,
 *           LabelValueMandatoryModuleItemType 를 상속한다.
 */
export interface LinkConnectedModuleItemType<
  T extends ModuleItemValueType = ModuleItemValueType,
> extends LabelValueMandatoryModuleItemType<T> {
  link: string;
}
export type LinkConnectedModuleType<
  T extends ModuleItemValueType = ModuleItemValueType,
> = BaseCommonModuleType<LinkConnectedModuleItemType<T>>;

// label로 value 찾는 함수
export function findValueByLabelInModule(
  commonModuleData: LabelValueMandatoryModuleType,
  label: LabelValueMandatoryModuleItemType["label"],
): LabelValueMandatoryModuleItemType["value"] {
  for (const key in commonModuleData) {
    const item = commonModuleData[key];
    if (item.label === label) {
      return item.value;
    }
  }
  throw new Error(
    `Label not found: ${label}. CommonModuleData: ${JSON.stringify(
      commonModuleData,
    )}`,
  );
}

// label로 link 찾는 함수
export function findLinkByLabelInModule(
  commonModuleData: LinkConnectedModuleType,
  label: LinkConnectedModuleItemType["label"],
): LinkConnectedModuleItemType["link"] {
  for (const key in commonModuleData) {
    const item = commonModuleData[key];
    if (item.label === label) {
      return item.link;
    }
  }
  throw new Error(
    `Label not found: (label : ${label}), CommonModuleData: ${JSON.stringify(
      commonModuleData,
    )}`,
  );
}

// value로 link 찾는 함수
export function findLinkByValueInModule(
  commonModuleData: LinkConnectedModuleType,
  value: LinkConnectedModuleItemType["value"],
): LinkConnectedModuleItemType["link"] {
  for (const key in commonModuleData) {
    const item = commonModuleData[key];
    if (item.value === value) {
      return item.link;
    }
  }
  throw new Error(
    `Link not found: (value : ${value}). CommonModuleData: ${JSON.stringify(
      commonModuleData,
    )}`,
  );
}

// value로 label 찾는 함수
export function findLabelByValueInModule(
  commonModuleData: LabelValueMandatoryModuleType,
  value: LabelValueMandatoryModuleItemType["value"],
): LabelValueMandatoryModuleItemType["label"] {
  for (const key in commonModuleData) {
    const item = commonModuleData[key];
    if (item.value === value) {
      return item.label;
    }
  }
  throw new Error(
    `Label not found: (value : ${value}), CommonModuleData: ${JSON.stringify(
      commonModuleData,
    )}`,
  );
}

// value로 label 찾는 함수인데 값이 없으면 빈 값으로 리턴하여 HTML 상에 아무 문제 없는 빈 값으로 보이게 함.
export function safeFindLabelByValueInModule(
  commonModuleData: LabelValueMandatoryModuleType,
  value: LabelValueMandatoryModuleItemType["value"] | undefined | null,
): LabelValueMandatoryModuleItemType["label"] {
  if (value === undefined) {
    return "";
  }
  for (const key in commonModuleData) {
    const item = commonModuleData[key];
    if (item.value === value) {
      return item.label;
    }
  }
  return "";
}
export function findItemByValueOrElseEmptyObjectInModule(
  commonModuleData: LabelValueMandatoryModuleType,
  value: LabelValueMandatoryModuleItemType["value"] | undefined | null,
  // `{}` 는 non-nullish 아무 값이나 허용해서 eslint no-empty-object-type 에 걸린다.
  // "빈 객체" 를 뜻하는 타입은 Record<string, never> 다.
): LabelValueMandatoryModuleItemType | Record<string, never> {
  if (value === undefined) {
    return {};
  }
  for (const key in commonModuleData) {
    const item = commonModuleData[key];
    if (item.value === value) {
      return item;
    }
  }
  return {};
}

// link로 label 찾는 함수
export function findLabelByLinkInModule(
  commonModuleData: LinkConnectedModuleType,
  link: LinkConnectedModuleItemType["link"],
): LabelValueMandatoryModuleItemType["label"] {
  for (const key in commonModuleData) {
    const item = commonModuleData[key];
    if (item.link === link) {
      return item.label;
    }
  }
  throw new Error(
    `Label not found:  (link : ${link}). CommonModuleData: ${JSON.stringify(
      commonModuleData,
    )}`,
  );
}

// 대소문자 무시하고 value로 value 찾는 함수 (서버에서 REVENUE, EXPENDITURE 텍스트가 소문자로 오는 API 가 있음. 그래서 대소문자 무시하고 비교.)
export function findValueByValueIgnoreCaseInModule(
  commonModuleData: CommonModuleType,
  searchValue: MemoizedSelectProps["data"][number]["value"],
): string {
  for (const key in commonModuleData) {
    const item = commonModuleData[key];
    if (typeof item.value === "string") {
      if (item.value.toLowerCase() === searchValue.toLowerCase()) {
        return item.value;
      }
    }
  }
  return ""; // 없을 경우 빈 값 반환.
}

export function findValuesInModule<T extends string | number | boolean>(
  commonModuleData: CommonModuleType,
): T[] {
  const re: T[] = [];
  for (const key in commonModuleData) {
    const item = commonModuleData[key];
    // T 타입인지 확인
    if (
      typeof item.value === "string" ||
      typeof item.value === "number" ||
      typeof item.value === "boolean"
    ) {
      re.push(item.value as T); // T 타입으로 안전하게 push
    } else {
      // 잘못된 데이터 로깅 (throw 는 하지 않게 함.)
      console.error(`외부에서 지정한 타입과 다른 데이터가 발견되었습니다.`, {
        key,
        itemValue: item.value,
        itemType: typeof item.value,
        re,
        commonModuleData,
      });
    }
  }
  return re;
}

/*
 *   Tab 은 항상 Link 가 있어야 하므로, LinkConnectedModuleType 사용
 * */
export function extractTabOptionsFromModule(
  commonModuleData: LinkConnectedModuleType,
): TabItem[] {
  const tabs: TabItem[] = [];
  for (const key in commonModuleData) {
    const item = commonModuleData[key];
    tabs.push({ name: item.label, link: item.link });
  }
  return tabs;
}

// SELECT BOX, RadioButtons 의 Option 적용 목적 : label과 value를 배열로 추출하는 함수
export function extractSelectRadioOptionsFromModule(
  commonModuleData: LabelValueMandatoryModuleType,
): MemoizedSelectProps["data"] {
  const result: MemoizedSelectProps["data"] = [];
  for (const key in commonModuleData) {
    const item = commonModuleData[key];
    if (
      item.label !== undefined &&
      item.label !== null &&
      item.value !== undefined
    ) {
      result.push({ label: item.label, value: item.value?.toString() || "" });
    }
  }
  return result;
}
