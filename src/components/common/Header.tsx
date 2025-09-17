import React from 'react';
import { UserButton } from '@clerk/clerk-react';
import { Link } from 'react-router-dom';

interface HeaderProps {
  showUserButton?: boolean;
  additionalActions?: React.ReactNode;
}

const Header: React.FC<HeaderProps> = ({ showUserButton = true, additionalActions }) => {
  return (
    <header className="sticky top-0 z-10 flex items-center justify-between whitespace-nowrap border-b border-b-[#EAE5E1] bg-[#f9f6f4]/80 px-10 py-4 backdrop-blur-sm">
      <a className="flex items-center gap-3 text-2xl font-bold" href="/">
        <svg className="h-8 w-8 text-primary" fill="none" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
          <g clipPath="url(#clip0_6_330)">
            <path clipRule="evenodd" d="M24 0.757355L47.2426 24L24 47.2426L0.757355 24L24 0.757355ZM21 35.7574V12.2426L9.24264 24L21 35.7574Z" fill="currentColor" fillRule="evenodd"></path>
          </g>
          <defs>
            <clipPath id="clip0_6_330">
              <rect fill="white" height="48" width="48"></rect>
            </clipPath>
          </defs>
        </svg>
        <h1 className="hidden md:block">StoryTime AI</h1>
      </a>
      <div className="flex items-center gap-4">
        {showUserButton ? (
          <>
            <button
              className="hidden md:flex items-center justify-center rounded-full bg-white p-2.5 text-text-muted transition-colors hover:bg-white/80"
              onClick={() => {
                // Navigate to library and focus on search
                window.location.href = '/library?show=library';
                // Focus search input after navigation
                setTimeout(() => {
                  const searchInput = document.querySelector('input[placeholder*="search"]') as HTMLInputElement;
                  if (searchInput) {
                    searchInput.focus();
                  }
                }, 100);
              }}
              title="Search Stories"
            >
              <span className="material-symbols-outlined">search</span>
            </button>
            <Link 
              to="/credits"
              className="hidden md:flex items-center justify-center rounded-full bg-white p-2.5 text-text-muted transition-colors hover:bg-white/80"
              title="Purchase Credits"
            >
              <span className="material-symbols-outlined">account_balance_wallet</span>
            </Link>
            {additionalActions}
            <button
              className="hidden md:flex items-center justify-center rounded-full bg-white p-2.5 text-text-muted transition-colors hover:bg-white/80"
              onClick={() => {
                // Open settings modal or navigate to settings
                alert('Settings panel coming soon! 🔧\n\nFeatures planned:\n• Account settings\n• Story preferences\n• Theme selection\n• Export options');
              }}
              title="Settings"
            >
              <span className="material-symbols-outlined">settings</span>
            </button>
            <UserButton 
              appearance={{
                elements: {
                  avatarBox: {
                    width: '40px',
                    height: '40px'
                  }
                }
              }}
            />
          </>
        ) : (
          <div className="flex items-center gap-8">
            <a className="text-base font-medium leading-normal hover:text-primary transition-colors" href="#">Home</a>
            <a className="text-base font-medium leading-normal hover:text-primary transition-colors" href="#">My Stories</a>
            <a className="text-base font-medium leading-normal hover:text-primary transition-colors" href="#">About</a>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;