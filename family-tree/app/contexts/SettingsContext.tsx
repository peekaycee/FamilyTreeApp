// "use client";

// import {
//   createContext,
//   useContext,
//   useReducer,
//   useEffect,
//   useState,
//   useRef,
// } from "react";
// import { createSupabaseBrowserClient } from "@/lib/supabase/supabaseClient";

// const supabase = createSupabaseBrowserClient();

// export type ThemeMode = "light" | "dark" | "system";

// export type SettingsState = {
//   displayName: string;
//   familyName: string;
//   theme: ThemeMode;
//   accentColor: string;
//   profileImage: string | null;
//   currentAvatar: string | null;
//   imageHistory: string[];
// };

// type SettingsAction =
//   | { type: "SET_SETTINGS"; payload: Partial<SettingsState> }
//   | { type: "SET_CURRENT_AVATAR"; payload: string | null }
//   | { type: "SET_IMAGE_HISTORY"; payload: string[] }
//   | { type: "ADD_IMAGE_HISTORY"; payload: string }
//   | { type: "REMOVE_IMAGE_HISTORY"; payload: string }
//   | { type: "RESET" };

// const initialState: SettingsState = {
//   displayName: "",
//   familyName: "",
//   theme: "system",
//   accentColor: "#e8c535",
//   profileImage: null,
//   currentAvatar: null,
//   imageHistory: [],
// };

// function settingsReducer(
//   state: SettingsState,
//   action: SettingsAction
// ): SettingsState {
//   switch (action.type) {
//     case "SET_SETTINGS":
//       return { ...state, ...action.payload };

//     case "SET_CURRENT_AVATAR":
//       return {
//         ...state,
//         currentAvatar: action.payload,
//         profileImage: action.payload,
//       };

//     case "SET_IMAGE_HISTORY":
//       return { ...state, imageHistory: action.payload };

//     case "ADD_IMAGE_HISTORY":
//       return {
//         ...state,
//         imageHistory: [action.payload, ...state.imageHistory],
//         currentAvatar: action.payload,
//         profileImage: action.payload,
//       };

//     case "REMOVE_IMAGE_HISTORY": {
//       const newHistory = state.imageHistory.filter(
//         (img) => img !== action.payload
//       );

//       const newAvatar =
//         state.currentAvatar === action.payload
//           ? newHistory[0] || null
//           : state.currentAvatar;

//       return {
//         ...state,
//         imageHistory: newHistory,
//         currentAvatar: newAvatar,
//         profileImage: newAvatar,
//       };
//     }

//     case "RESET":
//       return { ...initialState };

//     default:
//       return state;
//   }
// }

// const SettingsContext = createContext<{
//   state: SettingsState;
//   dispatch: React.Dispatch<SettingsAction>;
//   isHydrated: boolean;
// } | null>(null);

// export function SettingsProvider({
//   children,
// }: {
//   children: React.ReactNode;
// }) {
//   const [state, dispatch] = useReducer(settingsReducer, initialState);
//   const [isHydrated, setIsHydrated] = useState(false);

//   const activeUserId = useRef<string | null>(null);
//   const requestId = useRef(0);

//   useEffect(() => {
//     const loadUserSettings = async (userId: string) => {
//       const currentRequest = ++requestId.current;

//       try {
//         const [profileResult, settingsResult, historyResult] =
//           await Promise.all([
//             supabase
//               .from("profiles")
//               .select("family_name, profile_image_url")
//               .eq("id", userId)
//               .maybeSingle(),

//             supabase
//               .from("user_settings")
//               .select("theme, accent_color")
//               .eq("id", userId)
//               .maybeSingle(),

//             supabase
//               .from("profile_images")
//               .select("image_url")
//               .eq("user_id", userId)
//               .order("created_at", { ascending: false }),
//           ]);

//         // Ignore results belonging to an old user or outdated request.
//         if (
//           currentRequest !== requestId.current ||
//           activeUserId.current !== userId
//         ) {
//           return;
//         }

//         if (profileResult.error) throw profileResult.error;
//         if (settingsResult.error) throw settingsResult.error;
//         if (historyResult.error) throw historyResult.error;

//         const profileData = profileResult.data;
//         const settingsData = settingsResult.data;
//         const validHistory =
//           historyResult.data?.map((img) => img.image_url) || [];

//         const avatarKey = `currentAvatar_${userId}`;

//         const storedAvatar = localStorage.getItem(avatarKey);

//         const avatarToUse =
//           storedAvatar && validHistory.includes(storedAvatar)
//             ? storedAvatar
//             : profileData?.profile_image_url || validHistory[0] || null;

//         dispatch({
//           type: "SET_SETTINGS",
//           payload: {
//             familyName: profileData?.family_name || "",
//             theme: settingsData?.theme || "system",
//             accentColor: settingsData?.accent_color || "#e8c535",
//           },
//         });

//         dispatch({
//           type: "SET_CURRENT_AVATAR",
//           payload: avatarToUse,
//         });

//         dispatch({
//           type: "SET_IMAGE_HISTORY",
//           payload: validHistory,
//         });

//         if (avatarToUse) {
//           localStorage.setItem(avatarKey, avatarToUse);
//         } else {
//           localStorage.removeItem(avatarKey);
//         }
//       } catch (error) {
//         console.error("Settings hydration failed:", error);
//       } finally {
//         if (
//           currentRequest === requestId.current &&
//           activeUserId.current === userId
//         ) {
//           setIsHydrated(true);
//         }
//       }
//     };

//     const {
//       data: { subscription },
//     } = supabase.auth.onAuthStateChange((_event, session) => {
//       const userId = session?.user?.id || null;

//       // No change of authenticated user: do not reload unnecessarily.
//       if (userId === activeUserId.current) return;

//       activeUserId.current = userId;

//       // Invalidate any outstanding request from the previous tenant.
//       requestId.current++;

//       // Immediately remove the previous tenant's information.
//       dispatch({ type: "RESET" });
//       setIsHydrated(false);

//       if (!userId) {
//         setIsHydrated(true);
//         return;
//       }

//       // Load the newly authenticated tenant's settings.
//       void loadUserSettings(userId);
//     });

//     return () => {
//       requestId.current++;
//       subscription.unsubscribe();
//     };
//   }, []);

//   return (
//     <SettingsContext.Provider value={{ state, dispatch, isHydrated }}>
//       {children}
//     </SettingsContext.Provider>
//   );
// }

// export const useSettings = () => {
//   const context = useContext(SettingsContext);

//   if (!context) {
//     throw new Error("useSettings must be used within SettingsProvider");
//   }

//   return context;
// };



"use client";

import {
  createContext,
  useContext,
  useReducer,
  useEffect,
  useState,
  useRef,
} from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/supabaseClient";

const supabase = createSupabaseBrowserClient();

export type ThemeMode = "light" | "dark" | "system";

export type SettingsState = {
  displayName: string;
  familyName: string;
  theme: ThemeMode;
  accentColor: string;
  profileImage: string | null;
  currentAvatar: string | null;
  imageHistory: string[];
};

type SettingsAction =
  | { type: "SET_SETTINGS"; payload: Partial<SettingsState> }
  | { type: "SET_CURRENT_AVATAR"; payload: string | null }
  | { type: "SET_IMAGE_HISTORY"; payload: string[] }
  | { type: "ADD_IMAGE_HISTORY"; payload: string }
  | { type: "REMOVE_IMAGE_HISTORY"; payload: string }
  | { type: "RESET" };

const initialState: SettingsState = {
  displayName: "",
  familyName: "",
  theme: "system",
  accentColor: "#e8c535",
  profileImage: null,
  currentAvatar: null,
  imageHistory: [],
};

function settingsReducer(
  state: SettingsState,
  action: SettingsAction
): SettingsState {
  switch (action.type) {
    case "SET_SETTINGS":
      return { ...state, ...action.payload };

    case "SET_CURRENT_AVATAR":
      return {
        ...state,
        currentAvatar: action.payload,
        profileImage: action.payload,
      };

    case "SET_IMAGE_HISTORY":
      return { ...state, imageHistory: action.payload };

    case "ADD_IMAGE_HISTORY":
      return {
        ...state,
        imageHistory: [
          action.payload,
          ...state.imageHistory.filter((img) => img !== action.payload),
        ],
        currentAvatar: action.payload,
        profileImage: action.payload,
      };

    case "REMOVE_IMAGE_HISTORY": {
      const newHistory = state.imageHistory.filter(
        (img) => img !== action.payload
      );

      const newAvatar =
        state.currentAvatar === action.payload
          ? newHistory[0] || null
          : state.currentAvatar;

      return {
        ...state,
        imageHistory: newHistory,
        currentAvatar: newAvatar,
        profileImage: newAvatar,
      };
    }

    case "RESET":
      return { ...initialState };

    default:
      return state;
  }
}

const SettingsContext = createContext<{
  state: SettingsState;
  dispatch: React.Dispatch<SettingsAction>;
  isHydrated: boolean;
} | null>(null);

export function SettingsProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [state, dispatch] = useReducer(settingsReducer, initialState);
  const [isHydrated, setIsHydrated] = useState(false);

  // undefined means the initial auth event has not been received yet.
  const activeUserId = useRef<string | null | undefined>(undefined);
  const requestId = useRef(0);

  useEffect(() => {
    let mounted = true;

    const loadUserSettings = async (userId: string) => {
      const currentRequest = ++requestId.current;

      try {
        const [profileResult, settingsResult, historyResult] =
          await Promise.all([
            supabase
              .from("profiles")
              .select("family_name, profile_image_url")
              .eq("id", userId)
              .maybeSingle(),

            supabase
              .from("user_settings")
              .select("theme, accent_color")
              .eq("id", userId)
              .maybeSingle(),

            supabase
              .from("profile_images")
              .select("image_url")
              .eq("user_id", userId)
              .order("created_at", { ascending: false }),
          ]);

        // Prevent an old tenant's request from updating the new tenant.
        if (
          !mounted ||
          currentRequest !== requestId.current ||
          activeUserId.current !== userId
        ) {
          return;
        }

        if (profileResult.error) throw profileResult.error;
        if (settingsResult.error) throw settingsResult.error;
        if (historyResult.error) throw historyResult.error;

        const profileData = profileResult.data;
        const settingsData = settingsResult.data;

        const validHistory =
          historyResult.data?.map((img) => img.image_url) || [];

        const avatarKey = `currentAvatar_${userId}`;
        const storedAvatar = localStorage.getItem(avatarKey);

        const profileAvatar = profileData?.profile_image_url || null;

        const avatarToUse =
          storedAvatar && validHistory.includes(storedAvatar)
            ? storedAvatar
            : profileAvatar || validHistory[0] || null;

        dispatch({
          type: "SET_SETTINGS",
          payload: {
            familyName: profileData?.family_name || "",
            theme: settingsData?.theme || "system",
            accentColor: settingsData?.accent_color || "#e8c535",
          },
        });

        dispatch({
          type: "SET_CURRENT_AVATAR",
          payload: avatarToUse,
        });

        dispatch({
          type: "SET_IMAGE_HISTORY",
          payload: validHistory,
        });

        if (avatarToUse) {
          localStorage.setItem(avatarKey, avatarToUse);
        } else {
          localStorage.removeItem(avatarKey);
        }
      } catch (error) {
        console.error("Settings hydration failed:", error);
      } finally {
        if (
          mounted &&
          currentRequest === requestId.current &&
          activeUserId.current === userId
        ) {
          setIsHydrated(true);
        }
      }
    };

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      const userId = session?.user?.id || null;

      if (userId === activeUserId.current) return;

      activeUserId.current = userId;

      // Invalidate any outstanding request from the previous account.
      requestId.current++;

      // Clear the previous tenant's settings immediately.
      dispatch({ type: "RESET" });
      setIsHydrated(false);

      if (!userId) {
        setIsHydrated(true);
        return;
      }

      // Defer Supabase queries until after the auth callback completes.
      Promise.resolve().then(() => {
        if (mounted && activeUserId.current === userId) {
          void loadUserSettings(userId);
        }
      });
    });

    return () => {
      mounted = false;
      requestId.current++;
      subscription.unsubscribe();
    };
  }, []);

  return (
    <SettingsContext.Provider value={{ state, dispatch, isHydrated }}>
      {children}
    </SettingsContext.Provider>
  );
}

export const useSettings = () => {
  const context = useContext(SettingsContext);

  if (!context) {
    throw new Error("useSettings must be used within SettingsProvider");
  }

  return context;
};
