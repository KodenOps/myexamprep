import { useEffect, useState } from 'react';
import { Check, Cloud, CloudOff, Lock, LogOut, RefreshCw } from 'lucide-react';
import { AVATARS, OPTIONAL_SUBJECTS, SUBJECTS } from '../data/subjects';
import { subjectQuestionCount } from '../data/questions';
import { isSupabaseConfigured } from '../lib/supabase';
import { useApp } from '../store/AppStore';
import type { AvatarId, SubjectId, SubjectSelection } from '../types';
import { Avatar, Modal, ModalHead } from './ui';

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
      <div className="modal-body profile-body">
        <div className="field">
          <span className="field-label">Username</span>
          <div className="input-wrap">
            <span className="input-prefix">@</span>
            <input
              id="profile-username"
              className="input input-with-prefix"
              value={profile.username}
              readOnly
              spellCheck={false}
            />
          </div>
          <span className="field-hint">Your username is your login. It cannot be changed.</span>
        </div>

        <div className="field">
          <span className="field-label">Pick your avatar</span>
          <div className="avatar-grid avatar-grid-compact" role="group" aria-label="Choose avatar">
            {AVATARS.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`avatar-option ${avatar === item.id ? 'selected' : ''}`}
                onClick={() => setAvatar(item.id)}
                aria-pressed={avatar === item.id}
              >
                <Avatar id={item.id} size={56} />
                <span>{item.name}</span>
                {avatar === item.id ? (
                  <span className="selected-check">
                    <Check size={13} strokeWidth={3} />
                  </span>
                ) : null}
              </button>
            ))}
          </div>
        </div>

        <div className="field">
          <div className="label-row">
            <span className="field-label">Your 4 JAMB subjects</span>
            <span className="pick-count">{picked.length + 1} of 4</span>
          </div>
          <div className="subject-pick-grid">
            <div className="subject-pick locked">
              <Avatar id={SUBJECTS.english.mascot} size={52} />
              <div className="subject-pick-text">
                <h4>
                  English <Lock size={13} />
                </h4>
                <p>Compulsory for every JAMB candidate. · {subjectQuestionCount('english')} questions</p>
              </div>
              <span className="pick-check">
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
                  className={`subject-pick ${selected ? 'selected' : ''}`}
                  style={selected ? { background: meta.soft } : undefined}
                  onClick={() => toggleSubject(id)}
                  aria-pressed={selected}
                >
                  <Avatar id={meta.mascot} size={52} />
                  <div className="subject-pick-text">
                    <h4>{meta.shortName}</h4>
                    <p>{meta.mascotName}: {meta.tagline} · {subjectQuestionCount(id)} questions</p>
                  </div>
                  {selected ? (
                    <span className="pick-check">
                      <Check size={15} strokeWidth={3} />
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>

        {error ? <p className="form-error" role="alert">{error}</p> : null}

        <div className="profile-device">
          <span className="profile-device-icon">
            {isSupabaseConfigured ? <Cloud size={18} /> : <CloudOff size={18} />}
          </span>
          <div>
            <strong>{syncLabel}</strong>
            <p>
              Logged in as <code>@{profile.username}</code>. Your progress is saved to your account. Log in on any device
              with your username and PIN.
            </p>
            {state.sync.state === 'syncing' ? <RefreshCw size={14} className="spin" aria-hidden="true" /> : null}
            <button
              type="button"
              className="btn btn-paper btn-sm profile-logout-btn"
              onClick={() => void handleLogout()}
              disabled={saving}
            >
              <LogOut size={15} /> Log out
            </button>
          </div>
        </div>
      </div>
      <div className="modal-foot">
        <button type="button" className="btn btn-paper" onClick={onClose} disabled={saving}>
          Cancel
        </button>
        <button type="button" className="btn btn-primary" onClick={() => void save()} disabled={saving}>
          {saving ? 'Saving…' : 'Save profile'}
        </button>
      </div>
    </Modal>
  );
}
