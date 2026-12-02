import { FormEvent, useEffect, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import {
  ArrowLeft,
  Bookmark,
  CheckCircle2,
  Eye,
  EyeOff,
  LogOut,
  MailCheck,
  Pencil,
  Printer,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import {
  EVENT_INFO,
  INSTITUTIONS,
  PROGRAMMES,
  SCHEDULE_ITEMS,
} from '../data/eventData';
import {
  FeedbackEntry,
  fetchMyFeedbackHistory,
  resendVerificationEmail,
  saveMyRegistration,
  savePendingDraft,
  sendPasswordReset,
  signInVisitorAccount,
  signOutVisitor,
  signUpVisitorAccount,
  submitVisitorFeedback,
  syncItineraryBulk,
  VisitorRegistration,
} from '../services/openDayService';

export type PortalTab = 'register' | 'login' | 'itinerary' | 'feedback';

interface RegistrationPortalProps {
  authUser: User | null;
  authLoading: boolean;
  existingRegistration: VisitorRegistration | null;
  savedSessionIds: string[];
  initialSessions: Array<'morning' | 'afternoon'>;
  onRegistrationSaved: (reg: VisitorRegistration) => void;
  onToggleSaveSession: (sessionId: string) => void;
  onBackToEvent: () => void;
  onExploreProgramme: () => void;
}

function PassMatrixPattern({ seed }: { seed: string }) {
  const code = seed || '233';
  const cells = Array.from({ length: 25 }, (_, i) => {
    const charCode = code.charCodeAt(i % code.length) || 65;
    return (charCode + i * 7) % 3 !== 0;
  });

  return (
    <div
      aria-hidden="true"
      className="grid grid-cols-5 gap-1 p-2 bg-zinc-100 rounded-lg border border-zinc-300 w-16 h-16 shrink-0"
    >
      {cells.map((filled, idx) => (
        <span
          key={idx}
          className={`block rounded-[1px] ${filled ? 'bg-[#09090B]' : 'bg-zinc-300'}`}
        />
      ))}
    </div>
  );
}

export function RegistrationPortal({
  authUser,
  authLoading,
  existingRegistration,
  savedSessionIds,
  initialSessions,
  onRegistrationSaved,
  onToggleSaveSession,
  onBackToEvent,
  onExploreProgramme,
}: RegistrationPortalProps) {
  const [activeTab, setActiveTab] = useState<PortalTab>('register');
  const [isEditingPass, setIsEditingPass] = useState(false);

  // Registration / Pass Edit form state
  const [fullname, setFullname] = useState('');
  const [rollno, setRollno] = useState('233');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [institution, setInstitution] = useState('Lahore Garrison University');
  const [programme, setProgramme] = useState('bscs');
  const [attending, setAttending] = useState<'student' | 'teacher' | 'guest'>('student');
  const [sessions, setSessions] = useState<Array<'morning' | 'afternoon'>>(
    initialSessions.length > 0 ? initialSessions : ['morning']
  );
  const [visitdate, setVisitdate] = useState(EVENT_INFO.isoDate);
  const [arrival, setArrival] = useState('09:30');
  const [guests, setGuests] = useState(0);
  const [access, setAccess] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [regErrors, setRegErrors] = useState<Record<string, string>>({});
  const [isSubmittingReg, setIsSubmittingReg] = useState(false);
  const [pendingConfirmEmail, setPendingConfirmEmail] = useState<string | null>(null);
  const [resendMessage, setResendMessage] = useState('');

  // Login form state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [showResetForm, setShowResetForm] = useState(false);
  const [resetMessage, setResetMessage] = useState('');

  // Feedback form state
  const [fbName, setFbName] = useState('');
  const [fbEmail, setFbEmail] = useState('');
  const [fbMessage, setFbMessage] = useState('');
  const [fbErrors, setFbErrors] = useState<Record<string, string>>({});
  const [isSubmittingFb, setIsSubmittingFb] = useState(false);
  const [fbHistory, setFbHistory] = useState<FeedbackEntry[]>([]);
  const [fbReceipt, setFbReceipt] = useState<{
    id: string;
    name: string;
    email: string;
  } | null>(null);

  // Sync form fields from authenticated user or existing DB registration
  useEffect(() => {
    if (existingRegistration) {
      setFullname(existingRegistration.fullname);
      setRollno(existingRegistration.rollno);
      setEmail(existingRegistration.email);
      setMobile(existingRegistration.mobile);
      setInstitution(existingRegistration.institution);
      setProgramme(existingRegistration.programme);
      setAttending(existingRegistration.attending);
      setSessions(existingRegistration.sessions);
      setVisitdate(existingRegistration.visitdate);
      setArrival(existingRegistration.arrival);
      setGuests(existingRegistration.guests);
      setAccess(existingRegistration.access);
      setIsEditingPass(false);
    } else if (authUser) {
      setEmail(authUser.email ?? '');
      const metaName = authUser.user_metadata?.fullname;
      const metaRoll = authUser.user_metadata?.rollno;
      if (typeof metaName === 'string' && metaName) setFullname(metaName);
      if (typeof metaRoll === 'string' && metaRoll) setRollno(metaRoll);
      setIsEditingPass(true);
    }
  }, [existingRegistration, authUser]);

  // Pre-fill feedback email/name when signed in and load feedback history
  useEffect(() => {
    if (authUser) {
      if (!fbEmail && authUser.email) setFbEmail(authUser.email);
      if (!fbName && existingRegistration?.fullname) setFbName(existingRegistration.fullname);
      void fetchMyFeedbackHistory(authUser.id).then(setFbHistory);
      if (activeTab === 'login') {
        setActiveTab('register');
      }
    } else {
      setFbHistory([]);
      if (activeTab === 'itinerary') {
        setActiveTab('register');
      }
    }
  }, [authUser, existingRegistration]);

  useEffect(() => {
    if (!existingRegistration && initialSessions.length > 0) {
      setSessions(initialSessions);
    }
  }, [initialSessions, existingRegistration]);

  const toggleSessionBlock = (block: 'morning' | 'afternoon') => {
    setSessions((prev) =>
      prev.includes(block) ? prev.filter((item) => item !== block) : [...prev, block]
    );
    setRegErrors((prev) => ({ ...prev, sessions: '' }));
  };

  const handleResetRegistration = () => {
    setFullname('');
    setRollno('');
    if (!authUser) setEmail('');
    setMobile('');
    setInstitution('');
    setProgramme('bscs');
    setAttending('student');
    setSessions(['morning']);
    setVisitdate(EVENT_INFO.isoDate);
    setArrival('09:30');
    setGuests(0);
    setAccess('');
    setRegPassword('');
    setRegErrors({});
  };

  const validateRegistrationForm = (requirePassword: boolean) => {
    const errors: Record<string, string> = {};
    const cleanName = fullname.trim();
    const cleanRoll = rollno.trim();
    const cleanEmail = email.trim();
    const cleanMobile = mobile.replace(/[\s-]/g, '');

    if (cleanName.length < 3 || cleanName.length > 60) {
      errors.fullname = 'Enter your full name (3 to 60 characters).';
    }
    if (!/^[A-Za-z0-9-]{2,20}$/.test(cleanRoll)) {
      errors.rollno =
        'Enter a valid roll number (at least 2 letters, digits, or hyphens, e.g. 233).';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      errors.email = 'Enter a valid email address.';
    }
    if (!/^[0-9]{11}$/.test(cleanMobile)) {
      errors.mobile = 'Enter an 11-digit mobile number (e.g. 03001234567).';
    }
    if (sessions.length === 0) {
      errors.sessions = 'Select at least one session block (Morning or Afternoon).';
    }
    if (visitdate !== EVENT_INFO.isoDate) {
      errors.visitdate = `Open Day takes place on ${EVENT_INFO.dateLabel}.`;
    }
    if (arrival < '09:00' || arrival > '15:30') {
      errors.arrival = 'Arrival time must be between 09:00 and 15:30.';
    }
    if (guests < 0 || guests > 3) {
      errors.guests = 'Extra guests must be between 0 and 3.';
    }
    if (requirePassword && regPassword.length < 6) {
      errors.regPassword = 'Password must be at least 6 characters for account sign-in.';
    }

    return errors;
  };

  const handleRegisterSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const needsAccountCreation = !authUser;
    const errors = validateRegistrationForm(needsAccountCreation);

    if (Object.keys(errors).length > 0) {
      setRegErrors(errors);
      return;
    }

    setIsSubmittingReg(true);
    setRegErrors({});
    setResendMessage('');

    const cleanName = fullname.trim();
    const cleanRoll = rollno.trim();
    const cleanEmail = (authUser?.email || email).trim().toLowerCase();
    const cleanMobile = mobile.replace(/[\s-]/g, '');
    const passCode =
      existingRegistration?.passCode ||
      `LGU-CS-${cleanRoll.toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`;

    try {
      let targetUserId = authUser?.id ?? null;

      if (!targetUserId) {
        const signUpRes = await signUpVisitorAccount({
          email: cleanEmail,
          password: regPassword,
          fullname: cleanName,
          rollno: cleanRoll,
        });

        if (signUpRes.error) {
          setRegErrors({ form: signUpRes.error });
          return;
        }

        if (signUpRes.needsEmailConfirmation) {
          savePendingDraft({
            fullname: cleanName,
            rollno: cleanRoll,
            email: cleanEmail,
            mobile: cleanMobile,
            institution: institution.trim() || 'Lahore Garrison University',
            programme,
            attending,
            sessions,
            visitdate,
            arrival,
            guests,
            access: access.trim(),
          });
          setPendingConfirmEmail(cleanEmail);
          return;
        }

        targetUserId = signUpRes.user?.id ?? null;
      }

      if (!targetUserId) {
        setRegErrors({
          form: 'Could not verify your session. Please sign in and try again.',
        });
        return;
      }

      const saveRes = await saveMyRegistration(targetUserId, {
        passCode,
        fullname: cleanName,
        rollno: cleanRoll,
        email: cleanEmail,
        mobile: cleanMobile,
        institution: institution.trim() || 'Lahore Garrison University',
        programme,
        attending,
        sessions,
        visitdate,
        arrival,
        guests,
        access: access.trim(),
      });

      if (saveRes.error || !saveRes.registration) {
        setRegErrors({
          form: saveRes.error || 'Could not save your pass to the database.',
        });
        return;
      }

      if (savedSessionIds.length > 0) {
        await syncItineraryBulk(targetUserId, savedSessionIds);
      }

      onRegistrationSaved(saveRes.registration);
      setIsEditingPass(false);
    } finally {
      setIsSubmittingReg(false);
    }
  };

  const handleResendConfirmation = async () => {
    if (!pendingConfirmEmail) return;
    setResendMessage('');
    const res = await resendVerificationEmail(pendingConfirmEmail);
    setResendMessage(
      res.ok
        ? 'Verification email resent. Check your inbox and spam folder.'
        : res.error || 'Could not resend verification email.'
    );
  };

  const handleLoginSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setResetMessage('');

    if (showResetForm) {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(loginEmail.trim())) {
        setLoginError('Enter your account email address first.');
        return;
      }
      setIsLoggingIn(true);
      try {
        const res = await sendPasswordReset(loginEmail);
        if (!res.ok) {
          setLoginError(res.error || 'Unable to send reset email.');
        } else {
          setResetMessage(
            'Password reset link sent. Check your inbox to choose a new password.'
          );
        }
      } finally {
        setIsLoggingIn(false);
      }
      return;
    }

    setIsLoggingIn(true);
    try {
      const res = await signInVisitorAccount({
        email: loginEmail,
        password: loginPassword,
      });

      if (res.error) {
        setLoginError(res.error);
        return;
      }

      setLoginPassword('');
      setActiveTab('register');
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleSignOut = async () => {
    await signOutVisitor();
    setPendingConfirmEmail(null);
    setIsEditingPass(false);
    handleResetRegistration();
    setActiveTab('login');
  };

  const handleFeedbackSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const errors: Record<string, string> = {};

    if (fbName.trim().length < 2) {
      errors.fbName = 'Please enter your name.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fbEmail.trim())) {
      errors.fbEmail = 'Please enter a valid email address.';
    }
    if (fbMessage.trim().length < 8) {
      errors.fbMessage = 'Please write a short message (at least 8 characters).';
    }

    if (Object.keys(errors).length > 0) {
      setFbErrors(errors);
      return;
    }

    setIsSubmittingFb(true);
    setFbErrors({});

    try {
      const ticketId = `FB-${Math.floor(10000 + Math.random() * 90000)}`;
      const result = await submitVisitorFeedback({
        userId: authUser?.id ?? null,
        ticketId,
        name: fbName.trim(),
        email: fbEmail.trim(),
        message: fbMessage.trim(),
      });

      if (!result.ok) {
        setFbErrors({
          form: result.error || 'Could not save feedback. Please try again.',
        });
        return;
      }

      setFbReceipt({
        id: ticketId,
        name: fbName.trim(),
        email: fbEmail.trim(),
      });
      setFbMessage('');
      if (authUser) {
        const refreshed = await fetchMyFeedbackHistory(authUser.id);
        setFbHistory(refreshed);
      }
    } finally {
      setIsSubmittingFb(false);
    }
  };

  const programmeLabel = (code: string) =>
    PROGRAMMES.find((p) => p.value === code)?.label || code;

  const previewPass =
    existingRegistration && !isEditingPass
      ? existingRegistration
      : {
          passCode:
            existingRegistration?.passCode ||
            `LGU-CS-${(rollno.trim() || '233').toUpperCase()}-DRAFT`,
          fullname: fullname.trim() || 'Visitor Name',
          rollno: rollno.trim() || '233',
          email: (authUser?.email || email).trim() || 'visitor@lgu.edu.pk',
          mobile: mobile.trim() || '03000000000',
          institution: institution.trim() || 'Lahore Garrison University',
          programme,
          attending,
          sessions:
            sessions.length > 0
              ? sessions
              : (['morning'] as Array<'morning' | 'afternoon'>),
          visitdate,
          arrival,
          guests,
          access,
          createdAt: EVENT_INFO.dateLabel,
        };

  const savedScheduleObjects = SCHEDULE_ITEMS.filter((item) =>
    savedSessionIds.includes(item.id)
  );

  const inputClass =
    'mt-1.5 block w-full px-3.5 py-2.5 text-sm text-white bg-zinc-900 border border-white/15 rounded-lg placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-[#C8FF2E] focus:border-[#C8FF2E]';

  const tabs: Array<{ id: PortalTab; label: string }> = authUser
    ? [
        { id: 'register', label: 'My Pass' },
        { id: 'itinerary', label: `Itinerary (${savedScheduleObjects.length})` },
        { id: 'feedback', label: 'Feedback' },
      ]
    : [
        { id: 'register', label: 'Register' },
        { id: 'login', label: 'Sign In' },
        { id: 'feedback', label: 'Feedback' },
      ];

  return (
    <main className="py-10 sm:py-14 bg-[#09090B] text-white conference-grid min-h-[calc(100vh-8rem)]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
        <div className="no-print mb-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <button
              type="button"
              onClick={onBackToEvent}
              className="inline-flex items-center gap-2 text-sm font-medium text-zinc-400 hover:text-[#C8FF2E] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              Back to event overview
            </button>

            {authUser && (
              <div className="flex items-center gap-3 text-xs">
                <span className="font-mono text-zinc-400 truncate max-w-[240px]">
                  {authUser.email}
                </span>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 font-semibold text-zinc-200 bg-white/[0.06] border border-white/15 hover:bg-white/[0.12] rounded-lg transition-colors cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                  Sign Out
                </button>
              </div>
            )}
          </div>

          <div className="mt-4 flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-white/10">
            <div>
              <p className="font-mono text-xs font-semibold tracking-wider uppercase text-[#C8FF2E]">
                Visitor Portal · {EVENT_INFO.dateLabel}
              </p>
              <h1 className="mt-1 font-display text-3xl sm:text-4xl font-bold text-white tracking-tight">
                {authUser ? 'My Open Day Account' : 'Pass Registration & Sign In'}
              </h1>
            </div>

            <div
              role="tablist"
              aria-label="Visitor portal sections"
              className="inline-flex items-center gap-1 p-1 bg-white/[0.06] border border-white/10 rounded-lg self-start"
            >
              {tabs.map((tab) => {
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveTab(tab.id)}
                    className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[#C8FF2E] text-[#09090B]'
                        : 'text-zinc-300 hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 no-print">
            {authLoading ? (
              <div className="bg-zinc-950/90 border border-white/10 rounded-2xl p-8 text-sm text-zinc-400">
                Loading your account session...
              </div>
            ) : pendingConfirmEmail ? (
              <section className="bg-zinc-950/90 border border-white/15 rounded-2xl p-6 sm:p-8 space-y-5">
                <div className="flex items-center gap-2.5 text-[#C8FF2E] font-semibold text-sm">
                  <MailCheck className="w-5 h-5" aria-hidden="true" />
                  <span>Confirm your email to activate your pass</span>
                </div>

                <h2 className="font-display text-2xl font-bold text-white">
                  Verification link sent to {pendingConfirmEmail}
                </h2>
                <p className="text-sm text-zinc-300 leading-relaxed">
                  Open the confirmation link in your email, then sign in below. Your registration details are preserved and will save to your account automatically as soon as you sign in.
                </p>

                {resendMessage && (
                  <p className="text-xs font-medium text-[#C8FF2E]">{resendMessage}</p>
                )}

                <div className="pt-4 border-t border-white/10 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setLoginEmail(pendingConfirmEmail);
                      setPendingConfirmEmail(null);
                      setActiveTab('login');
                    }}
                    className="px-5 py-2.5 text-sm font-semibold text-[#09090B] bg-[#C8FF2E] hover:bg-[#D8FF66] rounded-lg transition-colors cursor-pointer"
                  >
                    Proceed to Sign In
                  </button>
                  <button
                    type="button"
                    onClick={handleResendConfirmation}
                    className="px-4 py-2.5 text-sm font-semibold text-white bg-white/[0.06] border border-white/15 hover:bg-white/[0.12] rounded-lg transition-colors cursor-pointer"
                  >
                    Resend Confirmation
                  </button>
                </div>
              </section>
            ) : activeTab === 'register' &&
              authUser &&
              existingRegistration &&
              !isEditingPass ? (
              <section className="bg-zinc-950/90 border border-white/15 rounded-2xl p-6 sm:p-8 space-y-5">
                <div className="flex items-center gap-2.5 text-[#C8FF2E] font-semibold text-sm">
                  <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
                  <span>Digital Visitor Pass Active</span>
                </div>

                <h2 className="font-display text-2xl font-bold text-white">
                  Welcome back, {existingRegistration.fullname}
                </h2>
                <p className="text-sm text-zinc-300 leading-relaxed">
                  Your pass{' '}
                  <span className="font-mono font-semibold text-white">
                    {existingRegistration.passCode}
                  </span>{' '}
                  is synced with the database for {EVENT_INFO.dateLabel}. You can print your lanyard badge or update your arrival time, extra guests, and session blocks anytime.
                </p>

                <div className="pt-4 border-t border-white/10 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-[#09090B] bg-[#C8FF2E] hover:bg-[#D8FF66] rounded-lg transition-colors cursor-pointer"
                  >
                    <Printer className="w-4 h-4" aria-hidden="true" />
                    Print Lanyard Pass
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsEditingPass(true)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-white/[0.06] border border-white/15 hover:bg-white/[0.12] rounded-lg transition-colors cursor-pointer"
                  >
                    <Pencil className="w-4 h-4" aria-hidden="true" />
                    Edit Pass Details
                  </button>
                </div>
              </section>
            ) : activeTab === 'register' ? (
              <form onSubmit={handleRegisterSubmit} noValidate className="space-y-6">
                <fieldset className="bg-zinc-950/90 border border-white/10 rounded-2xl p-6 sm:p-7">
                  <legend className="text-base font-display font-bold text-white px-1">
                    {authUser ? 'Update Visitor Details' : 'Create Account & Visitor Pass'}
                  </legend>

                  <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="fullname"
                        className="block text-sm font-medium text-zinc-300"
                      >
                        Full name
                      </label>
                      <input
                        id="fullname"
                        name="fullname"
                        type="text"
                        value={fullname}
                        onChange={(e) => setFullname(e.target.value)}
                        placeholder="e.g. Ali Raza"
                        required
                        minLength={3}
                        maxLength={60}
                        aria-invalid={Boolean(regErrors.fullname)}
                        className={inputClass}
                      />
                      {regErrors.fullname && (
                        <p role="alert" className="mt-1.5 text-xs font-medium text-red-400">
                          {regErrors.fullname}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="rollno"
                        className="block text-sm font-medium text-zinc-300"
                      >
                        Roll number
                      </label>
                      <input
                        id="rollno"
                        name="rollno"
                        type="text"
                        value={rollno}
                        onChange={(e) => setRollno(e.target.value)}
                        placeholder="e.g. 233 or BSCS-233"
                        required
                        aria-invalid={Boolean(regErrors.rollno)}
                        className={`${inputClass} font-mono`}
                      />
                      {regErrors.rollno && (
                        <p role="alert" className="mt-1.5 text-xs font-medium text-red-400">
                          {regErrors.rollno}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="email"
                        className="block text-sm font-medium text-zinc-300"
                      >
                        Email address
                      </label>
                      <input
                        id="email"
                        name="email"
                        type="email"
                        value={authUser?.email || email}
                        onChange={(e) => setEmail(e.target.value)}
                        disabled={Boolean(authUser)}
                        placeholder="you@example.com"
                        required
                        aria-invalid={Boolean(regErrors.email)}
                        className={`${inputClass} disabled:opacity-60`}
                      />
                      {regErrors.email && (
                        <p role="alert" className="mt-1.5 text-xs font-medium text-red-400">
                          {regErrors.email}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="mobile"
                        className="block text-sm font-medium text-zinc-300"
                      >
                        Mobile (11 digits)
                      </label>
                      <input
                        id="mobile"
                        name="mobile"
                        type="tel"
                        value={mobile}
                        onChange={(e) => setMobile(e.target.value)}
                        placeholder="03001234567"
                        required
                        aria-invalid={Boolean(regErrors.mobile)}
                        className={`${inputClass} font-mono`}
                      />
                      {regErrors.mobile && (
                        <p role="alert" className="mt-1.5 text-xs font-medium text-red-400">
                          {regErrors.mobile}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="institution"
                        className="block text-sm font-medium text-zinc-300"
                      >
                        Institution
                      </label>
                      <input
                        id="institution"
                        name="institution"
                        type="text"
                        list="institutions-list"
                        value={institution}
                        onChange={(e) => setInstitution(e.target.value)}
                        placeholder="Select or type your institution"
                        className={inputClass}
                      />
                      <datalist id="institutions-list">
                        {INSTITUTIONS.map((inst) => (
                          <option key={inst} value={inst} />
                        ))}
                      </datalist>
                    </div>

                    <div>
                      <label
                        htmlFor="programme"
                        className="block text-sm font-medium text-zinc-300"
                      >
                        Programme of interest
                      </label>
                      <select
                        id="programme"
                        name="programme"
                        value={programme}
                        onChange={(e) => setProgramme(e.target.value)}
                        className={inputClass}
                      >
                        {PROGRAMMES.map((item) => (
                          <option key={item.value} value={item.value}>
                            {item.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    {!authUser && (
                      <div className="sm:col-span-2">
                        <label
                          htmlFor="reg-password"
                          className="block text-sm font-medium text-zinc-300"
                        >
                          Account password (min 6 characters)
                        </label>
                        <div className="mt-1.5 relative max-w-sm">
                          <input
                            id="reg-password"
                            name="password"
                            type={showRegPassword ? 'text' : 'password'}
                            value={regPassword}
                            onChange={(e) => setRegPassword(e.target.value)}
                            placeholder="Create password"
                            required
                            aria-invalid={Boolean(regErrors.regPassword)}
                            className="block w-full pr-10 px-3.5 py-2.5 text-sm text-white bg-zinc-900 border border-white/15 rounded-lg placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-[#C8FF2E] focus:border-[#C8FF2E]"
                          />
                          <button
                            type="button"
                            onClick={() => setShowRegPassword((prev) => !prev)}
                            aria-label={showRegPassword ? 'Hide password' : 'Show password'}
                            className="absolute inset-y-0 right-0 px-3 flex items-center text-zinc-400 hover:text-white cursor-pointer"
                          >
                            {showRegPassword ? (
                              <EyeOff className="w-4 h-4" aria-hidden="true" />
                            ) : (
                              <Eye className="w-4 h-4" aria-hidden="true" />
                            )}
                          </button>
                        </div>
                        {regErrors.regPassword && (
                          <p role="alert" className="mt-1.5 text-xs font-medium text-red-400">
                            {regErrors.regPassword}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                </fieldset>

                <fieldset className="bg-zinc-950/90 border border-white/10 rounded-2xl p-6 sm:p-7">
                  <legend className="text-base font-display font-bold text-white px-1">
                    Visit Preferences
                  </legend>

                  <div className="mt-4 space-y-6">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      <div role="group" aria-labelledby="attending-lbl">
                        <span
                          id="attending-lbl"
                          className="block text-sm font-medium text-zinc-300"
                        >
                          Attending as
                        </span>
                        <div className="mt-2 grid grid-cols-3 gap-2">
                          {(['student', 'teacher', 'guest'] as const).map((role) => {
                            const checked = attending === role;
                            return (
                              <label
                                key={role}
                                className={`flex items-center justify-center px-3 py-2.5 text-xs font-semibold rounded-lg border cursor-pointer transition-colors capitalize ${
                                  checked
                                    ? 'bg-[#C8FF2E] border-[#C8FF2E] text-[#09090B]'
                                    : 'bg-zinc-900 border-white/15 text-zinc-300 hover:bg-white/[0.06]'
                                }`}
                              >
                                <input
                                  type="radio"
                                  name="attending"
                                  value={role}
                                  checked={checked}
                                  onChange={() => setAttending(role)}
                                  className="sr-only"
                                />
                                {role}
                              </label>
                            );
                          })}
                        </div>
                      </div>

                      <div role="group" aria-labelledby="sessions-lbl">
                        <span
                          id="sessions-lbl"
                          className="block text-sm font-medium text-zinc-300"
                        >
                          Session blocks
                        </span>
                        <div className="mt-2 grid grid-cols-2 gap-2">
                          {(['morning', 'afternoon'] as const).map((block) => {
                            const checked = sessions.includes(block);
                            return (
                              <label
                                key={block}
                                className={`flex items-center justify-center px-3 py-2.5 text-xs font-semibold rounded-lg border cursor-pointer transition-colors capitalize ${
                                  checked
                                    ? 'bg-[#C8FF2E] border-[#C8FF2E] text-[#09090B]'
                                    : 'bg-zinc-900 border-white/15 text-zinc-300 hover:bg-white/[0.06]'
                                }`}
                              >
                                <input
                                  type="checkbox"
                                  name="sessions"
                                  value={block}
                                  checked={checked}
                                  onChange={() => toggleSessionBlock(block)}
                                  className="sr-only"
                                />
                                {block} ({block === 'morning' ? '09:00' : '13:30'})
                              </label>
                            );
                          })}
                        </div>
                        {regErrors.sessions && (
                          <p role="alert" className="mt-1.5 text-xs font-medium text-red-400">
                            {regErrors.sessions}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                      <div>
                        <label
                          htmlFor="visitdate"
                          className="block text-sm font-medium text-zinc-300"
                        >
                          Visit date
                        </label>
                        <input
                          id="visitdate"
                          name="visitdate"
                          type="date"
                          min={EVENT_INFO.isoDate}
                          max={EVENT_INFO.isoDate}
                          value={visitdate}
                          onChange={(e) => setVisitdate(e.target.value)}
                          className={`${inputClass} font-mono`}
                        />
                        {regErrors.visitdate && (
                          <p role="alert" className="mt-1.5 text-xs font-medium text-red-400">
                            {regErrors.visitdate}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="arrival"
                          className="block text-sm font-medium text-zinc-300"
                        >
                          Arrival (09:00 – 15:30)
                        </label>
                        <input
                          id="arrival"
                          name="arrival"
                          type="time"
                          min="09:00"
                          max="15:30"
                          value={arrival}
                          onChange={(e) => setArrival(e.target.value)}
                          className={`${inputClass} font-mono`}
                        />
                        {regErrors.arrival && (
                          <p role="alert" className="mt-1.5 text-xs font-medium text-red-400">
                            {regErrors.arrival}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="guests"
                          className="block text-sm font-medium text-zinc-300"
                        >
                          Extra guests (0 to 3)
                        </label>
                        <input
                          id="guests"
                          name="guests"
                          type="number"
                          min={0}
                          max={3}
                          value={guests}
                          onChange={(e) => setGuests(Number(e.target.value))}
                          className={`${inputClass} font-mono`}
                        />
                        {regErrors.guests && (
                          <p role="alert" className="mt-1.5 text-xs font-medium text-red-400">
                            {regErrors.guests}
                          </p>
                        )}
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="access"
                        className="block text-sm font-medium text-zinc-300"
                      >
                        Access requirements (optional)
                      </label>
                      <textarea
                        id="access"
                        name="access"
                        rows={3}
                        value={access}
                        onChange={(e) => setAccess(e.target.value)}
                        placeholder="Wheelchair access, seating preferences, or lab accommodation notes"
                        className={inputClass}
                      />
                    </div>
                  </div>
                </fieldset>

                {regErrors.form && (
                  <p
                    role="alert"
                    className="p-3 rounded-lg bg-red-950/60 border border-red-500/40 text-xs font-medium text-red-300"
                  >
                    {regErrors.form}
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-4">
                  {existingRegistration ? (
                    <button
                      type="button"
                      onClick={() => setIsEditingPass(false)}
                      className="px-4 py-2.5 text-sm font-semibold text-zinc-300 bg-white/[0.06] border border-white/15 hover:bg-white/[0.12] rounded-lg transition-colors cursor-pointer"
                    >
                      Cancel Edit
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleResetRegistration}
                      disabled={isSubmittingReg}
                      className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-zinc-300 bg-white/[0.06] border border-white/15 hover:bg-white/[0.12] rounded-lg transition-colors cursor-pointer disabled:opacity-50"
                    >
                      <RotateCcw className="w-4 h-4" aria-hidden="true" />
                      Reset Form
                    </button>
                  )}

                  <button
                    type="submit"
                    disabled={isSubmittingReg}
                    className="inline-flex items-center justify-center px-6 py-3 text-sm font-semibold text-[#09090B] bg-[#C8FF2E] hover:bg-[#D8FF66] rounded-lg transition-colors cursor-pointer disabled:opacity-60"
                  >
                    {isSubmittingReg
                      ? 'Saving...'
                      : existingRegistration
                      ? 'Save Pass Changes'
                      : 'Create Account & Issue Pass'}
                  </button>
                </div>
              </form>
            ) : activeTab === 'login' ? (
              <section className="bg-zinc-950/90 border border-white/10 rounded-2xl p-6 sm:p-8">
                <h2 className="font-display text-xl font-bold text-white">
                  {showResetForm ? 'Reset Account Password' : 'Visitor Sign In'}
                </h2>
                <p className="mt-1.5 text-sm text-zinc-400">
                  {showResetForm
                    ? 'Enter your registered email to receive a password reset link.'
                    : 'Sign in with your email and password to view, edit, or print your visitor pass and saved itinerary.'}
                </p>

                <form onSubmit={handleLoginSubmit} noValidate className="mt-6 space-y-4">
                  <div>
                    <label
                      htmlFor="login-email"
                      className="block text-sm font-medium text-zinc-300"
                    >
                      Email address
                    </label>
                    <input
                      id="login-email"
                      type="email"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      required
                      placeholder="you@example.com"
                      className={inputClass}
                    />
                  </div>

                  {!showResetForm && (
                    <div>
                      <div className="flex items-center justify-between">
                        <label
                          htmlFor="login-password"
                          className="block text-sm font-medium text-zinc-300"
                        >
                          Password
                        </label>
                        <button
                          type="button"
                          onClick={() => {
                            setShowResetForm(true);
                            setLoginError('');
                          }}
                          className="text-xs font-medium text-zinc-400 hover:text-[#C8FF2E] cursor-pointer"
                        >
                          Forgot password?
                        </button>
                      </div>
                      <div className="mt-1.5 relative">
                        <input
                          id="login-password"
                          type={showLoginPassword ? 'text' : 'password'}
                          value={loginPassword}
                          onChange={(e) => setLoginPassword(e.target.value)}
                          required
                          className="block w-full pr-10 px-3.5 py-2.5 text-sm text-white bg-zinc-900 border border-white/15 rounded-lg placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-[#C8FF2E] focus:border-[#C8FF2E]"
                        />
                        <button
                          type="button"
                          onClick={() => setShowLoginPassword((prev) => !prev)}
                          aria-label={showLoginPassword ? 'Hide password' : 'Show password'}
                          className="absolute inset-y-0 right-0 px-3 flex items-center text-zinc-400 hover:text-white cursor-pointer"
                        >
                          {showLoginPassword ? (
                            <EyeOff className="w-4 h-4" aria-hidden="true" />
                          ) : (
                            <Eye className="w-4 h-4" aria-hidden="true" />
                          )}
                        </button>
                      </div>
                    </div>
                  )}

                  {loginError && (
                    <p
                      role="alert"
                      className="p-3 rounded-lg bg-red-950/60 border border-red-500/40 text-xs font-medium text-red-300"
                    >
                      {loginError}
                    </p>
                  )}

                  {resetMessage && (
                    <p className="p-3 rounded-lg bg-[#C8FF2E]/10 border border-[#C8FF2E]/40 text-xs font-medium text-[#C8FF2E]">
                      {resetMessage}
                    </p>
                  )}

                  <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                    {showResetForm ? (
                      <button
                        type="button"
                        onClick={() => {
                          setShowResetForm(false);
                          setLoginError('');
                          setResetMessage('');
                        }}
                        className="text-xs font-semibold text-zinc-400 hover:text-[#C8FF2E] cursor-pointer"
                      >
                        Back to Sign In
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setActiveTab('register')}
                        className="text-xs font-semibold text-zinc-400 hover:text-[#C8FF2E] cursor-pointer"
                      >
                        Need a new pass? Register
                      </button>
                    )}

                    <button
                      type="submit"
                      disabled={isLoggingIn}
                      className="px-5 py-2.5 text-sm font-semibold text-[#09090B] bg-[#C8FF2E] hover:bg-[#D8FF66] rounded-lg transition-colors cursor-pointer disabled:opacity-60"
                    >
                      {isLoggingIn
                        ? 'Please wait...'
                        : showResetForm
                        ? 'Send Reset Link'
                        : 'Sign In'}
                    </button>
                  </div>
                </form>
              </section>
            ) : activeTab === 'itinerary' ? (
              <section className="bg-zinc-950/90 border border-white/10 rounded-2xl p-6 sm:p-8 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h2 className="font-display text-xl font-bold text-white">
                      Saved Sessions ({savedScheduleObjects.length})
                    </h2>
                    <p className="mt-1 text-sm text-zinc-400">
                      Synced directly with your Open Day account across devices.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onExploreProgramme}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-white/[0.06] border border-white/15 hover:bg-white/[0.12] rounded-lg transition-colors cursor-pointer"
                  >
                    <Bookmark className="w-3.5 h-3.5 text-[#C8FF2E]" aria-hidden="true" />
                    Browse Programme
                  </button>
                </div>

                {savedScheduleObjects.length === 0 ? (
                  <div className="p-6 border border-dashed border-white/15 rounded-xl text-center space-y-3">
                    <p className="text-sm text-zinc-400">
                      No sessions saved yet. Bookmark sessions from the Programme or Speakers page to build your schedule.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {savedScheduleObjects.map((item) => (
                      <div
                        key={item.id}
                        className="p-4 bg-white/[0.03] border border-white/10 rounded-xl flex items-center justify-between gap-4"
                      >
                        <div className="min-w-0">
                          <p className="font-mono text-xs text-[#C8FF2E] tabular-nums">
                            {item.time} – {item.endTime} · {item.room}
                          </p>
                          <p className="mt-1 font-display text-base font-bold text-white truncate">
                            {item.title}
                          </p>
                          {item.speakerName && (
                            <p className="text-xs text-zinc-400">{item.speakerName}</p>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => onToggleSaveSession(item.id)}
                          aria-label={`Remove ${item.title} from itinerary`}
                          className="p-2 text-zinc-400 hover:text-red-400 rounded-lg hover:bg-white/[0.05] transition-colors cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            ) : (
              <div className="space-y-6">
                <section className="bg-zinc-950/90 border border-white/10 rounded-2xl p-6 sm:p-8">
                  <h2 className="font-display text-xl font-bold text-white">
                    Contact & Event Feedback
                  </h2>
                  <p className="mt-1.5 text-sm text-zinc-400">
                    Send questions about admissions, lab tours, or group visits directly to the CS Open Day team.
                  </p>

                  {fbReceipt ? (
                    <div className="mt-6 p-5 bg-[#C8FF2E]/10 border border-[#C8FF2E]/40 rounded-xl space-y-3">
                      <div className="flex items-center gap-2 text-[#C8FF2E] font-semibold text-sm">
                        <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                        <span>Feedback saved ({fbReceipt.id})</span>
                      </div>
                      <p className="text-sm text-zinc-200">
                        Thank you, {fbReceipt.name}. Your message has been recorded for{' '}
                        <span className="font-medium text-white">{fbReceipt.email}</span>.
                      </p>
                      <button
                        type="button"
                        onClick={() => setFbReceipt(null)}
                        className="px-4 py-2 text-xs font-semibold text-[#09090B] bg-[#C8FF2E] hover:bg-[#D8FF66] rounded-lg transition-colors cursor-pointer"
                      >
                        Send another message
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleFeedbackSubmit} noValidate className="mt-6 space-y-4">
                      <div>
                        <label
                          htmlFor="fb-name"
                          className="block text-sm font-medium text-zinc-300"
                        >
                          Name
                        </label>
                        <input
                          id="fb-name"
                          type="text"
                          value={fbName}
                          onChange={(e) => setFbName(e.target.value)}
                          required
                          className={inputClass}
                        />
                        {fbErrors.fbName && (
                          <p role="alert" className="mt-1.5 text-xs font-medium text-red-400">
                            {fbErrors.fbName}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="fb-email"
                          className="block text-sm font-medium text-zinc-300"
                        >
                          Email
                        </label>
                        <input
                          id="fb-email"
                          type="email"
                          value={fbEmail}
                          onChange={(e) => setFbEmail(e.target.value)}
                          required
                          className={inputClass}
                        />
                        {fbErrors.fbEmail && (
                          <p role="alert" className="mt-1.5 text-xs font-medium text-red-400">
                            {fbErrors.fbEmail}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="fb-message"
                          className="block text-sm font-medium text-zinc-300"
                        >
                          Message
                        </label>
                        <textarea
                          id="fb-message"
                          rows={4}
                          value={fbMessage}
                          onChange={(e) => setFbMessage(e.target.value)}
                          required
                          className={inputClass}
                        />
                        {fbErrors.fbMessage && (
                          <p role="alert" className="mt-1.5 text-xs font-medium text-red-400">
                            {fbErrors.fbMessage}
                          </p>
                        )}
                      </div>

                      {fbErrors.form && (
                        <p
                          role="alert"
                          className="p-3 rounded-lg bg-red-950/60 border border-red-500/40 text-xs font-medium text-red-300"
                        >
                          {fbErrors.form}
                        </p>
                      )}

                      <div className="pt-2 flex justify-end">
                        <button
                          type="submit"
                          disabled={isSubmittingFb}
                          className="px-5 py-2.5 text-sm font-semibold text-[#09090B] bg-[#C8FF2E] hover:bg-[#D8FF66] rounded-lg transition-colors cursor-pointer disabled:opacity-60"
                        >
                          {isSubmittingFb ? 'Sending...' : 'Send feedback'}
                        </button>
                      </div>
                    </form>
                  )}
                </section>

                {authUser && fbHistory.length > 0 && (
                  <section className="bg-zinc-950/90 border border-white/10 rounded-2xl p-6 space-y-3">
                    <h3 className="font-display text-base font-bold text-white">
                      Your Submitted Messages
                    </h3>
                    <div className="space-y-2.5">
                      {fbHistory.map((item) => (
                        <div
                          key={item.ticketId}
                          className="p-3.5 bg-white/[0.03] border border-white/10 rounded-xl text-xs space-y-1"
                        >
                          <div className="flex items-center justify-between text-zinc-400 font-mono">
                            <span className="text-[#C8FF2E] font-semibold">
                              {item.ticketId}
                            </span>
                            <span>{item.createdAt}</span>
                          </div>
                          <p className="text-zinc-200 leading-relaxed">{item.message}</p>
                        </div>
                      ))}
                    </div>
                  </section>
                )}
              </div>
            )}
          </div>

          <aside className="lg:col-span-5 lg:sticky lg:top-24">
            <div
              aria-label="Digital visitor pass preview"
              className="bg-white text-[#09090B] rounded-2xl overflow-hidden shadow-2xl border border-zinc-200"
            >
              <div className="bg-[#09090B] px-6 pt-4 pb-2 flex justify-center">
                <div
                  aria-hidden="true"
                  className="w-16 h-2.5 rounded-full bg-zinc-800 border border-white/10"
                />
              </div>

              <div className="bg-[#C8FF2E] px-6 py-4 flex items-center justify-between gap-4 border-b border-zinc-300">
                <div>
                  <p className="font-mono text-[11px] font-bold tracking-wider uppercase text-[#09090B]">
                    {existingRegistration && !isEditingPass
                      ? 'CONFIRMED CREDENTIAL'
                      : 'LIVE PASS PREVIEW'}
                  </p>
                  <p className="mt-0.5 font-display text-lg font-extrabold text-[#09090B]">
                    LGU CS OPEN DAY 2026
                  </p>
                </div>
                <PassMatrixPattern seed={previewPass.passCode} />
              </div>

              <div className="p-6 space-y-5">
                <div>
                  <p className="font-mono text-[11px] text-zinc-500 uppercase">Attendee</p>
                  <p className="mt-0.5 font-display text-2xl font-bold text-[#09090B] truncate">
                    {previewPass.fullname}
                  </p>
                  <p className="mt-0.5 text-xs font-medium text-zinc-600 capitalize">
                    {previewPass.attending} · {previewPass.institution}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-4 border-t border-dashed border-zinc-300 text-xs">
                  <div>
                    <p className="font-mono text-[11px] text-zinc-500">ROLL NUMBER</p>
                    <p className="mt-1 font-mono text-base font-bold text-[#09090B] tabular-nums">
                      {previewPass.rollno}
                    </p>
                  </div>
                  <div>
                    <p className="font-mono text-[11px] text-zinc-500">PASS REFERENCE</p>
                    <p className="mt-1 font-mono text-xs font-bold text-[#09090B] tabular-nums truncate">
                      {previewPass.passCode}
                    </p>
                  </div>
                  <div>
                    <p className="font-mono text-[11px] text-zinc-500">PROGRAMME</p>
                    <p className="mt-1 font-semibold text-zinc-800">
                      {programmeLabel(previewPass.programme)}
                    </p>
                  </div>
                  <div>
                    <p className="font-mono text-[11px] text-zinc-500">ARRIVAL & GUESTS</p>
                    <p className="mt-1 font-mono font-semibold text-zinc-800 tabular-nums">
                      {previewPass.arrival} · +{previewPass.guests} guest
                      {previewPass.guests === 1 ? '' : 's'}
                    </p>
                  </div>
                </div>

                <div className="pt-4 border-t border-dashed border-zinc-300 flex items-center justify-between text-xs">
                  <div>
                    <p className="font-mono text-[11px] text-zinc-500">BLOCKS</p>
                    <p className="mt-0.5 font-semibold text-[#09090B] capitalize">
                      {previewPass.sessions.join(' & ')}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-mono text-[11px] text-zinc-500">CAMPUS DATE</p>
                    <p className="mt-0.5 font-mono font-semibold text-[#09090B] tabular-nums">
                      {EVENT_INFO.isoDate}
                    </p>
                  </div>
                </div>
              </div>

              <div className="px-6 py-3.5 bg-zinc-100 border-t border-zinc-200 font-mono text-[11px] text-zinc-600 flex items-center justify-between">
                <span>CS BLOCK · DHA PHASE VI, LAHORE</span>
                <span className="font-bold text-[#09090B]">
                  {existingRegistration && !isEditingPass ? 'ISSUED' : 'PREVIEW'}
                </span>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
