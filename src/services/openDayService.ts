import type { Session, User } from '@supabase/supabase-js';
import { supabase } from '../utils/supabase/client';

export interface VisitorRegistration {
  id?: string;
  userId?: string;
  passCode: string;
  fullname: string;
  rollno: string;
  email: string;
  mobile: string;
  institution: string;
  programme: string;
  attending: 'student' | 'teacher' | 'guest';
  sessions: Array<'morning' | 'afternoon'>;
  visitdate: string;
  arrival: string;
  guests: number;
  access: string;
  createdAt: string;
  updatedAt?: string;
}

export interface FeedbackEntry {
  id?: string;
  ticketId: string;
  name: string;
  email: string;
  message: string;
  createdAt?: string;
}

const DRAFT_REG_KEY = 'lgu_cs_openday_2026_pending_registration';

function mapRegistrationRow(row: Record<string, unknown>): VisitorRegistration {
  return {
    id: String(row.id ?? ''),
    userId: String(row.user_id ?? ''),
    passCode: String(row.pass_code ?? ''),
    fullname: String(row.fullname ?? ''),
    rollno: String(row.rollno ?? ''),
    email: String(row.email ?? ''),
    mobile: String(row.mobile ?? ''),
    institution: String(row.institution ?? ''),
    programme: String(row.programme ?? 'bscs'),
    attending: (row.attending as 'student' | 'teacher' | 'guest') || 'student',
    sessions: Array.isArray(row.sessions)
      ? (row.sessions as Array<'morning' | 'afternoon'>)
      : ['morning'],
    visitdate: String(row.visitdate ?? '2026-12-15'),
    arrival: String(row.arrival ?? '09:30'),
    guests: Number(row.guests ?? 0),
    access: String(row.access_notes ?? ''),
    createdAt: row.created_at
      ? new Date(String(row.created_at)).toLocaleDateString('en-GB', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        })
      : '15 Dec 2026',
    updatedAt: row.updated_at ? String(row.updated_at) : undefined,
  };
}

export function savePendingDraft(draft: Omit<VisitorRegistration, 'passCode' | 'createdAt'>) {
  try {
    sessionStorage.setItem(DRAFT_REG_KEY, JSON.stringify(draft));
  } catch {
    // ignore storage failure
  }
}

export function consumePendingDraft():
  | Omit<VisitorRegistration, 'passCode' | 'createdAt'>
  | null {
  try {
    const raw = sessionStorage.getItem(DRAFT_REG_KEY);
    if (!raw) return null;
    sessionStorage.removeItem(DRAFT_REG_KEY);
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export async function getCurrentSession(): Promise<Session | null> {
  if (!supabase) return null;
  const { data } = await supabase.auth.getSession();
  return data.session ?? null;
}

export function subscribeToAuthChanges(
  callback: (session: Session | null, user: User | null) => void
) {
  if (!supabase) return () => {};
  const {
    data: { subscription },
  } = supabase.auth.onAuthStateChange((_event, session) => {
    callback(session, session?.user ?? null);
  });
  return () => subscription.unsubscribe();
}

export async function signUpVisitorAccount(params: {
  email: string;
  password: string;
  fullname: string;
  rollno: string;
}): Promise<{
  user: User | null;
  session: Session | null;
  needsEmailConfirmation: boolean;
  error?: string;
}> {
  if (!supabase) {
    return {
      user: null,
      session: null,
      needsEmailConfirmation: false,
      error: 'Supabase environment variables are missing in this deployment. Add VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in Vercel Settings -> Environment Variables and redeploy.',
    };
  }

  const { data, error } = await supabase.auth.signUp({
    email: params.email.trim().toLowerCase(),
    password: params.password,
    options: {
      emailRedirectTo: window.location.origin,
      data: {
        fullname: params.fullname.trim(),
        rollno: params.rollno.trim(),
      },
    },
  });

  if (error) {
    return {
      user: null,
      session: null,
      needsEmailConfirmation: false,
      error: error.message,
    };
  }

  return {
    user: data.user ?? null,
    session: data.session ?? null,
    needsEmailConfirmation: Boolean(data.user && !data.session),
  };
}

export async function signInVisitorAccount(params: {
  email: string;
  password: string;
}): Promise<{
  user: User | null;
  session: Session | null;
  error?: string;
}> {
  if (!supabase) {
    return {
      user: null,
      session: null,
      error: 'Supabase environment variables are missing in this deployment. Add VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in Vercel Settings -> Environment Variables and redeploy.',
    };
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email: params.email.trim().toLowerCase(),
    password: params.password,
  });

  if (error) {
    return {
      user: null,
      session: null,
      error: error.message,
    };
  }

  return {
    user: data.user ?? null,
    session: data.session ?? null,
  };
}

export async function resendVerificationEmail(
  email: string
): Promise<{ ok: boolean; error?: string }> {
  if (!supabase) return { ok: false, error: 'Supabase environment variables are missing in this deployment. Add VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in Vercel Settings -> Environment Variables and redeploy.' };
  const { error } = await supabase.auth.resend({
    type: 'signup',
    email: email.trim().toLowerCase(),
    options: { emailRedirectTo: window.location.origin },
  });
  if (error) return { ok: false, error: error.message };
  return { ok: true };
}

export async function sendPasswordReset(
  email: string
): Promise<{ ok: boolean; error?: string }> {
  if (!supabase) return { ok: false, error: 'Supabase environment variables are missing in this deployment. Add VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in Vercel Settings -> Environment Variables and redeploy.' };
  const { error } = await supabase.auth.resetPasswordForEmail(
    email.trim().toLowerCase(),
    { redirectTo: `${window.location.origin}/#register` }
  );
  if (error) return { ok: false, error: error.message };
  return { ok: true };
}

export async function signOutVisitor(): Promise<void> {
  if (!supabase) return;
  await supabase.auth.signOut();
}

export async function fetchMyRegistration(
  userId: string
): Promise<{ registration: VisitorRegistration | null; error?: string }> {
  if (!supabase) return { registration: null };

  const { data, error } = await supabase
    .from('registrations')
    .select('*')
    .eq('user_id', userId)
    .maybeSingle();

  if (error) {
    return { registration: null, error: error.message };
  }

  if (!data) return { registration: null };
  return { registration: mapRegistrationRow(data as Record<string, unknown>) };
}

export async function saveMyRegistration(
  userId: string,
  entry: Omit<VisitorRegistration, 'id' | 'userId' | 'createdAt' | 'updatedAt'>
): Promise<{ registration: VisitorRegistration | null; error?: string }> {
  if (!supabase) {
    return { registration: null, error: 'Supabase environment variables are missing in this deployment. Add VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in Vercel Settings -> Environment Variables and redeploy.' };
  }

  const payload = {
    user_id: userId,
    pass_code: entry.passCode,
    fullname: entry.fullname.trim(),
    rollno: entry.rollno.trim(),
    email: entry.email.trim().toLowerCase(),
    mobile: entry.mobile.replace(/[\s-]/g, ''),
    institution: entry.institution.trim() || 'Lahore Garrison University',
    programme: entry.programme,
    attending: entry.attending,
    sessions: entry.sessions,
    visitdate: entry.visitdate,
    arrival: entry.arrival,
    guests: entry.guests,
    access_notes: entry.access.trim(),
  };

  const { data, error } = await supabase
    .from('registrations')
    .upsert(payload, { onConflict: 'user_id' })
    .select('*')
    .single();

  if (error) {
    return { registration: null, error: error.message };
  }

  return { registration: mapRegistrationRow(data as Record<string, unknown>) };
}

export async function fetchMyItinerary(userId: string): Promise<string[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('itinerary_items')
    .select('session_id')
    .eq('user_id', userId);

  if (error || !data) return [];
  return data.map((row) => String(row.session_id));
}

export async function syncItineraryBulk(
  userId: string,
  sessionIds: string[]
): Promise<void> {
  if (!supabase || sessionIds.length === 0) return;
  const rows = sessionIds.map((sessionId) => ({
    user_id: userId,
    session_id: sessionId,
  }));
  await supabase
    .from('itinerary_items')
    .upsert(rows, { onConflict: 'user_id,session_id', ignoreDuplicates: true });
}

export async function toggleItinerarySessionInDb(
  userId: string,
  sessionId: string,
  shouldSave: boolean
): Promise<void> {
  if (!supabase) return;
  if (shouldSave) {
    await supabase
      .from('itinerary_items')
      .upsert(
        { user_id: userId, session_id: sessionId },
        { onConflict: 'user_id,session_id', ignoreDuplicates: true }
      );
  } else {
    await supabase
      .from('itinerary_items')
      .delete()
      .eq('user_id', userId)
      .eq('session_id', sessionId);
  }
}

export async function submitVisitorFeedback(params: {
  userId?: string | null;
  ticketId: string;
  name: string;
  email: string;
  message: string;
}): Promise<{ ok: boolean; error?: string }> {
  if (!supabase) {
    return { ok: false, error: 'Supabase environment variables are missing in this deployment. Add VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in Vercel Settings -> Environment Variables and redeploy.' };
  }

  const { error } = await supabase.from('feedback').insert({
    user_id: params.userId ?? null,
    ticket_id: params.ticketId,
    name: params.name.trim(),
    email: params.email.trim().toLowerCase(),
    message: params.message.trim(),
  });

  if (error) {
    return { ok: false, error: error.message };
  }

  return { ok: true };
}

export async function fetchMyFeedbackHistory(
  userId: string
): Promise<FeedbackEntry[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('feedback')
    .select('id, ticket_id, name, email, message, created_at')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error || !data) return [];

  return data.map((row) => ({
    id: String(row.id),
    ticketId: String(row.ticket_id),
    name: String(row.name),
    email: String(row.email),
    message: String(row.message),
    createdAt: new Date(String(row.created_at)).toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }),
  }));
}
