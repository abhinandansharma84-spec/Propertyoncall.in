/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { User } from '../types';
import { Home, User as UserIcon, Coins, Phone } from 'lucide-react';

interface NavbarProps {
  currentUser: User | null;
  allUsers: User[];
  onUserChange: (user: User | null) => void;
  isAdminSession?: boolean;
  activePublicPage?: 'listings' | 'dealer-plans';
  onPublicPageChange?: (page: 'listings' | 'dealer-plans') => void;
}

export default function Navbar({ 
  currentUser, 
  allUsers, 
  onUserChange, 
  isAdminSession,
  activePublicPage = 'listings',
  onPublicPageChange
}: NavbarProps) {
  return (
    <>
      {/* Prominent Callout Banner at the Very Top */}
      <div className="bg-slate-900 text-white py-2.5 px-4 text-center border-b border-blue-900 shadow-md relative z-50">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-center gap-1.5 sm:gap-4">
          <div className="flex items-center space-x-2">
            <span className="bg-blue-600 text-white text-[10px] font-black uppercase px-2 py-0.5 rounded-md font-mono tracking-wider animate-pulse">
              HOTLINE
            </span>
            <span className="text-xs sm:text-sm font-bold text-slate-200">
              Direct Owner Listings & Helpline:
            </span>
          </div>
          <a
            href="tel:8287758181"
            className="text-base sm:text-xl font-black text-yellow-300 hover:text-yellow-250 transition-colors tracking-wide flex items-center gap-2"
          >
            <Phone className="h-4 w-4 sm:h-5 sm:h-5 text-yellow-300 fill-yellow-300/25 animate-bounce" />
            <span>+91 8287758181</span>
          </a>
        </div>
      </div>

      <header className="bg-white text-slate-900 shadow-sm border-b border-slate-200 sticky top-0 z-50 transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between min-h-16 flex-col md:flex-row py-3 md:py-0 gap-3 md:gap-4">
            
            {/* Logo and Navigation */}
            <div className="flex items-center space-x-4 flex-col sm:flex-row gap-3 sm:gap-0">
              <div className="flex items-center space-x-3 cursor-pointer select-none" onClick={() => onPublicPageChange?.('listings')}>
                <div className="bg-blue-600 text-white p-2 rounded-xl flex items-center justify-center shadow-sm">
                  <Home className="h-5 w-5" id="nav-logo-icon" />
                </div>
                <div>
                  <h1 className="text-lg sm:text-xl font-black tracking-tight text-slate-900 leading-none">
                    propertyoncall<span className="text-blue-600">.in</span>
                  </h1>
                  <span className="hidden sm:inline-block text-[9px] text-slate-500 font-mono border border-slate-200 px-1.5 py-0.5 rounded uppercase mt-1">
                    100% Direct Owner Network
                  </span>
                </div>
              </div>

              {/* public views navbar options */}
              <div className="flex items-center space-x-1.5 border-l border-slate-200 pl-4 py-1">
                <button
                  type="button"
                  onClick={() => onPublicPageChange?.('listings')}
                  className={`text-xs font-extrabold uppercase tracking-wider py-2 px-3 rounded-xl transition-all cursor-pointer border-0 select-none ${
                    activePublicPage === 'listings'
                      ? 'bg-blue-50 text-blue-600 font-black'
                      : 'text-slate-500 hover:text-slate-800 hover:bg-slate-150/40'
                  }`}
                >
                  🏡 Search Properties
                </button>
                <button
                  type="button"
                  id="nav-dealer-plans-btn"
                  onClick={() => onPublicPageChange?.('dealer-plans')}
                  className={`text-xs font-extrabold uppercase tracking-wider py-2 px-3 rounded-xl transition-all cursor-pointer border-0 select-none ${
                    activePublicPage === 'dealer-plans'
                      ? 'bg-indigo-50 text-indigo-600 font-black'
                      : 'text-slate-500 hover:text-slate-800 hover:bg-slate-150/40'
                  }`}
                >
                  💎 Dealer Plans Public
                </button>
              </div>
            </div>

          {/* User Persona Quick Swapper (for demo evaluation - restricted to Admin) */}
          {currentUser && (currentUser.role === 'admin' || isAdminSession) && (
            <div className="flex items-center space-x-2 bg-slate-100 p-1.5 rounded-xl border border-slate-200 max-w-full overflow-x-auto text-xs shrink-0">
              <span className="text-slate-500 font-semibold px-2 whitespace-nowrap hidden lg:inline">
                Admin Testing Swapper:
              </span>
              <select
                value={currentUser ? currentUser.id : 'guest'}
                onChange={(e) => {
                  if (e.target.value === 'guest') {
                    onUserChange(null);
                  } else {
                    const targetUser = allUsers.find(u => u.id === e.target.value);
                    if (targetUser) onUserChange(targetUser);
                  }
                }}
                className="bg-white text-slate-900 font-bold rounded-lg border border-slate-200 px-3 py-1 text-xs focus:ring-2 focus:ring-blue-600 focus:outline-none cursor-pointer shadow-sm"
                id="role-select-box"
              >
                <option value="guest">🌐 Guest Visitor (No Login)</option>
                {allUsers.map((user) => (
                  <option key={user.id} value={user.id}>
                    {user.name} ({user.role.toUpperCase()})
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* User Status / Info & Navigation */}
          <div className="flex items-center space-x-3 shrink-0">
            {currentUser && currentUser.role === 'dealer' && (
              <div 
                className="bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200/50 px-3.5 py-1.5 rounded-xl flex items-center space-x-1.5 font-bold font-mono text-xs transition-all shadow-sm group"
                title="Your points balance. Listed properties grant 1 point. Contacts cost 1 point."
                id="dealer-points-display"
              >
                <Coins className="h-4 w-4 text-blue-600 animate-pulse group-hover:scale-110 duration-200" />
                <span>Points: {currentUser.points}</span>
              </div>
            )}

            {currentUser ? (
              <div className="flex items-center space-x-3">
                <div className="flex items-center space-x-2 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-xl">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-600"></span>
                  </span>
                  <div className="text-right">
                    <div className="text-xs font-bold text-slate-900 truncate max-w-[100px]" id="user-display-name">
                      {currentUser.name.split(' ')[0]}
                    </div>
                    <div className="text-[10px] text-blue-600 font-mono tracking-wider font-semibold capitalize">
                      {currentUser.role} Desk
                    </div>
                  </div>
                  <UserIcon className="h-4 w-4 text-slate-500 ml-1.5" />
                </div>

                <button
                  type="button"
                  onClick={() => onUserChange(null)}
                  className="bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200/50 px-3 py-1.5 rounded-xl text-xs font-bold tracking-wide transition-colors cursor-pointer"
                  title="Sign Out to Public View"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <a
                  href="#visitor-auth-section"
                  className="bg-blue-600 hover:bg-blue-700 text-white font-extrabold px-4 py-2 rounded-xl text-xs tracking-wide transition-all shadow-sm"
                >
                  Join / Sign In
                </a>
              </div>
            )}

          </div>

        </div>
      </div>
    </header>
    </>
  );
}
