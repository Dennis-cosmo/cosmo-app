import { useState, useEffect } from "react";

export function useHash() {
  const [hash, setHash] = useState("");

  useEffect(() => {
    // Only run on client side
    if (typeof window === "undefined") return;

    const updateHash = () => {
      setHash(window.location.hash);
    };

    // Set initial hash
    updateHash();

    // Listen for hash changes
    window.addEventListener("hashchange", updateHash);

    return () => {
      window.removeEventListener("hashchange", updateHash);
    };
  }, []);

  return hash;
}
