import { AuthProvider } from "@/lib/auth-context";
import { NotificationProvider } from "@/components/notification";
import "./globals.css";

export const metadata = {
  title: "Task Manager",
  description: "Task Management System",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>
          <NotificationProvider>
            {children}
          </NotificationProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
