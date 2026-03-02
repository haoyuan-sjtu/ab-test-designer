import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AB 测试设计助手",
  description: "智能化的实验设计，让数据驱动决策更简单",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body className="antialiased font-sans">
        {children}
      </body>
    </html>
  );
}
