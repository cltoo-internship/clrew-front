import { useRef, useState } from "react";

import { RecordWheelValue } from "@/core/challenge/types";

// 기록 입력 휠 여러 개(시 · 분 · 초 등)의 값을 한 묶음으로 들고, 한 칸만 바꾼 새 묶음을 돌려준다.
// 최신 값을 ref 로도 들고 있는 이유: 휠은 스크롤이 멈춘 뒤에 값을 알리는데, 그때 부르는 콜백은 스크롤하던 시점의 것이다.
// 분 휠과 초 휠을 연달아 굴림 → 분 휠이 멈춰 28 을 알림 → 초 휠이 멈춰 48 을 알리지만 그 콜백은 분이 아직 "--" 이던 때의 묶음을 본다
// → state 만 쓰면 초만 바꾼 묶음으로 덮어써 분(28)이 지워진다
export const useRecordWheelValues = (initialValues: RecordWheelValue[]) => {
  const [values, setValues] = useState(initialValues);
  const latestValuesRef = useRef(values);

  const replaceValue = (position: number, value: RecordWheelValue) => {
    const next = latestValuesRef.current.map((current, index) =>
      index === position ? value : current,
    );
    latestValuesRef.current = next;
    setValues(next);
    return next;
  };

  return [values, replaceValue] as const;
};
