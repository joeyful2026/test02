import "./globals.css";

export const metadata = {
  title: "이지수 애착인형 테스트",
  description: "나는 이지수의 애착인형이 될 수 있을까? 10가지 상황으로 알아보는 이지수 호감도 테스트",
  openGraph: {
    title: "이지수 애착인형 테스트",
    description: "나는 이지수의 애착인형이 될 수 있을까?",
    images: ["/images/level5.png"],
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#F2F9FF",
};

export default function RootLayout({ children }) {
  return (
    <html lang="ko">
      <head>
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.min.css"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
