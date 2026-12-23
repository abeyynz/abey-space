import type { Metadata } from 'next';
import './globals.css';
import { Sidebar } from '@/components/sidebar';
export const metadata: Metadata = { title: "Abey's Space", description: 'Your own little corner of the universe.' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en"><body><div className="flex min-h-screen flex-col lg:flex-row"><Sidebar/><main className="min-w-0 flex-1">{children}</main></div></body></html>; }
