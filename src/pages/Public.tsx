import { useEffect, useMemo, useState } from 'react'
import { useParams, useSearchParams } from 'react-router-dom'
import { supabase, money } from '../lib/supabase'

const THEMES: Record<string, { bg: string; fg: string; card: string; head: string; label: string }> = {
  luxury: { bg: '#1c1c1e', fg: '#f5f0e6', card: '#2a2a2d', head: 'Fraunces, Georgia, serif', label: 'Luxury Dining' },
  minimal: { bg: '#fffdf8', fg: '#1f2937', card: '#ffffff', head: 'Outfit, system-ui, sans-serif', label: 'Modern Minimal' },
  cafe: { bg: '#fdf0e8', fg: '#5b3a29', card: '#fff8f3', head: 'Fraunces, Georgia, serif', label: 'Trendy Café' },
  fastfood: { bg: '#ffffff', fg: '#111111', card: '#fff3cd', head: 'Outfit, system-ui, sans-serif', label: 'Fast Food' },
}
export { THEMES }

export default function Public() {
  const { slug } = useParams(); const [sp] = useSearchParams(); const table = sp.get('table') || ''
  const [r, setR] = useState<any>(null); const [cats, setCats] = useState<any[]>([]); const [prods, setProds] = useState<any[]>([])
  const [cart, setCart] = useState<Record<string, number>>({}); const [q, setQ] = useState('')
  const [f, setF] = useState({ name: '', phone: '', notes: '', type: table ? 'dine_in' : 'pickup' })
  const [err, setErr] = useState(''); const [done, setDone] = useState(false); const [missing, setMissing] = useState(false); const [busy, setBusy] = useState(false)

  useEffect(() => { (async () => {
    const { data: rest } = await supabase.from('restaurants').select('*').eq('slug', slug).maybeSingle()
    if (!rest) return setMissing(true)
    setR(rest)
    const [c, p] = await Promise.all([
      supabase.from('categories').select('*').eq('restaurant_id', rest.id).order('position'),
      supabase.from('products').select('*').eq('restaurant_id', rest.id).order('created_at')])
    setCats(c.data || []); setProds(p.data || [])
  })() }, [slug])

  const t = THEMES[r?.theme] || THEMES.minimal
  const visible = useMemo(() => prods.filter(p => p.name.toLowerCase().includes(q.toLowerCase())), [prods, q])
  const lines = prods.filter(p => cart[p.id]); const total = lines.reduce((s, p) => s + p.price * cart[p.id], 0)
  const set = (id: string, d: number) => setCart(c => { const n = Math.max(0, (c[id] || 0) + d); const x = { ...c }; n ? (x[id] = n) : delete x[id]; return x })

  async function order(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setErr('')
    const { error } = await supabase.rpc('place_order', { p_slug: slug, p_name: f.name, p_phone: f.phone, p_type: f.type, p_table: f.type === 'dine_in' ? table : null, p_notes: f.notes, p_items: lines.map(p => ({ id: p.id, qty: cart[p.id] })) })
    setBusy(false); if (error) setErr(error.message); else { setDone(true); setCart({}) }
  }
  if (missing) return <main className="p-8"><h1 className="text-2xl font-semibold">Restaurant not found</h1><p>Check the link and try again.</p></main>
  if (!r) return <p className="p-8">Loading…</p>
  const btn = { background: r.primary_color, color: '#fff' }
  const Item = (p: any) => (
    <li key={p.id} className="flex justify-between gap-4 p-4 rounded-xl" style={{ background: t.card, opacity: p.available ? 1 : 0.5 }}>
      <div><h3 className="font-semibold text-lg">{p.name}</h3><p className="text-sm opacity-75">{p.description}</p>
        <p className="mt-1 font-bold" style={{ color: r.primary_color }}>{money(p.price, r.currency)}</p></div>
      {p.available ? <div className="flex items-center gap-2 self-center">
        {cart[p.id] > 0 && <><button aria-label={`Remove one ${p.name}`} onClick={() => set(p.id, -1)} className="w-11 h-11 rounded-full border text-xl">−</button><span aria-live="polite">{cart[p.id]}</span></>}
        <button aria-label={`Add ${p.name}`} onClick={() => set(p.id, 1)} className="w-11 h-11 rounded-full text-xl" style={btn}>+</button></div>
        : <span className="self-center text-sm">Sold out</span>}
    </li>)
  return (
    <div style={{ background: t.bg, color: t.fg }} className="min-h-screen">
      <header className="max-w-2xl mx-auto px-5 pt-12 pb-6">
        <h1 style={{ fontFamily: t.head, color: r.theme === 'luxury' ? '#d4af37' : undefined }} className="text-5xl font-extrabold">{r.name}</h1>
        <p className="mt-3 max-w-prose opacity-80">{r.description}</p>
        {table && <p className="mt-3 inline-block px-3 py-1 rounded-full text-sm" style={btn}>Table {table}</p>}
        <input type="search" aria-label="Search the menu" placeholder="Search the menu" value={q} onChange={e => setQ(e.target.value)} className="mt-6 w-full rounded-lg px-4 py-3 text-stone-900 bg-white border" />
      </header>
      <main className="max-w-2xl mx-auto px-5 pb-40">
        {cats.length > 1 && <nav aria-label="Categories" className="flex gap-2 overflow-x-auto pb-3">{cats.map(c => <a key={c.id} href={`#c-${c.id}`} className="px-4 py-2 rounded-full border whitespace-nowrap">{c.name}</a>)}</nav>}
        {[...cats, { id: 'none', name: 'More' }].map(c => { const items = visible.filter(p => (p.category_id || 'none') === c.id); return items.length ? (
          <section key={c.id} id={`c-${c.id}`} className="mt-8"><h2 style={{ fontFamily: t.head }} className="text-2xl font-bold mb-3">{c.name}</h2><ul className="space-y-3">{items.map(Item)}</ul></section>) : null })}
        {!prods.length && <p className="mt-10 opacity-70">This menu is being set up. Check back soon.</p>}
        {lines.length > 0 && !done && (
          <form onSubmit={order} className="mt-12 p-5 rounded-xl space-y-3" style={{ background: t.card }}>
            <h2 style={{ fontFamily: t.head }} className="text-2xl font-bold">Your order</h2>
            {lines.map(p => <p key={p.id} className="flex justify-between"><span>{cart[p.id]} × {p.name}</span><span>{money(p.price * cart[p.id], r.currency)}</span></p>)}
            <p className="flex justify-between font-bold text-lg border-t pt-2"><span>Total</span><span>{money(total, r.currency)}</span></p>
            {!table && <fieldset className="flex gap-4"><legend className="sr-only">Order type</legend>
              <label><input type="radio" checked readOnly /> Pickup</label></fieldset>}
            <input required placeholder="Your name" aria-label="Your name" value={f.name} onChange={e => setF({ ...f, name: e.target.value })} className="w-full rounded-lg px-4 py-3 text-stone-900 bg-white border" />
            <input placeholder="Phone (optional)" aria-label="Phone" value={f.phone} onChange={e => setF({ ...f, phone: e.target.value })} className="w-full rounded-lg px-4 py-3 text-stone-900 bg-white border" />
            <textarea placeholder="Special instructions" aria-label="Special instructions" value={f.notes} onChange={e => setF({ ...f, notes: e.target.value })} className="w-full rounded-lg px-4 py-3 text-stone-900 bg-white border" />
            <p className="text-sm opacity-75">Payment: pay at the counter when you collect your order.</p>
            {err && <p role="alert" className="text-red-600">{err}</p>}
            <button disabled={busy} className="w-full py-3.5 rounded-lg font-semibold disabled:opacity-50" style={btn}>Place order</button>
          </form>)}
        {done && <p role="status" className="mt-12 p-5 rounded-xl font-semibold" style={{ background: t.card }}>Thanks! Your order has been sent to {r.name}.</p>}
      </main>
    </div>)
}
