// 'use client';

// import { useEffect } from 'react';
// import { useRouter } from 'next/navigation';
// import { clearSession } from '@/utils/session'; // <-- import helper

// export default function LogoutPage() {
//   const router = useRouter();

//   useEffect(() => {
//     const logout = async () => {
//       try {
//         await fetch('/api/auth/logout', { method: 'POST' });
//         clearSession(); // <-- clear session properly
//       } catch (err) {
//         console.error('Logout error:', err);
//       }

//       router.replace('/auth/login');
//     };

//     logout();
//   }, [router]);

//   return (
//     <p style={{ textAlign: 'center', marginTop: '2rem' }}>
//       Logging out...
//     </p>
//   );
// }


// app/auth/logout/page.tsx

"use client";

import { useEffect } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/supabaseClient";
import { clearSession } from "@/utils/session";

export default function LogoutPage() {
  useEffect(() => {
    const logout = async () => {
      try {
        // Sign out the actual browser Supabase session.
        const supabase = createSupabaseBrowserClient();
        const { error } = await supabase.auth.signOut({ scope: "local" });

        if (error) {
          console.error("Supabase logout error:", error);
        }

        // Expire server-side session cookies.
        await fetch("/api/auth/logout", {
          method: "POST",
          credentials: "include",
          cache: "no-store",
        });
      } catch (err) {
        console.error("Logout error:", err);
      } finally {
        // Clear your existing session data.
        clearSession();

        // Remove all Family Tree tenant-specific cached data.
        try {
          Object.keys(localStorage).forEach((key) => {
            if (
              key.startsWith("ft_") ||
              key === "supabase_session" ||
              key === "familytree_session"
            ) {
              localStorage.removeItem(key);
            }
          });

          // Remove temporary application session data.
          sessionStorage.clear();
        } catch (err) {
          console.error("Browser cache cleanup error:", err);
        }

        // A full navigation destroys the previous React component state.
        window.location.replace("/auth/login");
      }
    };

    logout();
  }, []);

  return (
    <p style={{ textAlign: "center", marginTop: "2rem" }}>
      Logging out...
    </p>
  );
}