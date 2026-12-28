import type { Metadata } from "next";
import { Cinzel, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-space-grotesk",
});

const cinzel = Cinzel({
  subsets: ["latin"],
  variable: "--font-cinzel",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
});

export const metadata: Metadata = {
  title: "GitHub TCG — Gerador de Cartas Colecionáveis Holográficas",
  description:
    "Transforme qualquer perfil do GitHub em uma carta holográfica 3D estilo RPG/TCG com classe, raridade, ATK/DEF, habilidades e exportação em PNG.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      className={`${spaceGrotesk.variable} ${cinzel.variable} ${jetbrainsMono.variable} scroll-smooth`}
    >
      <body className="font-sans antialiased bg-[#F2F3F5] text-[#111214] selection:bg-[#B4F02E] selection:text-[#111214]">
        {children}
      </body>
    </html>
  );
}
