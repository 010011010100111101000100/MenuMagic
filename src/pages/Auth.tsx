import { useState } from 'react'
import { useNavigate, useSearchParams, Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
export default function Auth() {
  const [sp] = useSearchParams(); const nav = useNavigate()
  const [signup, setSignup] = useState(sp.get('mode') === 'signup')
  const [email, setEmail] = useState(''); const [pw, setPw] = useState('')
  const [msg, setMsg] = useState(''); const [busy, setBusy] = useState(false)
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setMsg('')
    if (signup && pw.length < 8) { setMsg('Use a password with at least 8 characters.'); setBusy(false); return }
    const { data, error } = signup ? await supabase.auth.signUp({ email, password: pw }) : await supabase.auth.signInWithPassword({ email, password: pw })
    setBusy(false)
    if (error) return setMsg(error.message)
    if (data.session) nav('/dashboard'); else setMsg('Check your email to confirm your account, then log in.')
  }
  return (
    <main className="min-h-screen grid place-items-center bg-stone-100 p-4">
      <form onSubmit={submit} className="w-full max-w-sm bg-white rounded-2xl p-8 shadow space-y-4">
        <Link to="/" className="font-display text-xl font-extrabold">MenuMagic</Link>
        <h1 className="text-2xl font-semibold">{signup ? 'Create your account' : 'Welcome back'}</h1>
        <label className="block text-sm font-medium">Email<input type="email" required value={email} onChange={e => setEmail(e.target.value)} className="mt-1 w-full border rounded-lg px-3 py-3" /></label>
        <label className="block text-sm font-medium">Password<input type="password" required value={pw} onChange={e => setPw(e.target.value)} className="mt-1 w-full border rounded-lg px-3 py-3" /></label>
        {msg && <p role="alert" className="text-sm text-red-700">{msg}</p>}
        <button disabled={busy} className="w-full py-3 rounded-lg bg-stone-900 text-white font-semibold disabled:opacity-50">{signup ? 'Sign up' : 'Log in'}</button>
        <button type="button" onClick={() => setSignup(!signup)} className="text-sm underline">{signup ? 'I already have an account' : 'Create an account'}</button>
      </form>
    </main>)
}
