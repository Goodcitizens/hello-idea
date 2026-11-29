import './globals.css';

export const metadata = {
  title: 'Purpose Progress Perspective',
  description: 'Write it messy. Get clarity, purpose and progress.',
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}