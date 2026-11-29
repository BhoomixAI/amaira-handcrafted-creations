export const metadata = {
  title: "Amaira Handcraft Creation API",
  description: "Storefront and owner dashboard API",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
