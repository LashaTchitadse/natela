import type { Metadata } from "next";
import { Noto_Sans_Georgian, Noto_Serif_Georgian } from "next/font/google";
import "./globals.css";

const sansGeorgian = Noto_Sans_Georgian({
  variable: "--font-noto-sans-georgian",
  subsets: ["georgian", "latin"],
});

const serifGeorgian = Noto_Serif_Georgian({
  variable: "--font-noto-serif-georgian",
  subsets: ["georgian", "latin"],
  weight: ["400", "600", "700"],
});

export const metadata: Metadata = {
  title: "ნათელა — ყავის ფინჯნის მკითხაობა",
  description:
    "შენს ფინჯანში ჩავიხედავ და გეტყვი, რას ხედავს ნალექი. პერსონალური მკითხაობა ყავის ფინჯნიდან. გასართობი მიზნით.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ka"
      className={`${sansGeorgian.variable} ${serifGeorgian.variable} h-full antialiased`}
    >
      <body className="min-h-full font-[family-name:var(--font-noto-sans-georgian)]">
        {children}
      </body>
    </html>
  );
}
