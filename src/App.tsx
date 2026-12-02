import { useEffect, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import { AboutSection } from './components/AboutSection';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { ActiveView, Navbar } from './components/Navbar';
import { ProgrammeSection } from './components/ProgrammeSection';
import { RegistrationPortal } from './components/RegistrationPortal';
import { SpeakersSection } from './components/SpeakersSection';
import { VenueSection } from './components/VenueSection';
import { SCHEDULE_ITEMS } from './data/eventData';
import {
  consumePendingDraft,
  fetchMyItinerary,
  fetchMyRegistration,
  getCurrentSession,
  saveMyRegistration,
  subscribeToAuthChanges,
  syncItineraryBulk,
  toggleItinerarySessionInDb,
  VisitorRegistration,
} from './services/openDayService';

export default function App() {
  const [activeView, setActiveView] = useState<ActiveView>(() =>
    window.location.hash === '#register' ? 'register' : 'showcase'
  );
  const [highlightedSessionId, setHighlightedSessionId] = useState<string | null>(null);
  const [savedSessionIds, setSavedSessionIds] = useState<string[]>([]);

  const [authUser, setAuthUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(true);
  const [myRegistration, setMyRegistration] = useState<VisitorRegistration | null>(null);

  useEffect(() => {
    const syncFromHash = () => {
      if (window.location.hash === '#register') {
        setActiveView('register');
      } else {
        setActiveView('showcase');
      }
    };
    window.addEventListener('hashchange', syncFromHash);
    return () => window.removeEventListener('hashchange', syncFromHash);
  }, []);

  // Hydrate visitor account, pass, and itinerary whenever Auth session changes
  useEffect(() => {
    let active = true;

    const hydrateForUser = async (user: User | null) => {
      if (!active) return;
      setAuthUser(user);

      if (!user) {
        setMyRegistration(null);
        setAuthLoading(false);
        return;
      }

      try {
        const draft = consumePendingDraft();
        if (draft) {
          const passCode = `LGU-CS-${draft.rollno.toUpperCase()}-${Math.floor(
            1000 + Math.random() * 9000
          )}`;
          await saveMyRegistration(user.id, {
            ...draft,
            passCode,
          });
        }

        const [{ registration }, dbItinerary] = await Promise.all([
          fetchMyRegistration(user.id),
          fetchMyItinerary(user.id),
        ]);

        if (!active) return;
        setMyRegistration(registration);

        setSavedSessionIds((prev) => {
          const merged = Array.from(new Set([...prev, ...dbItinerary]));
          if (prev.length > 0) {
            void syncItineraryBulk(user.id, merged);
          }
          return merged;
        });
      } finally {
        if (active) setAuthLoading(false);
      }
    };

    void getCurrentSession().then((session) => {
      void hydrateForUser(session?.user ?? null);
    });

    const unsubscribe = subscribeToAuthChanges((_session, user) => {
      void hydrateForUser(user);
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  const openRegisterPortal = () => {
    setActiveView('register');
    window.history.replaceState(null, '', '#register');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToSection = (sectionId: string) => {
    if (activeView !== 'showcase') {
      setActiveView('showcase');
      window.history.replaceState(null, '', `#${sectionId}`);
      requestAnimationFrame(() => {
        setTimeout(() => {
          if (sectionId === 'top') {
            window.scrollTo({ top: 0, behavior: 'smooth' });
          } else {
            document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
          }
        }, 40);
      });
      return;
    }

    window.history.replaceState(null, '', `#${sectionId}`);
    if (sectionId === 'top') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleSelectSession = (sessionId: string) => {
    setHighlightedSessionId(sessionId);
    const rowEl = document.getElementById(`row-${sessionId}`);
    if (rowEl) {
      rowEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } else {
      document.getElementById('schedule')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleToggleSaveSession = (sessionId: string) => {
    setSavedSessionIds((prev) => {
      const exists = prev.includes(sessionId);
      const next = exists
        ? prev.filter((id) => id !== sessionId)
        : [...prev, sessionId];

      if (authUser) {
        void toggleItinerarySessionInDb(authUser.id, sessionId, !exists);
      }
      return next;
    });
  };

  const derivedBlocks: Array<'morning' | 'afternoon'> = [];
  if (
    savedSessionIds.some((id) =>
      SCHEDULE_ITEMS.find((item) => item.id === id && item.block === 'Morning')
    )
  ) {
    derivedBlocks.push('morning');
  }
  if (
    savedSessionIds.some((id) =>
      SCHEDULE_ITEMS.find((item) => item.id === id && item.block === 'Afternoon')
    )
  ) {
    derivedBlocks.push('afternoon');
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#09090B] text-zinc-100">
      <Navbar
        activeView={activeView}
        isSignedIn={Boolean(authUser)}
        onNavigateSection={navigateToSection}
        onOpenRegister={openRegisterPortal}
      />

      {activeView === 'register' ? (
        <RegistrationPortal
          authUser={authUser}
          authLoading={authLoading}
          existingRegistration={myRegistration}
          savedSessionIds={savedSessionIds}
          initialSessions={derivedBlocks}
          onRegistrationSaved={(reg) => setMyRegistration(reg)}
          onToggleSaveSession={handleToggleSaveSession}
          onBackToEvent={() => navigateToSection('top')}
          onExploreProgramme={() => navigateToSection('schedule')}
        />
      ) : (
        <main className="flex-1">
          <HeroSection
            onOpenRegister={openRegisterPortal}
            onExploreProgramme={() => navigateToSection('schedule')}
          />
          <AboutSection onSelectSession={handleSelectSession} />
          <SpeakersSection
            savedSessionIds={savedSessionIds}
            onToggleSaveSession={handleToggleSaveSession}
            onSelectSession={handleSelectSession}
          />
          <ProgrammeSection
            highlightedSessionId={highlightedSessionId}
            savedSessionIds={savedSessionIds}
            onToggleSaveSession={handleToggleSaveSession}
            onProceedToRegister={openRegisterPortal}
          />
          <VenueSection
            onOpenRegister={openRegisterPortal}
            onSelectSession={handleSelectSession}
          />
        </main>
      )}

      <Footer
        onNavigateSection={navigateToSection}
        onOpenRegister={openRegisterPortal}
      />
    </div>
  );
}
