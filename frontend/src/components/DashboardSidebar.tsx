'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { 
  LayoutDashboard, 
  FileText, 
  Search, 
  ShieldCheck, 
  Settings, 
  LogOut 
} from 'lucide-react';
import { clsx } from 'clsx';

const navItems = [
  { name: 'Home', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Job Search', href: '/dashboard/job-search', icon: Search },
  { name: 'ATS Checker', href: '/dashboard/ats-checker', icon: ShieldCheck },
  { name: 'My Resumes', href: '/dashboard/resumes', icon: FileText },
];

export default function DashboardSidebar() {
  const pathname = usePathname();
  const { logout } = useAuth();

  return (
    <div className="w-64 bg-white shadow-sm border-r border-gray-200 flex flex-col h-full">
      <div className="p-6">
        <h1 className="text-2xl font-bold text-indigo-600">ResumeAI</h1>
      </div>
      
      <nav className="mt-6 flex-1 px-4 space-y-1">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.name}
              href={item.href}
              className={clsx(
                "flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors",
                isActive 
                  ? "bg-indigo-50 text-indigo-700" 
                  : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
              )}
            >
              <item.icon className={clsx("w-5 h-5 mr-3", isActive ? "text-indigo-600" : "text-gray-400")} />
              {item.name}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-gray-100">
        <Link 
          href="/dashboard/settings"
          className={clsx(
            "flex items-center px-4 py-3 text-sm font-medium rounded-lg text-gray-600 hover:bg-gray-50 hover:text-gray-900 transition-colors mb-2",
            pathname === '/dashboard/settings' && "bg-indigo-50 text-indigo-700"
          )}
        >
          <Settings className="w-5 h-5 mr-3 text-gray-400" />
          Settings
        </Link>
        <button 
          onClick={logout} 
          className="w-full flex items-center px-4 py-3 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors"
        >
          <LogOut className="w-5 h-5 mr-3" />
          Logout
        </button>
      </div>
    </div>
  );
}
