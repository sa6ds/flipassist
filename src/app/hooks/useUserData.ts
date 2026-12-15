import { useEffect, useState } from "react";
import { doc, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { UserDoc } from "@/app/types";
import { useUser } from "./useUser";

/**
 * The signed-in user plus a live view of their `users/{uid}` document.
 * `loading` stays true until both auth and the first snapshot have resolved.
 */
export function useUserData() {
  const user = useUser();
  const [userData, setUserData] = useState<UserDoc | null>(null);
  const [dataLoading, setDataLoading] = useState(true);

  useEffect(() => {
    if (user === undefined) return;
    if (user === null) {
      setUserData(null);
      setDataLoading(false);
      return;
    }

    setDataLoading(true);
    return onSnapshot(
      doc(db, "users", user.uid),
      (snapshot) => {
        setUserData((snapshot.data() as UserDoc | undefined) ?? null);
        setDataLoading(false);
      },
      (error) => {
        console.error("Error loading user data:", error);
        setDataLoading(false);
      },
    );
  }, [user]);

  return {
    user: user ?? null,
    userData,
    isPro: userData?.isPro === true,
    loading: user === undefined || dataLoading,
  };
}
