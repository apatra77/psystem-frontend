import { ArrowRight } from 'lucide-react'
import Spinner from '../ui/Spinner'
import { colors } from '../../theme/colors'

export default function PrimaryBtn({ loading, label, green }) {
  return (
    <button
      type="submit"
      disabled={loading}
      className="mt-5 w-full py-3.5 rounded-2xl text-sm font-bold flex items-center justify-center gap-2 shadow-lg transition-all hover:shadow-xl hover:-translate-y-0.5 active:scale-[0.98] disabled:opacity-70"
      style={{
        background: green ? 'linear-gradient(135deg,#0d8a64,#40deaa)' : colors.primaryBtn,
        color: colors.accentText,
      }}
    >
      {loading ? (
        <>
          <Spinner />
          {label.includes('Sign') ? 'Signing In…' : 'Sending OTP…'}
        </>
      ) : (
        <>
          {label} {!loading && <ArrowRight size={14} />}
        </>
      )}
    </button>
  )
}

function Divider() {
  return (
    <div className="flex items-center gap-3 my-4">
      <div className="flex-1 h-px" style={{ background: 'rgba(255,255,255,0.1)' }} />
      <span className="text-[11px] font-medium" style={{ color: colors.textDim }}>
        or continue with
      </span>
      <div className="flex-1 h-px" style={{ background: 'rgba(255,255,255,0.1)' }} />
    </div>
  )
}

function SocialBtns() {
  return (
    <div className="grid grid-cols-2 gap-2.5">
      {[
        { label: 'Google', letter: 'G', color: '#EA4335' },
        { label: 'Apple', letter: '🍎', color: '#000' },
      ].map((s) => (
        <button
          key={s.label}
          type="button"
          className="flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold transition-all"
          style={{
            border: `1px solid ${colors.borderStrong}`,
            background: 'rgba(255,255,255,0.05)',
            color: colors.textHighlight,
          }}
        >
          <span style={{ color: s.color, fontFamily: 'serif', fontWeight: 900 }}>{s.letter}</span>
          {s.label}
        </button>
      ))}
    </div>
  )
}

function SuccessState({ title, sub, green }) {
  return (
    <div className="flex flex-col items-center py-10 gap-4 text-center">
      <div
        className="w-16 h-16 rounded-full flex items-center justify-center"
        style={{
          animation: 'popIn 0.4s cubic-bezier(0.34,1.5,0.64,1)',
          background: green ? 'rgba(64,222,170,0.15)' : 'rgba(64,222,170,0.15)',
        }}
      >
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" className="text-[#40deaa]" strokeWidth="2.5">
          <path d="M20 6L9 17l-5-5" />
        </svg>
      </div>
      <div>
        <div className="text-xl font-black text-white">{title}</div>
        <div className="text-sm mt-1" style={{ color: colors.textSecondary }}>{sub}</div>
      </div>
    </div>
  )
}

function AuthTermsNotice() {
  return (
    <p className="text-center text-[11px] mt-5 leading-relaxed" style={{ color: colors.textDim }}>
      By continuing, you agree to RG MEDICURE&apos;s{' '}
      <button type="button" className="font-semibold hover:underline" style={{ color: colors.accent }}>
        Terms of Use
      </button>{' '}
      &amp;{' '}
      <button type="button" className="font-semibold hover:underline" style={{ color: colors.accent }}>
        Privacy Policy
      </button>
      .
    </p>
  )
}

export { Divider, SocialBtns, SuccessState, AuthTermsNotice }
