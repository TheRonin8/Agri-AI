import { NavLink } from 'react-router-dom';
import { Home, MessageSquare, Sliders, History, Settings, Leaf } from 'lucide-react';

export const Sidebar = () => {
  const navItems = [
    { to: '/', icon: Home, label: 'Dashboard' },
    { to: '/chat', icon: MessageSquare, label: 'Chat' },
    { to: '/predict', icon: Sliders, label: 'Manual Predict' },
    { to: '/history', icon: History, label: 'History' },
    { to: '/settings', icon: Settings, label: 'Settings' },
  ];

  return (
    <div className="w-64 h-screen bg-white border-r border-[#E5E3DB] flex flex-col">
      {/* Logo */}
      <div className="p-6 border-b border-[#E5E3DB]">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-[#2D5A27] rounded-lg flex items-center justify-center">
            <Leaf className="w-6 h-6 text-white" strokeWidth={1.5} />
          </div>
          <div>
            <h1 className="text-xl font-medium text-[#1A1D1A]" style={{ fontFamily: 'Cabinet Grotesk' }}>
              AgriAdvisor
            </h1>
            <p className="text-xs text-[#8A9188]">Smart Farming</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4">
        <ul className="space-y-2">
          {navItems.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                data-testid={`nav-${item.label.toLowerCase().replace(' ', '-')}`}
                className={({ isActive }) =>
                  `flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                    isActive
                      ? 'bg-[#2D5A27] text-white'
                      : 'text-[#5C625A] hover:bg-[#F0EFEA]'
                  }`
                }
              >
                <item.icon className="w-5 h-5" strokeWidth={1.5} />
                <span className="font-medium">{item.label}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-[#E5E3DB]">
        <p className="text-xs text-[#8A9188] text-center">
          © 2025 AgriAdvisor
        </p>
      </div>
    </div>
  );
};