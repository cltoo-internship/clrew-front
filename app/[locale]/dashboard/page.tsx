import { Text } from "@/components/ui/textual";

const DashboardHomePage = () => {
  return (
    <div className="flex flex-col gap-2">
      <Text as="h1" size="24_bold">
        Dashboard
      </Text>
      <Text size="14_normal_150%" className="text-gray-500">
        관리자 화면은 이 아래(app/[locale]/dashboard/{"{도메인}"})에 만든다. 목록은
        MantineGrid 같은 공통 그리드를, 등록/수정 폼은 Formik 패턴을 따른다.
      </Text>
    </div>
  );
};

export default DashboardHomePage;
