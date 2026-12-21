import "@fontsource/inter/latin-400.css";
import "@fontsource/inter/latin-500.css";
import "@fontsource/inter/latin-600.css";
import "@fontsource/roboto/latin-400.css";
import "@fontsource/roboto/latin-500.css";
import "@fontsource/poppins/latin-400.css";
import "@fontsource/poppins/latin-500.css";
import "@fontsource/poppins/latin-600.css";
import ThemeProvider from "@/engine/ThemeProvider";
import { themeBootstrapScript } from "@/engine/theme";
import CustomizePanel from "@/components/customize/CustomizePanel";
import AssistantPanel from "@/components/assistant/AssistantPanel";
import "./globals.css";

export const metadata = {
  title: "Newton Oyagha | Software Developer",
  description: "Software developer building intelligent digital experiences.",
};

export default function RootLayout({ children }) {
  return (
    // suppressHydrationWarning: the inline script sets data-theme/style before React hydrates
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBootstrapScript }} />
      </head>
      <body>
        <ThemeProvider>
          {children}
          <CustomizePanel />
          <AssistantPanel />
        </ThemeProvider>
      </body>
    </html>
  );
}