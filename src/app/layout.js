import ThemeProvider from "@/engine/ThemeProvider";
import "./globals.css";


export const metadata = {
  title: "Newton Oyagha | Software Developer",
  description:
    "Software developer building intelligent digital experiences.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <ThemeProvider>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}