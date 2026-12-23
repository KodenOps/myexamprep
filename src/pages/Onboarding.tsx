import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Dices,
  Flame,
  Library,
  Lock,
  Sparkles,
  Timer,
  Trophy,
  Zap,
} from 'lucide-react';
import { AVATARS, OPTIONAL_SUBJECTS, SUBJECTS, SUBJECT_IDS } from '../data/subjects';
import { QUESTION_BANK, subjectQuestionCount } from '../data/questions';
import { useApp } from '../store/AppStore';
import type { AvatarId, SubjectId, SubjectSelection } from '../types';
import { Avatar } from '../components/ui';

const NAME_RE = /^[A-Za-z0-9_]{3,18}$/;
const NAME_START = ['star', 'bright', 'clever', 'swift', 'lucky', 'calm', 'bold', 'sunny', 'sharp', 'kind'];
const NAME_END = ['scholar', 'ace', 'mind', 'star', 'fox', 'owl', 'boss', 'pro', 'spark', 'whiz'];

function randomUsername(): string {
  const start = NAME_START[Math.floor(Math.random() * NAME_START.length)];
  const end = NAME_END[Math.floor(Math.random() * NAME_END.length)];
  return `${start}_${end}${Math.floor(Math.random() * 90 + 10)}`.slice(0, 18);
}

export function Onboarding() {
  const { createProfile } = useApp();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [username, setUsername] = useState('');
  const [avatar, setAvatar] = useState<AvatarId>('koko');
  const [picked, setPicked] = useState<SubjectId[]>([]);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [step]);

  const goToAvatar = (event?: FormEvent) => {
    event?.preventDefault();
    const clean = username.trim();
    if (!NAME_RE.test(clean)) {
      setError('Use 3 to 18 letters, numbers or underscores. No spaces.');
      return;
    }
    setUsername(clean);
    setError('');
    setStep(2);
  };

  const toggleSubject = (subject: SubjectId) => {
    setError('');
    setPicked((previous) => {
      if (previous.includes(subject)) return previous.filter((item) => item !== subject);
      if (previous.length >= 3) {
        setError('You have 3 subjects already. Tap one to remove it, then add another.');
        return previous;
      }
      return [...previous, subject];
    });
  };

  const finish = async () => {
    if (picked.length !== 3) {
      setError('Pick exactly 3 subjects besides English.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await createProfile({
        username,
        avatar,
        subjects: ['english', ...picked] as SubjectSelection,
      });
      navigate('/');
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Could not save your profile. Try again.');
    } finally {
      setSaving(false);
    }
  };

  const brand = (
    <div className="brand onboarding-brand">
      <img src="/favicon.svg" alt="" className="brand-logo" width={42} height={42} />
      <span className="brand-text">
        <span className="brand-name">MyExamPrep</span>
        <span className="brand-tag">JAMB prep, but fun.</span>
      </span>
    </div>
  );

  if (step === 0) {
    return (
      <div className="onboarding onboarding-welcome">
        <div className="onboarding-top">
          {brand}
          <span className="onboarding-note">
            <Sparkles size={15} /> No sign-up needed
          </span>
        </div>

        <div className="onboarding-wrap onboarding-hero">
          <div className="hero-copy">
            <span className="hero-kicker">
              <Sparkles size={15} /> JAMB prep, reimagined
            </span>
            <h1 className="hero-title">
              Study for JAMB without the <span className="marker marker-lime">boring</span> parts.
            </h1>
            <p className="hero-lead">
              Log what you learn. Take a quick topic check. Sit full 240-question mocks. Keep your streak alive with
              Koko, Numi and the crew.
            </p>
            <div className="hero-pills">
              <span className="hero-pill">
                <Flame size={17} color="#e7641f" /> Daily streaks
              </span>
              <span className="hero-pill">
                <Timer size={17} color="#6c4cf1" /> 240-question mocks
              </span>
              <span className="hero-pill">
                <Library size={17} color="#b02c7c" /> Free study guides
              </span>
            </div>
            <div className="hero-cta-row">
              <button type="button" className="btn btn-primary btn-lg" onClick={() => setStep(1)}>
                Let&apos;s go <ArrowRight size={21} />
              </button>
              <span className="hero-cta-note">
                No password. No sign-up.
                <br />
                Your progress is saved to your profile.
              </span>
            </div>
          </div>

          <div className="hero-art">
            <span className="blob blob-one" aria-hidden="true" />
            <span className="blob blob-two" aria-hidden="true" />
            <div className="hero-art-card">
              <img
                src="/mascots/hero-squad.webp"
                alt="Koko the parrot, Numi the robot and Newton the fox jumping together"
              />
            </div>
            <span className="float-badge fb-one">
              <Flame size={16} fill="#ff8a4c" /> Streak: 12 days
            </span>
            <span className="float-badge fb-two">
              <Zap size={16} fill="#ffd34e" /> Daily Spark · 10 Qs
            </span>
            <span className="float-badge fb-three">
              <Trophy size={16} color="#b4441b" /> 240-question mocks
            </span>
          </div>
        </div>

        <div className="onboarding-stats">
          <span><strong>{QUESTION_BANK.length}</strong> practice questions</span>
          <span className="stat-sep" aria-hidden="true">•</span>
          <span><strong>8</strong> JAMB subjects</span>
          <span className="stat-sep" aria-hidden="true">•</span>
          <span><strong>8</strong> downloadable guides</span>
          <span className="stat-sep" aria-hidden="true">•</span>
          <span><strong>1</strong> very good parrot</span>
        </div>
      </div>
    );
  }

  return (
    <div className="onboarding onboarding-flow">
      <div className="onboarding-top">
        {brand}
        <span className="onboarding-note">Step {step} of 2</span>
      </div>

      <div className="onboarding-card">
        <div className="steps-top">
          <div className="step-dots" aria-hidden="true">
            <span className={`step-dot ${step >= 1 ? 'active' : ''}`} />
            <span className={`step-dot ${step >= 2 ? 'active' : ''}`} />
          </div>
          <span className="step-caption">{step === 1 ? 'Make it yours' : 'Build your exam combo'}</span>
        </div>

        {step === 1 ? (
          <form onSubmit={goToAvatar} className="step-body">
            <div className="step-heading">
              <h1>What should we call you?</h1>
              <p>Pick a username and a study buddy. No email. No password. Just vibes.</p>
            </div>

            <div className="name-layout">
              <div className="name-col">
                <div className="field">
                  <div className="label-row">
                    <label htmlFor="onboarding-username" className="field-label">
                      Your username
                    </label>
                    <button
                      type="button"
                      className="text-link as-button"
                      onClick={() => {
                        setUsername(randomUsername());
                        setError('');
                      }}
                    >
                      <Dices size={15} /> Surprise me
                    </button>
                  </div>
                  <div className="input-wrap">
                    <span className="input-prefix">@</span>
                    <input
                      id="onboarding-username"
                      className="input input-with-prefix"
                      placeholder="e.g. star_scholar"
                      value={username}
                      onChange={(event) => {
                        setUsername(event.target.value.replace(/\s/g, ''));
                        setError('');
                      }}
                      maxLength={18}
                      autoComplete="off"
                      autoCapitalize="none"
                      spellCheck={false}
                      autoFocus
                    />
                  </div>
                  <div className="label-row">
                    <span className="field-hint">3–18 letters, numbers or underscores.</span>
                    <span className="field-hint">{username.length}/18</span>
                  </div>
                </div>

                <div className="buddy-tip">
                  <Avatar id={avatar} size={58} />
                  <div>
                    <strong>{AVATARS.find((item) => item.id === avatar)?.name} will be your avatar</strong>
                    <p>{AVATARS.find((item) => item.id === avatar)?.personality}</p>
                  </div>
                </div>
              </div>

              <div className="field">
                <span className="field-label">Choose your study buddy</span>
                <div className="avatar-grid" role="group" aria-label="Choose avatar">
                  {AVATARS.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      className={`avatar-option ${avatar === item.id ? 'selected' : ''}`}
                      onClick={() => setAvatar(item.id)}
                      aria-pressed={avatar === item.id}
                    >
                      <Avatar id={item.id} size={62} />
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
            </div>

            {error ? <p className="form-error" role="alert">{error}</p> : null}

            <div className="onboarding-actions">
              <button type="button" className="btn btn-paper" onClick={() => { setStep(0); setError(''); }}>
                <ArrowLeft size={18} /> Back
              </button>
              <button type="submit" className="btn btn-primary">
                Choose subjects <ArrowRight size={18} />
              </button>
            </div>
          </form>
        ) : (
          <div className="step-body">
            <div className="step-heading">
              <h1>Pick your 3 subjects</h1>
              <p>English is compulsory for every JAMB candidate, so it is already on your list. Choose 3 more.</p>
            </div>

            <div className="subject-pick-grid onboarding-subjects">
              <div className="subject-pick locked">
                <Avatar id={SUBJECTS.english.mascot} size={56} />
                <div className="subject-pick-text">
                  <h4>
                    Use of English <Lock size={13} />
                  </h4>
                  <p>Compulsory. Koko has your back. · {subjectQuestionCount('english')} questions</p>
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
                    <Avatar id={meta.mascot} size={56} />
                    <div className="subject-pick-text">
                      <h4>{meta.name}</h4>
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

            <div className="pick-summary">
              <div className="pick-pips" aria-hidden="true">
                <span className="pick-pip filled" />
                {[0, 1, 2].map((index) => (
                  <span key={index} className={`pick-pip ${picked.length > index ? 'filled' : ''}`} />
                ))}
              </div>
              <span>
                {picked.length === 3
                  ? 'Your 4 subjects are set. You can change them later.'
                  : `${3 - picked.length} more subject${3 - picked.length === 1 ? '' : 's'} to pick.`}
              </span>
            </div>

            {error ? <p className="form-error" role="alert">{error}</p> : null}

            <div className="onboarding-actions">
              <button type="button" className="btn btn-paper" onClick={() => { setStep(1); setError(''); }}>
                <ArrowLeft size={18} /> Back
              </button>
              <button type="button" className="btn btn-primary btn-lg" onClick={() => void finish()} disabled={picked.length !== 3 || saving}>
                {saving ? 'Saving…' : <>Enter my prep pad <Sparkles size={19} /></>}
              </button>
            </div>
          </div>
        )}
      </div>

      <p className="onboarding-foot">
        {SUBJECT_IDS.length} subjects · {picked.length + 1} selected · no account required
      </p>
    </div>
  );
}
