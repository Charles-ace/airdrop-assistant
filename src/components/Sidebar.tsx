import { MessageSquare, LayoutGrid, FileText } from 'lucide-react';

export type NavTab = 'chat' | 'board' | 'notes';

interface SidebarProps {
  active: NavTab;
  onNavigate: (tab: NavTab) => void;
}

const navItems: { id: NavTab; label: string; icon: typeof MessageSquare }[] = [
  { id: 'chat', label: 'Chat', icon: MessageSquare },
  { id: 'board', label: 'Board', icon: LayoutGrid },
  { id: 'notes', label: 'Notes', icon: FileText },
];

export function Sidebar({ active, onNavigate }: SidebarProps) {
  return (
    <nav className="w-16 md:w-56 bg-[#0D0D0F] border-r border-[#1f1f22] flex flex-col shrink-0">
      <div className="hidden md:flex h-14 items-center px-5 text-sm font-semibold tracking-wide text-gray-400 border-b border-[#1f1f22]">
        AIRDROP OPS
      </div>
      <div className="flex md:flex-col gap-1 p-2 md:p-3">
        {navItems.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => onNavigate(id)}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
              active === id
                ? 'bg-[#3B82F6]/10 text-[#3B82F6]'
                : 'text-gray-500 hover:text-gray-300 hover:bg-[#16161A]'
            }`}
          >
            <Icon size={18} />
            <span className="hidden md:inline">{label}</span>
          </button>
        ))}
      </div>
    </nav>
  );
}
