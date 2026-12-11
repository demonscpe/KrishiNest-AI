import { Providers } from "@/components/providers";
import "@fontsource-variable/mona-sans";
import "./globals.css";
export const metadata = {
    title: "KrishiNest-AI",
    description: "Intelligent Cloud–Mobile Precision Agriculture with AI-Based Nursery Management, Digital Plant QR Passports, and IoT Crop Protection.",
    manifest: "/manifest.webmanifest",
    icons: {
        icon: "/icon.svg",
    },
};
export const viewport = {
    themeColor: "#0A5030",
    width: "device-width",
    initialScale: 1,
};
export default function RootLayout({ children, }) {
    return (<html lang="en">
      <body className="min-h-screen bg-[#F7F9F7] text-[#17251D] antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>);
}
