import { Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  ClipboardCheck, 
  Calendar, 
  Target,
  Trophy
} from 'lucide-react';
import { cn } from '@/lib/utils';

const navItems = [
  { icon: LayoutDashboard, label: 'แดชบอร์ด', path: '/' },
  { icon: Users, label: 'รายชื่อนักกีฬา', path: '/players' },
  { icon: ClipboardCheck, label: 'เช็คชื่อ', path: '/attendance' },
  { icon: Calendar, label: 'ตารางซ้อม', path: '/schedule' },
  { icon: Target, label: 'กระดานแทคติก', path: '/tactics' },
];

export const Sidebar = () => {
  const location = useLocation();

  return (
    <aside className="fixed left-0 top-0 z-40 h-screen w-64 border-r border-border bg-card">
      <div className="flex h-full flex-col">
        {/* Logo */}
        <div className="flex items-center gap-3 px-6 py-6 border-b border-border">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl header-gradient">
            <Trophy className="h-5 w-5 text-primary-foreground" />
          </div>
          <div>
            <h1 className="font-display text-lg font-bold text-foreground">
              Futsal Manager
            </h1>
            <p className="text-xs text-muted-foreground">ระบบจัดการทีม</p>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 p-4">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={cn('nav-link', isActive && 'active')}
              >
                <item.icon className="h-5 w-5" />
                <span className="font-medium">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="border-t border-border p-4">
          <div className="rounded-xl bg-primary/10 p-4">
            <p className="text-sm font-medium text-primary">💡 เคล็ดลับ</p>
            <p className="mt-1 text-xs text-muted-foreground">
              ลากวางผู้เล่นในกระดานแทคติกเพื่อวางแผนเกม
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
};
