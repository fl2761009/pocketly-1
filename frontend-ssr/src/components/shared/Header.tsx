'use client';

import { useState, useCallback } from 'react';
import { computeUserHash } from '@/lib/auth';
import { LoginModal } from '@/components/shared/LoginModal';
import type { AuthUser } from '@/hooks/useAuth';

interface HeaderProps {
  currentUser: AuthUser | null;
  onLogin: (username: string, password: string) => void;
  onLogout: () => void;
  isLoadingUsers: boolean;
}

export function Header({ currentUser, onLogin, onLogout, isLoadingUsers }: HeaderProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleLoginClick = useCallback(() => {
    if (currentUser) {
      onLogout();
      return;
    }
    setIsModalOpen(true);
  }, [currentUser, onLogout]);

  return (
    <>
      <header className="header">
        <div className="header-left">
          <h1 className="logo">🛒 MyTests Store</h1>
        </div>
        <div className="header-right">
          {currentUser ? (
            <>
              <span className="user-badge">
                👤 {currentUser.displayName}
              </span>
              <button
                className="btn-logout"
                onClick={handleLoginClick}
              >
                Выйти
              </button>
            </>
          ) : (
            <button
              className="btn-login"
              onClick={handleLoginClick}
              disabled={isLoadingUsers}
            >
              {isLoadingUsers ? '...' : 'Login'}
            </button>
          )}
        </div>
      </header>

      <LoginModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onLogin={onLogin}
        isLoading={isLoadingUsers}
      />
    </>
  );
}
