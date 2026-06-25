// src/app/layout.tsx
import "./globals.css"; // Unga css file path check pannikonga
import NextAuthProvider from "@/components/SessionProvider";

export const metadata = {
  title: "HAZU X",
  description: "Secure. Private. Instant.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-gray-950 text-white">
        <NextAuthProvider>
          {children}
        </NextAuthProvider>
      </body>
    </html>
  );
}