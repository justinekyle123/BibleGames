'use client';

import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  LogIn,
  LogOut,
  ShieldCheck,
  UserPlus,
  X,
} from 'lucide-react';
import { CharacterAvatar } from '@/features/characters/components/CharacterAvatar';
import {
  listLocalAccounts,
  signInLocalAccount,
  signUpLocalAccount,
} from '@/features/auth/localAuth';
import {
  AvatarCustomization,
  PublicUserAccount,
} from '@/features/persistence/schema';

interface AccountAuthModalProps {
  activeAccount: PublicUserAccount | null;
  playerLevel: number;
  playerRank: string;
  avatar: AvatarCustomization;
  hasGuestProgress: boolean;
  onAuthSuccess: (
    account: PublicUserAccount,
    mode: 'signin' | 'signup',
    keepGuestProgress: boolean
  ) => void;
  onSignOut: () => void;
  onClose: () => void;
}

type AuthTab = 'signin' | 'signup';

export function AccountAuthModal({
  activeAccount,
  playerLevel,
  playerRank,
  avatar,
  hasGuestProgress,
  onAuthSuccess,
  onSignOut,
  onClose,
}: AccountAuthModalProps) {
  const [tab, setTab] = useState<AuthTab>(activeAccount ? 'signin' : 'signup');
  const [switchingAccount, setSwitchingAccount] = useState(false);

  // Sign-in form
  const [identifier, setIdentifier] = useState('');
  const [signInPassword, setSignInPassword] = useState('');

  // Sign-up form
  const [displayName, setDisplayName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [signUpPassword, setSignUpPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [keepGuestProgress, setKeepGuestProgress] = useState(hasGuestProgress);

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [savedAccounts, setSavedAccounts] = useState<PublicUserAccount[]>([]);

  useEffect(() => {
    const id = window.setTimeout(() => {
      setSavedAccounts(listLocalAccounts());
    }, 0);
    return () => window.clearTimeout(id);
  }, [activeAccount]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await signInLocalAccount({
        identifier,
        password: signInPassword,
      });
      if (!res.ok || !res.account) {
        setError(res.error || 'Could not sign in.');
        return;
      }
      onAuthSuccess(res.account, 'signin', false);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await signUpLocalAccount({
        displayName,
        username,
        email,
        password: signUpPassword,
        confirmPassword,
      });
      if (!res.ok || !res.account) {
        setError(res.error || 'Could not create account.');
        return;
      }
      onAuthSuccess(res.account, 'signup', keepGuestProgress);
    } finally {
      setSubmitting(false);
    }
  };

  const showSignedInCard = activeAccount !== null && !switchingAccount;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0f0b07]/75 p-4 backdrop-blur-[2px]">
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="relative flex max-h-[min(92vh,100%)] w-full max-w-md flex-col overflow-hidden rounded-2xl border-[3px] border-[#3a2614] bg-[#f7f0e0] text-[#241911] shadow-[0_6px_0_0_#a87c39,0_9px_0_0_#3a2614,0_24px_48px_rgba(0,0,0,0.5)]"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#b99357]/45 bg-[#efe2c4] px-5 py-3.5">
          <div>
            <p className="font-display text-[10px] font-semibold tracking-widest text-[#7a5422] uppercase">
              Local Pilgrim Account
            </p>
            <h2 className="font-display text-lg font-bold text-[#22170f]">
              {showSignedInCard
                ? 'Account Profile'
                : tab === 'signup'
                  ? 'Create Account'
                  : 'Sign In'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close account window"
            className="flex h-9 w-9 items-center justify-center rounded-md border border-[#b99357]/60 bg-[#f7f0e0] text-[#4a341e] transition-colors hover:bg-[#e7d6b1] hover:text-[#1a140f]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="parchment-scroll overflow-y-auto p-5">
          {showSignedInCard ? (
            <div className="space-y-4">
              <div className="flex items-center gap-3.5 rounded-xl border-2 border-[#c29b5b]/60 bg-[#efe3c8] p-3.5">
                <div className="h-14 w-14 shrink-0 overflow-hidden rounded-full border-2 border-[#8c6125] bg-[#241911]">
                  <CharacterAvatar avatar={avatar} variant="portrait" size={56} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="truncate font-display text-base font-bold text-[#22170f]">
                      {activeAccount.display_name}
                    </span>
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#3c6932]" />
                  </div>
                  <p className="truncate text-xs font-medium text-[#6e5028]">
                    @{activeAccount.username}
                    {activeAccount.email ? ` · ${activeAccount.email}` : ''}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#594127]">
                    Lv.{playerLevel} {playerRank}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2 rounded-lg border border-[#b99357]/40 bg-[#f2e8d2] px-3 py-2.5 text-[11px] leading-relaxed text-[#4f3b26]">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#5e7245]" />
                <span>
                  Your account and quiz progress are saved locally on this device with salted password hashing—no external API is used.
                </span>
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => {
                    setError(null);
                    setTab('signin');
                    setSwitchingAccount(true);
                  }}
                  className="flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg border-2 border-[#8c6125] bg-[#efe1c0] px-4 py-2 font-display text-xs font-semibold text-[#2a1d12] transition-colors hover:bg-[#e5d2a4]"
                >
                  <LogIn className="h-4 w-4" />
                  <span>Switch Account</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onSignOut();
                    onClose();
                  }}
                  className="flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg border-2 border-[#8f2e24] bg-[#a63a2e] px-4 py-2 font-display text-xs font-semibold text-[#f9f1df] transition-colors hover:bg-[#b84437]"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Tabs */}
              <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-[#b99357]/55 bg-[#e9dab9] p-1">
                <button
                  type="button"
                  onClick={() => {
                    setTab('signin');
                    setError(null);
                  }}
                  className={`flex items-center justify-center gap-1.5 rounded-lg py-2 font-display text-xs font-semibold transition-colors ${
                    tab === 'signin'
                      ? 'border border-[#8c6125] bg-[#d4a24c] text-[#1a140f] shadow-sm'
                      : 'text-[#5b4225] hover:bg-[#dfd0ab]'
                  }`}
                >
                  <LogIn className="h-3.5 w-3.5" />
                  <span>Sign In</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTab('signup');
                    setError(null);
                  }}
                  className={`flex items-center justify-center gap-1.5 rounded-lg py-2 font-display text-xs font-semibold transition-colors ${
                    tab === 'signup'
                      ? 'border border-[#8c6125] bg-[#d4a24c] text-[#1a140f] shadow-sm'
                      : 'text-[#5b4225] hover:bg-[#dfd0ab]'
                  }`}
                >
                  <UserPlus className="h-3.5 w-3.5" />
                  <span>Sign Up</span>
                </button>
              </div>

              {error && (
                <div className="rounded-lg border border-[#a63a2e]/60 bg-[#f4d8d4] px-3 py-2 text-xs font-medium text-[#6b1f16]">
                  {error}
                </div>
              )}

              {tab === 'signin' ? (
                <form onSubmit={handleSignIn} className="space-y-3">
                  <div>
                    <label
                      htmlFor="acct-identifier"
                      className="mb-1 block font-display text-[11px] font-semibold tracking-wide text-[#5a3f20]"
                    >
                      Username or Email
                    </label>
                    <input
                      id="acct-identifier"
                      type="text"
                      autoComplete="username"
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      placeholder="pilgrim_david or name@email.com"
                      className="w-full rounded-lg border-2 border-[#b99357]/70 bg-[#fffaf0] px-3 py-2 text-sm text-[#241911] outline-none placeholder:text-[#9c8462] focus:border-[#8c6125]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="acct-signin-password"
                      className="mb-1 block font-display text-[11px] font-semibold tracking-wide text-[#5a3f20]"
                    >
                      Password
                    </label>
                    <div className="relative">
                      <input
                        id="acct-signin-password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="current-password"
                        value={signInPassword}
                        onChange={(e) => setSignInPassword(e.target.value)}
                        placeholder="Enter your password"
                        className="w-full rounded-lg border-2 border-[#b99357]/70 bg-[#fffaf0] py-2 pl-3 pr-10 text-sm text-[#241911] outline-none placeholder:text-[#9c8462] focus:border-[#8c6125]"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((p) => !p)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#6e522c] hover:text-[#241911]"
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border-2 border-[#3a2614] bg-[#d4a24c] px-4 py-2 font-display text-xs font-bold tracking-wider text-[#1a140f] shadow-[0_3px_0_0_#7a531e] transition-transform hover:bg-[#e1b561] active:translate-y-[1px] active:shadow-[0_2px_0_0_#7a531e] disabled:opacity-60"
                  >
                    <LogIn className="h-4 w-4" />
                    <span>{submitting ? 'Signing In...' : 'Sign In'}</span>
                  </button>

                  {savedAccounts.length > 0 && (
                    <div className="border-t border-[#b99357]/35 pt-3">
                      <p className="mb-1.5 font-display text-[10px] font-semibold tracking-wider text-[#7a5422] uppercase">
                        Accounts on This Device
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {savedAccounts.slice(0, 5).map((acc) => (
                          <button
                            key={acc.id}
                            type="button"
                            onClick={() => {
                              setIdentifier(acc.username);
                              setError(null);
                            }}
                            className="rounded-md border border-[#b99357]/60 bg-[#efe2c4] px-2.5 py-1 text-[11px] font-medium text-[#3b2918] hover:border-[#8c6125] hover:bg-[#e5d2a4]"
                          >
                            @{acc.username}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </form>
              ) : (
                <form onSubmit={handleSignUp} className="space-y-3">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="acct-display-name"
                        className="mb-1 block font-display text-[11px] font-semibold tracking-wide text-[#5a3f20]"
                      >
                        Display Name
                      </label>
                      <input
                        id="acct-display-name"
                        type="text"
                        value={displayName}
                        onChange={(e) => setDisplayName(e.target.value)}
                        placeholder="e.g., Naomi"
                        className="w-full rounded-lg border-2 border-[#b99357]/70 bg-[#fffaf0] px-3 py-2 text-sm text-[#241911] outline-none placeholder:text-[#9c8462] focus:border-[#8c6125]"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="acct-username"
                        className="mb-1 block font-display text-[11px] font-semibold tracking-wide text-[#5a3f20]"
                      >
                        Username
                      </label>
                      <input
                        id="acct-username"
                        type="text"
                        autoComplete="username"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        placeholder="e.g., naomi_7"
                        className="w-full rounded-lg border-2 border-[#b99357]/70 bg-[#fffaf0] px-3 py-2 text-sm text-[#241911] outline-none placeholder:text-[#9c8462] focus:border-[#8c6125]"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="acct-email"
                      className="mb-1 block font-display text-[11px] font-semibold tracking-wide text-[#5a3f20]"
                    >
                      Email <span className="font-normal text-[#876d49]">(optional)</span>
                    </label>
                    <input
                      id="acct-email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="w-full rounded-lg border-2 border-[#b99357]/70 bg-[#fffaf0] px-3 py-2 text-sm text-[#241911] outline-none placeholder:text-[#9c8462] focus:border-[#8c6125]"
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="acct-signup-password"
                        className="mb-1 block font-display text-[11px] font-semibold tracking-wide text-[#5a3f20]"
                      >
                        Password
                      </label>
                      <div className="relative">
                        <input
                          id="acct-signup-password"
                          type={showPassword ? 'text' : 'password'}
                          autoComplete="new-password"
                          value={signUpPassword}
                          onChange={(e) => setSignUpPassword(e.target.value)}
                          placeholder="Min 6 chars"
                          className="w-full rounded-lg border-2 border-[#b99357]/70 bg-[#fffaf0] py-2 pl-3 pr-9 text-sm text-[#241911] outline-none placeholder:text-[#9c8462] focus:border-[#8c6125]"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((p) => !p)}
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#6e522c] hover:text-[#241911]"
                        >
                          {showPassword ? (
                            <EyeOff className="h-4 w-4" />
                          ) : (
                            <Eye className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                    </div>
                    <div>
                      <label
                        htmlFor="acct-confirm-password"
                        className="mb-1 block font-display text-[11px] font-semibold tracking-wide text-[#5a3f20]"
                      >
                        Confirm
                      </label>
                      <input
                        id="acct-confirm-password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="new-password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Repeat password"
                        className="w-full rounded-lg border-2 border-[#b99357]/70 bg-[#fffaf0] px-3 py-2 text-sm text-[#241911] outline-none placeholder:text-[#9c8462] focus:border-[#8c6125]"
                      />
                    </div>
                  </div>

                  {!activeAccount && hasGuestProgress && (
                    <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-[#b99357]/45 bg-[#efe3c8] px-3 py-2 text-xs text-[#3b2918]">
                      <input
                        type="checkbox"
                        checked={keepGuestProgress}
                        onChange={(e) => setKeepGuestProgress(e.target.checked)}
                        className="h-4 w-4 accent-[#8c6125]"
                      />
                      <span>Keep my current guest progress, coins, and badges</span>
                    </label>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border-2 border-[#3a2614] bg-[#d4a24c] px-4 py-2 font-display text-xs font-bold tracking-wider text-[#1a140f] shadow-[0_3px_0_0_#7a531e] transition-transform hover:bg-[#e1b561] active:translate-y-[1px] active:shadow-[0_2px_0_0_#7a531e] disabled:opacity-60"
                  >
                    <UserPlus className="h-4 w-4" />
                    <span>{submitting ? 'Creating Account...' : 'Create Account'}</span>
                  </button>
                </form>
              )}

              <div className="flex items-start gap-2 rounded-lg border border-[#b99357]/35 bg-[#f2e8d2] px-3 py-2 text-[11px] leading-relaxed text-[#5c4529]">
                <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#5e7245]" />
                <span>
                  Offline local account — stored securely on this device with no external sign-in API.
                </span>
              </div>

              {switchingAccount && activeAccount && (
                <button
                  type="button"
                  onClick={() => {
                    setSwitchingAccount(false);
                    setError(null);
                  }}
                  className="w-full text-center font-display text-xs font-semibold text-[#6e4f27] hover:underline"
                >
                  Back to @{activeAccount.username}
                </button>
              )}
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
