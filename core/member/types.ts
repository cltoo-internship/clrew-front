// clrew-api module/member/dto/MyProfileResponse 와 1:1
export interface MyProfile {
  id: number;
  email: string;
  name: string;
  role: "USER" | "ADMIN";
  createdAt: string;
}
