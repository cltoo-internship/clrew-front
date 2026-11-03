import { redirect } from "next/navigation";

// 관리 메뉴가 대회 하나뿐이라 대회 목록으로 바로 보낸다
const DashboardIndexPage = () => redirect("/dashboard/races");

export default DashboardIndexPage;
