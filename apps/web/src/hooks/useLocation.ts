import { useState, useEffect } from "react";

export function useLocation() {
  const [pathname, setPathname] = useState("");
  const [href, setHref] = useState("");

  useEffect(() => {
    // Only run on client side
    if (typeof window === "undefined") return;

    const updateLocation = () => {
      setPathname(window.location.pathname);
      setHref(window.location.href);
    };

    // Set initial values
    updateLocation();

    // Listen for navigation changes
    window.addEventListener("popstate", updateLocation);

    return () => {
      window.removeEventListener("popstate", updateLocation);
    };
  }, []);

  const navigate = (url: string) => {
    if (typeof window !== "undefined") {
      window.location.href = url;
    }
  };

  return { pathname, href, navigate };
}
