import { useEffect } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { useDispatch } from "react-redux";
import { auth } from "../config/firebase";
import { setAuthUser, setAuthLoading, clearAuth } from "../store/authSlice";

export function useAuthListener() {
  const dispatch = useDispatch();

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      if (user) {
        dispatch(
          setAuthUser({
            uid: user.uid,
            email: user.email,
            displayName: user.displayName,
          })
        );
      } else {
        dispatch(clearAuth());
      }
      dispatch(setAuthLoading(false));
    });
    return unsub;
  }, [dispatch]);
}
