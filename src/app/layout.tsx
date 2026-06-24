import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CloudNote - 생각을 정리하는 새로운 방법",
  description: "간편한 메모 작성부터 AI 요약, 워크스페이스 공유까지. 클라우드노트에서 아이디어를 기록하고 정리해 보세요.",
  openGraph: {
    title: "CloudNote - 생각을 정리하는 새로운 방법",
    description: "간편한 메모 작성부터 AI 요약, 워크스페이스 공유까지. 클라우드노트에서 아이디어를 기록하고 정리해 보세요.",
    url: "https://saas-deploy.vercel.app",
    siteName: "CloudNote",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "CloudNote Open Graph Image",
      },
    ],
    locale: "ko_KR",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "CloudNote - 생각을 정리하는 새로운 방법",
    description: "간편한 메모 작성부터 AI 요약, 워크스페이스 공유까지. 클라우드노트에서 아이디어를 기록하고 정리해 보세요.",
    images: ["/og-image.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" className="light">
      <head>
        {/* Google Fonts Noto Sans KR */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@300;400;500;700&display=swap"
          rel="stylesheet"
        />
        {/* Material Symbols */}
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-surface-container-lowest font-body-md text-on-surface antialiased selection:bg-primary-container selection:text-on-primary-container">
        {children}
      </body>
    </html>
  );
}
