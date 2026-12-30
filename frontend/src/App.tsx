import Home from "@/pages/Home";
import { useEffect } from "react";
import { setUserdata } from "./redux/userSlice";
import { setPlans } from "./redux/billingSlice";
import getCurrentUser from "./features/getCurrentUser";
import { getPlans } from "./features/getPlans";
import { useAppDispatch } from "./redux/store";

function App() {
  const dispatch = useAppDispatch();

  useEffect(() => {
    const initializeAppData = async () => {
      // 1. Fetch current authenticated user session
      const userData = await getCurrentUser();
      dispatch(setUserdata(userData));

      // 2. Fetch subscription plans dynamically from backend API
      const plans = await getPlans();
      if (plans && plans.length > 0) {
        dispatch(setPlans(plans));
      }
    };

    initializeAppData();
  }, [dispatch]);

  return (
    <div>
      <Home />
    </div>
  );
}

export default App;
