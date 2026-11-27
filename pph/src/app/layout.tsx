import "./globals.css";
export const metadata = { title: "Personal Productivity Hub", description: "Organize Your Life. Create Your Growth." };
export default function Root({ children }: { children: React.ReactNode }) {
  return <html lang="id"><body>{children}</body></html>;
}
