import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Cloud, CloudOff, Lock, LogOut, RefreshCw, ShieldCheck, User } from 'lucide-react';
import { AVATARS, OPTIONAL_SUBJECTS, SUBJECTS } from '../data/subjects';
import { subjectQuestionCount } from '../data/questions';
import { isSupabaseConfigured } from '../lib/supabase';
import { useApp } from '../store/AppStore';
import type { AvatarId, SubjectId, SubjectSelection } from '../types';
import { Avatar, Modal, ModalHead } from './ui';
import { btn, field, fieldHint, fieldLabel, formError, input, labelRow, modalBody, modalFoot } from '../lib/ui';

const avatarOptionBase =
  'relative flex flex-col items-center gap-1.5 rounded-[18px] border-2 px-1.5 pt-2.5 pb-2 font-display text-[0.86rem] font-semibold text-ink transition-[transform,border-color,box-shadow,background-color] duration-150';
const avatarIdle = `${avatarOptionBase} border-border-soft bg-surface-soft hover:-translate-y-0.5 hover:border-ink`;
const avatarActive = `${avatarOptionBase} border-ink bg-primary-soft shadow-hard-sm`;

const pickBase =
  'relative flex w-full min-w-0 items-center gap-2.5 rounded-[18px] border-2 px-2.5 py-2.5 text-left text-ink transition-[transform,border-color,box-shadow,background-color] duration-150';
const pickIdle = `${pickBase} border-border-soft bg-surface-soft hover:-translate-y-0.5 hover:border-ink`;
const pickActive = `${pickBase} border-ink bg-primary-soft shadow-hard-sm`;
const pickLocked = `${pickBase} cursor-default border-ink bg-lime-soft`;

export function ProfileModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { state, updateProfile, logOut } = useApp();
  const profile = state.profile;

  const [avatar, setAvatar] = useState<AvatarId>('koko');
  const [picked, setPicked] = useState<SubjectId[]>([]);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open || !profile) return;
    setAvatar(profile.avatar);
    setPicked(profile.subjects.filter((subject) => subject !== 'english'));
    setError('');
    setSaving(false);
  }, [open, profile]);

  if (!profile) return null;

  const toggleSubject = (subject: SubjectId) => {
    setError('');
    setPicked((previous) => {
      if (previous.includes(subject)) return previous.filter((item) => item !== subject);
      if (previous.length >= 3) {
        setError('You have 3 subjects already. Remove one first, then add another.');
        return previous;
      }
      return [...previous, subject];
    });
  };

  const save = async () => {
    if (picked.length !== 3) {
      setError('Pick exactly 3 subjects. English is always included.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await updateProfile({
        avatar,
        subjects: ['english', ...picked] as SubjectSelection,
      });
      onClose();
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Could not save your profile. Try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    setSaving(true);
    try {
      await logOut();
      onClose();
    } finally {
      setSaving(false);
    }
  };

  const syncLabel = !isSupabaseConfigured
    ? 'Database not set up'
    : state.sync.state === 'synced'
      ? 'Synced to cloud'
      : state.sync.state === 'syncing'
        ? 'Saving…'
        : 'Save failed — try again';

  return (
    <Modal open={open} onClose={onClose} size="lg" label="Edit your profile">
      <ModalHead
        title="Your prep profile"
        subtitle="Change your avatar or subject combination."
        onClose={onClose}
      />
      <div className={`${modalBody} max-h-[68vh] overflow-y-auto`}>
        <div className={field}>
          <span className={fieldLabel}>Username</span>
          <div className="relative flex items-center">
            <span className="pointer-events-none absolute left-3.5 font-display text-[1.05rem] font-semibold text-ink-faint">@</span>
            <input
              id="profile-username"
              className={`${input} pl-[34px]`}
              value={profile.username}
              readOnly
              spellCheck={false}
            />
          </div>
          <span className={fieldHint}>Your username is your login. It cannot be changed.</span>
        </div>

        <div className={field}>
          <span className={fieldLabel}>Account role</span>
          <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border-2 border-line bg-surface-soft p-3">
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl border-2 border-ink bg-paper text-ink">
                {profile.role === 'admin' ? <ShieldCheck size={18} /> : <User size={18} />}
              </span>
              <div className="min-w-0">
                <strong className="block font-display text-base font-semibold text-ink">
                  {profile.role === 'admin' ? 'Admin' : 'Learner'}
                </strong>
                <span className="text-xs font-semibold text-ink-soft">
                  {profile.role === 'admin'
                    ? 'You can view every account and activity in the admin panel.'
                    : 'You can learn, practice and track your progress.'}
                </span>
              </div>
            </div>
            {profile.role === 'admin' ? (
              <Link to="/admin" onClick={onClose} className={btn('primary', 'sm')}>
                Open admin panel
              </Link>
            ) : null}
          </div>
        </div>

        <div className={field}>
          <span className={fieldLabel}>Pick your avatar</span>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4" role="group" aria-label="Choose avatar">
            {AVATARS.map((item) => {
              const selected = avatar === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={selected ? avatarActive : avatarIdle}
                  onClick={() => setAvatar(item.id)}
                  aria-pressed={selected}
                >
                  <Avatar id={item.id} size={56} />
                  <span>{item.name}</span>
                  {selected ? (
                    <span className="absolute top-1 right-1 inline-flex size-6 items-center justify-center rounded-full border-2 border-ink bg-primary text-on-primary">
                      <Check size={13} strokeWidth={3} />
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>

        <div className={field}>
          <div className={labelRow}>
            <span className={fieldLabel}>Your 4 JAMB subjects</span>
            <span className="rounded-full border-2 border-ink bg-lime-soft px-2.5 py-1 text-xs font-black text-ink">
              {picked.length + 1} of 4
            </span>
          </div>
          <div className="grid gap-2.5 md:grid-cols-2">
            <div className={pickLocked}>
              <Avatar id={SUBJECTS.english.mascot} size={52} />
              <div className="min-w-0 flex-1">
                <h4 className="flex items-center gap-1.5 font-display text-[1.02rem] font-semibold leading-tight text-ink">
                  English <Lock size={13} />
                </h4>
                <p className="mt-1 text-[0.78rem] font-semibold leading-snug text-ink-soft">
                  Compulsory for every JAMB candidate. · {subjectQuestionCount('english')} questions
                </p>
              </div>
              <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-full border-2 border-ink bg-lime text-on-accent">
                <Check size={15} strokeWidth={3} />
              </span>
            </div>
            {OPTIONAL_SUBJECTS.map((id) => {
              const meta = SUBJECTS[id];
              const selected = picked.includes(id);
              return (
                <button
                  key={id}
                  type="button"
                  className={selected ? pickActive : pickIdle}
                  onClick={() => toggleSubject(id)}
                  aria-pressed={selected}
                >
                  <Avatar id={meta.mascot} size={52} />
                  <div className="min-w-0 flex-1">
                    <h4 className="font-display text-[1.02rem] font-semibold leading-tight text-ink">{meta.shortName}</h4>
                    <p className="mt-1 text-[0.78rem] font-semibold leading-snug text-ink-soft">
                      {meta.mascotName}: {meta.tagline} · {subjectQuestionCount(id)} questions
                    </p>
                  </div>
                  {selected ? (
                    <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-full border-2 border-ink bg-lime text-on-accent">
                      <Check size={15} strokeWidth={3} />
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>

        {error ? <p className={formError} role="alert">{error}</p> : null}

        <div className="flex items-start gap-2.5 rounded-2xl border-2 border-dashed border-border-soft bg-surface-soft p-3 text-sm leading-snug text-ink-soft">
          <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl border-2 border-ink bg-paper text-link">
            {isSupabaseConfigured ? <Cloud size={18} /> : <CloudOff size={18} />}
          </span>
          <div className="min-w-0">
            <strong className="font-extrabold text-ink">{syncLabel}</strong>
            <p className="mt-0.5 font-semibold">
              Logged in as <code className="rounded-md border border-line bg-paper px-1.5 py-0.5 text-xs font-extrabold text-ink">@{profile.username}</code>. Your progress is saved to your account. Log in on any device
              with your username and PIN.
            </p>
            {state.sync.state === 'syncing' ? <RefreshCw size={14} className="mt-1 animate-[spin_1s_linear_infinite]" aria-hidden="true" /> : null}
            <button
              type="button"
              className={`${btn('paper', 'sm')} mt-2.5`}
              onClick={() => void handleLogout()}
              disabled={saving}
            >
              <LogOut size={15} /> Log out
            </button>
          </div>
        </div>
      </div>
      <div className={modalFoot}>
        <button type="button" className={btn('paper')} onClick={onClose} disabled={saving}>
          Cancel
        </button>
        <button type="button" className={btn('primary')} onClick={() => void save()} disabled={saving}>
          {saving ? 'Saving…' : 'Save profile'}
        </button>
      </div>
    </Modal>
  );
}
