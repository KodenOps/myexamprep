import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Dices,
  Flame,
  Lock,
  Sparkles,
  Trophy,
  Zap,
} from 'lucide-react';
import { AVATARS, OPTIONAL_SUBJECTS, SUBJECTS, SUBJECT_IDS } from '../data/subjects';
import { subjectQuestionCount } from '../data/questions';
import { useApp } from '../store/AppStore';
import type { AvatarId, SubjectId, SubjectSelection } from '../types';
import { Avatar } from '../components/ui';
import {
  btn,
  card,
  field,
  fieldHint,
  fieldLabel,
  formError,
  input,
  labelRow,
  textLink,
} from '../lib/ui';

const NAME_RE = /^[A-Za-z0-9_]{3,18}$/;
const PIN_RE = /^[0-9]{6}$/;
const NAME_START = ['star', 'bright', 'clever', 'swift', 'lucky', 'calm', 'bold', 'sunny', 'sharp', 'kind'];
const NAME_END = ['scholar', 'ace', 'mind', 'star', 'fox', 'owl', 'boss', 'pro', 'spark', 'whiz'];

function randomUsername(): string {
  const start = NAME_START[Math.floor(Math.random() * NAME_START.length)];
  const end = NAME_END[Math.floor(Math.random() * NAME_END.length)];
  return `${start}_${end}${Math.floor(Math.random() * 90 + 10)}`.slice(0, 18);
}

const onboardingScreen =
  'min-h-screen bg-canvas px-4 pt-5 pb-10 bg-[radial-gradient(rgba(26,31,43,0.07)_1.2px,transparent_1.3px)] [background-size:24px_24px]';

const avatarOptionBase =
  'relative flex flex-col items-center gap-1.5 rounded-[18px] border-2 px-1.5 pt-2.5 pb-2 font-display text-[0.86rem] font-semibold text-ink transition-[transform,border-color,box-shadow,background-color] duration-150';
const avatarIdle = `${avatarOptionBase} border-border-soft bg-surface-soft hover:-translate-y-0.5 hover:border-ink`;
const avatarActive = `${avatarOptionBase} border-ink bg-primary-soft shadow-hard-sm`;

const pickBase =
  'relative flex w-full min-w-0 items-center gap-2.5 rounded-[18px] border-2 px-2.5 py-2.5 text-left text-ink transition-[transform,border-color,box-shadow,background-color] duration-150';
const pickIdle = `${pickBase} border-border-soft bg-surface-soft hover:-translate-y-0.5 hover:border-ink`;
const pickActive = `${pickBase} border-ink bg-primary-soft shadow-hard-sm`;
const pickLocked = `${pickBase} cursor-default border-ink bg-lime-soft`;

export function Onboarding() {
  const { signUp, logIn } = useApp();
  const navigate = useNavigate();
  const [mode, setMode] = useState<'welcome' | 'signup' | 'login'>('welcome');
  const [step, setStep] = useState(0);
  const [username, setUsername] = useState('');
  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [avatar, setAvatar] = useState<AvatarId>('koko');
  const [picked, setPicked] = useState<SubjectId[]>([]);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [step, mode]);

  const resetError = () => setError('');

  const goToAvatar = (event?: FormEvent) => {
    event?.preventDefault();
    const clean = username.trim();
    if (!NAME_RE.test(clean)) {
      setError('Use 3 to 18 letters, numbers or underscores. No spaces.');
      return;
    }
    if (!PIN_RE.test(pin)) {
      setError('Choose a 6-digit PIN. Use numbers only.');
      return;
    }
    if (pin !== confirmPin) {
      setError('The two PINs do not match.');
      return;
    }
    setUsername(clean);
    setError('');
    setStep(2);
  };

  const submitLogin = async (event: FormEvent) => {
    event.preventDefault();
    const clean = username.trim();
    if (!NAME_RE.test(clean)) {
      setError('Use 3 to 18 letters, numbers or underscores. No spaces.');
      return;
    }
    if (!PIN_RE.test(pin)) {
      setError('Enter your 6-digit PIN.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await logIn(clean, pin);
      navigate('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not log in. Try again.');
    } finally {
      setSaving(false);
    }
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
      await signUp({
        username,
        pin,
        avatar,
        subjects: ['english', ...picked] as SubjectSelection,
      });
      navigate('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save your profile. Try again.');
    } finally {
      setSaving(false);
    }
  };

  const brand = (
    <div className="flex items-center gap-2.5 px-1.5 py-0.5">
      <img
        src="/favicon.svg"
        alt=""
        className="size-[42px] shrink-0 rounded-[13px] border-2 border-ink shadow-hard-sm"
        width={42}
        height={42}
      />
      <span className="flex flex-col">
        <span className="font-display text-[1.32rem] font-bold leading-[1.05] tracking-[-0.02em] text-ink">MyExamPrep</span>
        <span className="mt-0.5 text-[0.72rem] font-extrabold text-ink-soft">JAMB prep, but fun.</span>
      </span>
    </div>
  );

  if (mode === 'login') {
    return (
      <div className={onboardingScreen}>
        <div className="mx-auto flex w-full max-w-[860px] flex-wrap items-center justify-between gap-2">
          {brand}
          <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-paper px-3 py-1.5 text-xs font-extrabold text-ink">
            Welcome back
          </span>
        </div>

        <div className={`${card} mx-auto mt-5 w-full max-w-[560px] p-5 sm:p-7`}>
          <div>
            <h1 className="font-display text-[clamp(1.8rem,4vw,2.4rem)] font-bold leading-[1.05] text-ink">
              Log in to your prep pad
            </h1>
            <p className="mt-2 text-base font-medium leading-normal text-ink-soft">
              Use your username and 6-digit PIN. Your progress follows you to any device.
            </p>
          </div>

          <form onSubmit={submitLogin} className="mt-5 flex flex-col gap-4">
            <div className="flex flex-col gap-3.5">
              <div className={field}>
                <label htmlFor="login-username" className={fieldLabel}>
                  Your username
                </label>
                <div className="relative flex items-center">
                  <span className="pointer-events-none absolute left-3.5 font-display text-[1.05rem] font-semibold text-ink-faint">
                    @
                  </span>
                  <input
                    id="login-username"
                    className={`${input} pl-[34px]`}
                    placeholder="e.g. star_scholar"
                    value={username}
                    onChange={(event) => {
                      setUsername(event.target.value.replace(/\s/g, ''));
                      resetError();
                    }}
                    maxLength={18}
                    autoComplete="username"
                    autoCapitalize="none"
                    spellCheck={false}
                    autoFocus
                  />
                </div>
              </div>

              <div className={field}>
                <label htmlFor="login-pin" className={fieldLabel}>
                  Your 6-digit PIN
                </label>
                <input
                  id="login-pin"
                  className={`${input} tracking-[0.4em]`}
                  type="password"
                  placeholder="••••••"
                  value={pin}
                  onChange={(event) => {
                    setPin(event.target.value.replace(/\D/g, '').slice(0, 6));
                    resetError();
                  }}
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={6}
                  autoComplete="off"
                />
              </div>
            </div>

            {error ? (
              <p className={formError} role="alert">
                {error}
              </p>
            ) : null}

            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <button
                type="button"
                className={btn('paper')}
                onClick={() => {
                  setMode('welcome');
                  setPin('');
                  resetError();
                }}
                disabled={saving}
              >
                <ArrowLeft size={18} /> Back
              </button>
              <button type="submit" className={btn('primary')} disabled={saving}>
                {saving ? 'Logging in…' : <>Log in <ArrowRight size={18} /></>}
              </button>
            </div>
          </form>
        </div>

        <p className="mx-auto mt-5 max-w-[560px] text-center text-sm font-bold text-ink-soft">
          Forgot your PIN? Use a new username to start again.
        </p>
      </div>
    );
  }

  if (mode === 'welcome') {
    return (
      <div className={onboardingScreen}>
        <div className="mx-auto flex w-full max-w-[1040px] flex-wrap items-center justify-between gap-2">
          {brand}
        </div>

        <div className="mx-auto mt-8 grid w-full max-w-[1040px] items-center gap-8 lg:grid-cols-[1.05fr_1fr]">
          <div>
            <h1 className="font-display text-[clamp(2.2rem,5vw,3.8rem)] font-bold leading-[1.03] tracking-[-0.03em] text-ink">
              Study for JAMB without the{' '}
              <span className="inline-block -rotate-1 rounded-xl border-2 border-ink bg-lime px-2 pb-1 text-on-accent">
                boring
              </span>{' '}
              parts.
            </h1>
            <p className="mt-4 max-w-[560px] text-[1.08rem] font-medium leading-normal text-ink-soft">
              Log what you learn. Take a quick topic check. Sit full 180-question mocks. Keep your streak alive with
              Koko, Numi and the crew.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                className={btn('primary', 'lg')}
                onClick={() => {
                  setMode('signup');
                  setStep(1);
                  resetError();
                }}
              >
                Create my account <ArrowRight size={21} />
              </button>
              <button
                type="button"
                className={btn('paper', 'lg')}
                onClick={() => {
                  setMode('login');
                  setPin('');
                  resetError();
                }}
              >
                Log in
              </button>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[460px] py-4">
            <span className="pointer-events-none absolute -top-6 -left-8 size-44 rounded-full border-[14px] border-primary/20" aria-hidden="true" />
            <span className="pointer-events-none absolute -right-4 -bottom-4 size-36 rounded-full border-[14px] border-orange/30" aria-hidden="true" />
            <div className="relative overflow-hidden rounded-[32px] border-2 border-ink bg-gradient-to-b from-purple-soft to-orange-soft p-3 shadow-hard-lg">
              <img
                src="/mascots/hero-squad.webp"
                alt="Koko the parrot, Numi the robot and Newton the fox jumping together"
                className="w-full rounded-3xl object-cover"
              />
            </div>
            <span className="absolute -top-2 right-2 inline-flex -rotate-2 items-center gap-1.5 rounded-full border-2 border-ink bg-paper px-3 py-1.5 text-xs font-extrabold text-ink shadow-hard-sm">
              <Flame size={16} fill="#ff8a4c" /> Streak: 12 days
            </span>
            <span className="absolute top-1/2 -left-1 inline-flex rotate-2 items-center gap-1.5 rounded-full border-2 border-ink bg-paper px-3 py-1.5 text-xs font-extrabold text-ink shadow-hard-sm">
              <Zap size={16} fill="#ffd34e" /> Daily Spark · 10 Qs
            </span>
            <span className="absolute -bottom-1 left-6 inline-flex -rotate-1 items-center gap-1.5 rounded-full border-2 border-ink bg-paper px-3 py-1.5 text-xs font-extrabold text-ink shadow-hard-sm">
              <Trophy size={16} /> 180-question mocks
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={onboardingScreen}>
      <div className="mx-auto flex w-full max-w-[920px] flex-wrap items-center justify-between gap-2">
        {brand}
        <span className="inline-flex items-center rounded-full border-2 border-ink bg-paper px-3 py-1.5 text-xs font-extrabold text-ink">
          Step {step} of 2
        </span>
      </div>

      <div className={`${card} mx-auto mt-5 w-full max-w-[920px] p-5 sm:p-7`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className={`h-2.5 w-9 rounded-full border-2 border-ink ${step >= 1 ? 'bg-primary' : 'bg-surface-muted'}`} />
            <span className={`h-2.5 w-9 rounded-full border-2 border-ink ${step >= 2 ? 'bg-primary' : 'bg-surface-muted'}`} />
          </div>
          <span className="text-xs font-extrabold uppercase tracking-wide text-ink-soft">
            {step === 1 ? 'Make it yours' : 'Build your exam combo'}
          </span>
        </div>

        {step === 1 ? (
          <form onSubmit={goToAvatar} className="mt-5 flex flex-col gap-4">
            <div>
              <h1 className="font-display text-[clamp(1.8rem,4vw,2.4rem)] font-bold leading-[1.05] text-ink">
                Create your login
              </h1>
              <p className="mt-2 text-base font-medium leading-normal text-ink-soft">
                Pick a username, a 6-digit PIN and a study buddy. No email. No password.
              </p>
            </div>

            <div className="grid gap-5 lg:grid-cols-2">
              <div className="flex flex-col gap-4">
                <div className={field}>
                  <div className={labelRow}>
                    <label htmlFor="onboarding-username" className={fieldLabel}>
                      Your username
                    </label>
                    <button
                      type="button"
                      className={`${textLink} border-0 bg-transparent p-0`}
                      onClick={() => {
                        setUsername(randomUsername());
                        resetError();
                      }}
                    >
                      <Dices size={15} /> Surprise me
                    </button>
                  </div>
                  <div className="relative flex items-center">
                    <span className="pointer-events-none absolute left-3.5 font-display text-[1.05rem] font-semibold text-ink-faint">
                      @
                    </span>
                    <input
                      id="onboarding-username"
                      className={`${input} pl-[34px]`}
                      placeholder="e.g. star_scholar"
                      value={username}
                      onChange={(event) => {
                        setUsername(event.target.value.replace(/\s/g, ''));
                        resetError();
                      }}
                      maxLength={18}
                      autoComplete="off"
                      autoCapitalize="none"
                      spellCheck={false}
                      autoFocus
                    />
                  </div>
                  <div className={labelRow}>
                    <span className={fieldHint}>3–18 letters, numbers or underscores.</span>
                    <span className={fieldHint}>{username.length}/18</span>
                  </div>
                </div>

                <div className={field}>
                  <label htmlFor="onboarding-pin" className={fieldLabel}>
                    Your 6-digit PIN
                  </label>
                  <input
                    id="onboarding-pin"
                    className={`${input} tracking-[0.4em]`}
                    type="password"
                    placeholder="••••••"
                    value={pin}
                    onChange={(event) => {
                      setPin(event.target.value.replace(/\D/g, '').slice(0, 6));
                      resetError();
                    }}
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={6}
                    autoComplete="off"
                  />
                  <span className={fieldHint}>You will use it to log in on any device. Keep it secret.</span>
                </div>

                <div className={field}>
                  <label htmlFor="onboarding-pin-confirm" className={fieldLabel}>
                    Confirm PIN
                  </label>
                  <input
                    id="onboarding-pin-confirm"
                    className={`${input} tracking-[0.4em]`}
                    type="password"
                    placeholder="••••••"
                    value={confirmPin}
                    onChange={(event) => {
                      setConfirmPin(event.target.value.replace(/\D/g, '').slice(0, 6));
                      resetError();
                    }}
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={6}
                    autoComplete="off"
                  />
                </div>

                <div className="flex items-center gap-3 rounded-2xl border-2 border-line bg-surface-soft p-3">
                  <Avatar id={avatar} size={58} />
                  <div>
                    <strong className="font-display text-base font-semibold text-ink">
                      {AVATARS.find((item) => item.id === avatar)?.name} will be your avatar
                    </strong>
                    <p className="mt-0.5 text-sm font-semibold leading-snug text-ink-soft">
                      {AVATARS.find((item) => item.id === avatar)?.personality}
                    </p>
                  </div>
                </div>
              </div>

              <div className={field}>
                <span className={fieldLabel}>Choose your study buddy</span>
                <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4" role="group" aria-label="Choose avatar">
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
                        <Avatar id={item.id} size={62} />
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
            </div>

            {error ? <p className={formError} role="alert">{error}</p> : null}

            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <button
                type="button"
                className={btn('paper')}
                onClick={() => {
                  setStep(0);
                  setMode('welcome');
                  resetError();
                }}
              >
                <ArrowLeft size={18} /> Back
              </button>
              <button type="submit" className={btn('primary')}>
                Choose subjects <ArrowRight size={18} />
              </button>
            </div>
          </form>
        ) : (
          <div className="mt-5 flex flex-col gap-4">
            <div>
              <h1 className="font-display text-[clamp(1.8rem,4vw,2.4rem)] font-bold leading-[1.05] text-ink">
                Pick your 3 subjects
              </h1>
              <p className="mt-2 text-base font-medium leading-normal text-ink-soft">
                English is compulsory for every JAMB candidate, so it is already on your list. Choose 3 more.
              </p>
            </div>

            <div className="grid gap-2.5 md:grid-cols-2">
              <div className={pickLocked}>
                <Avatar id={SUBJECTS.english.mascot} size={52} />
                <div className="min-w-0 flex-1">
                  <h4 className="flex items-center gap-1.5 font-display text-[1.02rem] font-semibold leading-tight text-ink">
                    Use of English <Lock size={13} />
                  </h4>
                  <p className="mt-1 text-[0.78rem] font-semibold leading-snug text-ink-soft">
                    Compulsory. Koko has your back. · {subjectQuestionCount('english')} questions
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
                      <h4 className="font-display text-[1.02rem] font-semibold leading-tight text-ink">{meta.name}</h4>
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

            <div className="flex flex-wrap items-center gap-2.5 rounded-2xl border-2 border-line bg-surface-soft p-3">
              <div className="flex gap-1" aria-hidden="true">
                <span className="size-3 rounded-full border-[1.5px] border-ink bg-lime" />
                {[0, 1, 2].map((index) => (
                  <span
                    key={index}
                    className={`size-3 rounded-full border-[1.5px] border-ink ${
                      picked.length > index ? 'bg-lime' : 'bg-surface-muted'
                    }`}
                  />
                ))}
              </div>
              <span className="text-sm font-bold text-ink-soft">
                {picked.length === 3
                  ? 'Your 4 subjects are set. You can change them later.'
                  : `${3 - picked.length} more subject${3 - picked.length === 1 ? '' : 's'} to pick.`}
              </span>
            </div>

            {error ? <p className={formError} role="alert">{error}</p> : null}

            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <button
                type="button"
                className={btn('paper')}
                onClick={() => {
                  setStep(1);
                  resetError();
                }}
              >
                <ArrowLeft size={18} /> Back
              </button>
              <button
                type="button"
                className={btn('primary', 'lg')}
                onClick={() => void finish()}
                disabled={picked.length !== 3 || saving}
              >
                {saving ? 'Creating account…' : <>Enter my prep pad <Sparkles size={19} /></>}
              </button>
            </div>
          </div>
        )}
      </div>

      <p className="mx-auto mt-5 max-w-[560px] text-center text-sm font-bold text-ink-soft">
        {SUBJECT_IDS.length} subjects · {picked.length + 1} selected · progress saved to your account
      </p>
    </div>
  );
}
