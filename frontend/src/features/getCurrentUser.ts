import { api } from "@/utils/axios";
import type { UserData } from "@/redux/userSlice";

const getCurrentUser = async () => {
  try {
    const { data } = await api.get<UserData>("/api/getCurrentUser");
    return data?.userId ? data : null;
  } catch {
    return null;
  }
};

export default getCurrentUser;
