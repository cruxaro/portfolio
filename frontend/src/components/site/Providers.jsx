import { useEffect } from "react";
import { MotionConfig } from "framer-motion";
import { ThemeProvider } from "next-themes";

// Motion follows the operating-system reduced-motion setting.
export const Providers = ({ children }) => {
  useEffect(() => {
    const update = () => {
      document.documentElement.toggleAttribute("data-page-hidden", document.hidden);
    };
    update();
    document.addEventListener("visibilitychange", update);
    return () => {
      document.removeEventListener("visibilitychange", update);
      document.documentElement.removeAttribute("data-page-hidden");
    };
  }, []);

  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </ThemeProvider>
  );
};
