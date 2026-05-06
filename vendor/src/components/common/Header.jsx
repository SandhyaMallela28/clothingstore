import { FiBell, FiSun, FiMoon, FiUser } from 'react-icons/fi';
import { useSelector } from 'react-redux';
import { useState, useEffect } from 'react';

export default function Header({ title }) {
  const { user } = useSelector((s) => s.auth);
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'));

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    localStorage.setItem('vendorTheme', dark ? 'dark' : 'light');
  }, [dark]);

  return (
    <header className="h-16 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between px-6 sticky top-0 z-10">
      <h2 className="font-display font-semibold text-gray-900 dark:text-white">{title}</h2>
      <div className="flex items-center gap-2">
        <button
          onClick={() => setDark((d) => !d)}
          className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500 transition-colors"
        >
          {dark ? <FiSun size={18} /> : <FiMoon size={18} />}
        </button>
        <button className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500 transition-colors relative">
          <FiBell size={18} />
        </button>
        <div className="w-8 h-8 rounded-full bg-brand/10 flex items-center justify-center">
          {user?.avatar ? (
            <img src={user.avatar} alt="" className="w-8 h-8 rounded-full object-cover" />
          ) : (
            <FiUser size={16} className="text-brand" />
          )}
        </div>
      </div>
    </header>
  );
}
