import superjson from "superjson";

export const safeParse = <T>(data: string | null): T | null => {
  if (!data) return null;

  // console.log("Raw localStorage data:", data); // 원본 데이터 출력

  try {
    const parsedData = superjson.parse<T>(data);

    // superjson.parse가 undefined 반환하는 경우 체크
    if (parsedData === undefined)
      throw new Error("superjson.parse returned undefined");

    //console.log("Parsed with superjson:", parsedData);
    return parsedData;
  } catch (superJsonError) {
    console.warn(
      "SuperJSON parsing failed or returned undefined, trying JSON.parse...",
      superJsonError,
    );

    try {
      const parsedData = JSON.parse(data);
      console.log("Parsed with JSON.parse:", parsedData);
      return parsedData;
    } catch (jsonError) {
      console.error("Both superjson and JSON parsing failed:", {
        superJsonError,
        jsonError,
      });
      return null;
    }
  }
};
