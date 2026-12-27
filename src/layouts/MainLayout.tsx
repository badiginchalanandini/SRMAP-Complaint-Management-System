import React from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../store/auth';
import { LayoutDashboard, PlusCircle, MessageSquare, LogOut, Menu, X } from 'lucide-react';
import { useState } from 'react';

export default function MainLayout() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard, roles: ['student', 'admin', 'technician', 'faculty', 'hod'] },
    { name: 'Raise Complaint', path: '/raise-complaint', icon: PlusCircle, roles: ['student', 'faculty', 'hod'] },
    { name: 'Faculty Feedback', path: '/faculty-feedback', icon: MessageSquare, roles: ['student'] },
  ];

  const filteredNavItems = navItems.filter(item => item.roles.includes(user?.role || ''));

  const getBackgroundImage = () => {
    switch (location.pathname) {
      case '/dashboard':
        return 'https://theacademicinsights.com/wp-content/uploads/2023/02/SRM-AP-University.jpeg';
      case '/raise-complaint':
        return 'https://studyriserr.com/images/gal_img/1709813891Auditorium1.jpg';
      case '/faculty-feedback':
        return 'https://shikshahub.com/uploads/blogs/1%20(4).jpg';
      default:
        return 'https://theacademicinsights.com/wp-content/uploads/2023/02/SRM-AP-University.jpeg';
    }
  };

  return (
    <div 
      className="min-h-screen flex flex-col bg-cover bg-center bg-no-repeat bg-fixed"
      style={{ backgroundImage: `linear-gradient(rgba(0,0,0,0.6), rgba(0,0,0,0.6)), url("${getBackgroundImage()}")` }}
    >
      {/* Top Navigation */}
      <nav className="bg-white/10 backdrop-blur-md border-b border-white/20 text-white shadow-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <Link to="/dashboard" className="flex-shrink-0 flex items-center gap-3">
                <img 
                  src="https://upload.wikimedia.org/wikipedia/en/6/6e/SRM_University%2C_Andhra_Pradesh_logo.png" 
                  alt="SRMAP Logo" 
                  className="h-10 object-contain bg-white p-1 rounded shadow-sm"
                />
                <span className="font-bold text-xl tracking-tight">SRMAP CMS</span>
              </Link>
            </div>
            
            {/* Desktop Menu */}
            <div className="hidden md:flex items-center space-x-4">
              {filteredNavItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                      isActive ? 'bg-white/20 text-white' : 'text-gray-200 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <Icon size={18} />
                    {item.name}
                  </Link>
                );
              })}
              
              <div className="ml-4 pl-4 border-l border-white/20 flex items-center gap-4">
                <div className="text-sm">
                  <p className="font-medium text-white">{user?.name}</p>
                  <p className="text-gray-300 text-xs capitalize">{user?.role}</p>
                </div>
                <button
                  onClick={handleLogout}
                  className="p-2 text-gray-200 hover:bg-white/10 hover:text-white rounded-md transition-colors"
                  title="Logout"
                >
                  <LogOut size={20} />
                </button>
              </div>
            </div>

            {/* Mobile menu button */}
            <div className="flex items-center md:hidden">
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="p-2 rounded-md text-gray-200 hover:bg-white/10 hover:text-white focus:outline-none"
              >
                {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden bg-black/50 backdrop-blur-md border-t border-white/10">
            <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
              {filteredNavItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={`flex items-center gap-3 block px-3 py-2 rounded-md text-base font-medium ${
                      isActive ? 'bg-white/20 text-white' : 'text-gray-200 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <Icon size={20} />
                    {item.name}
                  </Link>
                );
              })}
              <button
                onClick={handleLogout}
                className="flex w-full items-center gap-3 px-3 py-2 rounded-md text-base font-medium text-gray-200 hover:bg-white/10 hover:text-white"
              >
                <LogOut size={20} />
                Logout
              </button>
            </div>
          </div>
        )}
      </nav>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Outlet />
      </main>
    </div>
  );
}
