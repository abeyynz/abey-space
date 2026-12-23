'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BookHeart, BookOpen, Clapperboard, CreditCard, Flower2, Home, Image, NotebookPen, Settings, Sparkles } from 'lucide-react';

const groups = [
  { title: 'OVERVIEW', links: [{ label: 'Dashboard', href: '/', icon: Home }] },
  { title: 'MY SPACE', links: [
    { label: 'Hobbies', href: '/hobbies', icon: BookOpen },
    { label: 'Journaling', href: '/journal', icon: BookHeart },
    { label: 'Notes', href: '/notes', icon: NotebookPen },
    { label: 'Finance', href: '/finance', icon: CreditCard },
    { label: 'Gwoman', href: '/gwoman', icon: Flower2 },
    { label: 'Memories', href: '/memories', icon: Image },
  ] },
];

export function Sidebar() {
  const pathname = usePathname();
  return <><aside className="hidden lg:flex w-[258px] shrink-0 flex-col border-r border-white/[0.06] bg-[#191d29] px-5 py-7">
    <Link href="/" className="mb-10 flex items-center gap-3 px-2"><div className="grid h-10 w-10 place-items-center rounded-2xl bg-pink/15 text-pink"><Sparkles size={19}/></div><div><p className="font-semibold tracking-wide text-white">Abey's Space</p><p className="text-[10px] tracking-[.2em] text-muted">A LITTLE SPACE OF MINE</p></div></Link>
    {groups.map(group => <div key={group.title} className="mb-7"><p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-[.2em] text-muted/60">{group.title}</p><nav className="space-y-1">{group.links.map(({label,href,icon:Icon}) => { const active = href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(href + '/'); return <Link key={href} href={href} className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm transition ${active ? 'bg-pink/[0.12] font-medium text-pink' : 'text-muted hover:bg-white/[0.04] hover:text-white'}`}><Icon size={17}/>{label}{active && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-pink"/>}</Link> })}</nav></div>)}
    <div className="mt-auto space-y-3"><Link href="/settings" className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm text-muted hover:bg-white/[0.04] hover:text-white"><Settings size={17}/>Settings</Link><div className="rounded-2xl border border-white/[0.06] bg-white/[0.025] p-4"><p className="text-xs font-medium text-white">A gentle reminder</p><p className="mt-2 text-xs leading-5 text-muted">You don't have to have it all figured out. One day at a time. ♡</p></div></div>
  </aside><div className="sticky top-0 z-20 flex items-center gap-2 overflow-x-auto border-b border-white/[0.06] bg-[#191d29] px-3 py-2 lg:hidden soft-scroll"><Link href="/" className="mr-2 shrink-0 rounded-lg bg-pink/10 px-3 py-2 text-xs font-semibold text-pink">Abey's Space</Link>{groups.flatMap(group => group.links).map(({label,href,icon:Icon}) => { const active = href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(href + '/'); return <Link key={href} href={href} aria-label={label} className={`flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-xs ${active ? 'bg-pink/10 text-pink' : 'text-muted hover:bg-white/[0.04]'}`}><Icon size={15}/><span>{label}</span></Link> })}</div></>;
}
