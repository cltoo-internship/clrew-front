import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/textual";

// 404 와 error.tsx(렌더링 오류) 양쪽에서 쓰는 안내 화면
const NotFound = () => {
  return (
    <div className="flex h-dvh flex-col items-center justify-center">
      <div className="flex flex-col items-center justify-center gap-2 px-11">
        <Text size="40_bold" className="text-gray-300">
          404
        </Text>
        <Text size="20_bold">주소를 다시 확인해주세요</Text>
        <Text size="14_normal_150%" className="text-center text-gray-500">
          해당 페이지의 주소가 잘못 입력되었거나, <br />
          변경 혹은 삭제되어 요청한 페이지를 찾을 수 없어요
        </Text>
      </div>

      <div className="mt-12">
        <Link href="/">
          <Button variant="outline">홈 화면으로</Button>
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
