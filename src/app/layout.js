import { Geologica } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import { CartProvider } from "@/components/providers/CartProvider";
import NavigationEffects from "@/components/providers/NavigationEffects";
import "./globals.css";

const geologica = Geologica({
  variable: "--font-geologica",
  subsets: ["latin"],
  axes: ["SHRP", "CRSV"],
  display: "swap",
});

export const metadata = {
  title: {
    default: "PixelMart: digital assets, inspected before you buy",
    template: "%s | PixelMart",
  },
  description:
    "PixelMart is a marketplace where independent creators sell website templates, UI kits, source code, graphics, illustrations, e-books and presentation templates.",
};

export const viewport = {
  themeColor: "#0b1218",
  colorScheme: "dark",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${geologica.variable} dark h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <CartProvider>
          <NavigationEffects>{children}</NavigationEffects>
          <Toaster position="top-center" richColors={false} closeButton />
        </CartProvider>
      </body>
    </html>
  );
}
