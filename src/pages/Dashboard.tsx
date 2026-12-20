import { useCallback, useEffect, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import QRCode from 'qrcode'
import { supabase, money } from '../lib/supabase'
import { THEMES } from './Public'

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40)
const inp = 'border rounded-lg px-3 py-2.5 bg-white'
const STATUSES = ['new', 'accepted', 'preparing', 'ready', 'completed', 'cancelled']

export default function Dashboard() {
  const nav = useNavigate(); const [r, setR] = useState<any>(null); const [ready, setReady] = useState(false); const [tab, setTab] = useState('menu')
  const load = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return nav('/login')
    const { data } = await supabase.from('restaurants').select('*').eq('owner_id', user.id).limit(1).maybeSingle()
    setR(data); setReady(true)
  }, [nav])
  useEffect(() => { load() }, [load])
  if (!ready) return <p className="p-8">Loading…</p>
  if (!r) return <Create onDone={load} />
  return (
    <div className="min-h-screen bg-stone-100">
      <header className="bg-stone-950 text-white px-5 py-3 flex items-center justify-between">
        <span className="font-display text-xl font-extrabold">{r.name}</span>
        <div className="flex gap-4 text-sm"><Link className="underline" to={`/restaurant/${r.slug}`} target="_blank">View my website</Link>
          <button onClick={async () => { await supabase.auth.signOut(); nav('/') }}>Log out</button></div>
      </header>
      <nav aria-label="Dashboard" className="bg-white border-b flex overflow-x-auto">
        {[['menu', 'Menu'], ['orders', 'Orders'], ['website', 'Website'], ['share', 'QR codes']].map(([k, l]) =>
          <button key={k} onClick={() => setTab(k)} aria-current={tab === k} className={`px-5 py-3.5 font-medium whitespace-nowrap ${tab === k ? 'border-b-4 border-amber-500' : 'text-stone-600'}`}>{l}</button>)}
      </nav>
      <main className="max-w-3xl mx-auto p-5">
        {tab === 'menu' && <MenuTab r={r} />}{tab === 'orders' && <OrdersTab r={r} />}
        {tab === 'website' && <WebsiteTab r={r} onSaved={load} />}{tab === 'share' && <QrTab r={r} />}
      </main>
    </div>)
}

function Create({ onDone }: { onDone: () => void }) {
  const [name, setName] = useState(''); const [err, setErr] = useState('')
  async function go(e: React.FormEvent) {
    e.preventDefault(); const slug = slugify(name)
    const { error } = await supabase.from('restaurants').insert({ name, slug: slug.length < 3 ? slug + '-cafe' : slug })
    if (error) setErr(error.code === '23505' ? 'That web address is taken. Try adding your suburb to the name.' : error.message); else onDone()
  }
  return (<main className="min-h-screen grid place-items-center bg-stone-100 p-4"><form onSubmit={go} className="bg-white p-8 rounded-2xl shadow max-w-md w-full space-y-4">
    <h1 className="text-2xl font-semibold">What's your restaurant called?</h1>
    <input required minLength={2} value={name} onChange={e => setName(e.target.value)} aria-label="Restaurant name" className={inp + ' w-full'} />
    {name && <p className="text-sm text-stone-600">Your web address: /restaurant/{slugify(name)}</p>}
    {err && <p role="alert" className="text-red-700 text-sm">{err}</p>}
    <button className="w-full py-3 rounded-lg bg-stone-900 text-white font-semibold">Create my restaurant</button></form></main>)
}

function MenuTab({ r }: { r: any }) {
  const [cats, setCats] = useState<any[]>([]); const [prods, setProds] = useState<any[]>([]); const [cn, setCn] = useState('')
  const [p, setP] = useState({ name: '', price: '', description: '', category_id: '' }); const [msg, setMsg] = useState('')
  const load = useCallback(async () => {
    const [c, pr] = await Promise.all([supabase.from('categories').select('*').eq('restaurant_id', r.id).order('position'), supabase.from('products').select('*').eq('restaurant_id', r.id).order('created_at')])
    setCats(c.data || []); setProds(pr.data || [])
  }, [r.id])
  useEffect(() => { load() }, [load])
  const run = async (q: any, ok = 'Saved') => { const { error } = await q; setMsg(error ? error.message : ok); load() }
  return (<div className="space-y-6">
    <p role="status" className="text-sm text-stone-600 h-5">{msg}</p>
    <form className="flex gap-2" onSubmit={e => { e.preventDefault(); run(supabase.from('categories').insert({ restaurant_id: r.id, name: cn, position: cats.length })); setCn('') }}>
      <input required value={cn} onChange={e => setCn(e.target.value)} placeholder="New category, e.g. Starters" aria-label="Category name" className={inp + ' flex-1'} />
      <button className="px-4 rounded-lg bg-stone-900 text-white">Add category</button></form>
    <form className="bg-white p-4 rounded-xl grid gap-2 sm:grid-cols-2" onSubmit={e => { e.preventDefault(); run(supabase.from('products').insert({ restaurant_id: r.id, name: p.name, description: p.description, price: Number(p.price), category_id: p.category_id || null }), 'Dish added'); setP({ name: '', price: '', description: '', category_id: '' }) }}>
      <h2 className="sm:col-span-2 font-semibold">Add a dish</h2>
      <input required value={p.name} onChange={e => setP({ ...p, name: e.target.value })} placeholder="Name" aria-label="Dish name" className={inp} />
      <input required type="number" min="0" step="0.01" value={p.price} onChange={e => setP({ ...p, price: e.target.value })} placeholder="Price" aria-label="Price" className={inp} />
      <input value={p.description} onChange={e => setP({ ...p, description: e.target.value })} placeholder="Description" aria-label="Description" className={inp + ' sm:col-span-2'} />
      <select value={p.category_id} onChange={e => setP({ ...p, category_id: e.target.value })} aria-label="Category" className={inp}><option value="">No category</option>{cats.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
      <button className="py-2.5 rounded-lg bg-amber-500 font-semibold">Add dish</button></form>
    {!prods.length && <p className="text-stone-600">No dishes yet. Add your first dish above and it will appear on your website straight away.</p>}
    <ul className="space-y-2">{prods.map(x => (
      <li key={x.id} className="bg-white p-3 rounded-xl flex flex-wrap items-center gap-3">
        <span className="flex-1 min-w-32 font-medium">{x.name}</span>
        <input aria-label={`Price for ${x.name}`} type="number" step="0.01" defaultValue={x.price} onBlur={e => Number(e.target.value) !== Number(x.price) && run(supabase.from('products').update({ price: Number(e.target.value) }).eq('id', x.id))} className={inp + ' w-24'} />
        <label className="flex items-center gap-1 text-sm"><input type="checkbox" checked={x.available} onChange={e => run(supabase.from('products').update({ available: e.target.checked }).eq('id', x.id))} /> Available</label>
        <button onClick={() => confirm(`Delete ${x.name}?`) && run(supabase.from('products').delete().eq('id', x.id), 'Deleted')} className="text-red-700 text-sm underline">Delete</button></li>))}</ul>
  </div>)
}

function OrdersTab({ r }: { r: any }) {
  const [orders, setOrders] = useState<any[]>([])
  const load = useCallback(async () => { const { data } = await supabase.from('orders').select('*, order_items(*)').eq('restaurant_id', r.id).order('created_at', { ascending: false }).limit(50); setOrders(data || []) }, [r.id])
  useEffect(() => { load(); const i = setInterval(load, 8000); return () => clearInterval(i) }, [load])
  if (!orders.length) return <p className="text-stone-600">No orders yet. Share your QR code or link and they will show up here.</p>
  return (<ul className="space-y-3">{orders.map(o => (
    <li key={o.id} className="bg-white p-4 rounded-xl">
      <div className="flex justify-between flex-wrap gap-2"><p className="font-semibold">{o.customer_name} {o.order_type === 'dine_in' ? `· Table ${o.table_number}` : '· Pickup'}</p><p className="font-bold">{money(o.total, r.currency)}</p></div>
      <ul className="text-sm mt-1">{o.order_items.map((i: any) => <li key={i.id}>{i.qty} × {i.product_name}</li>)}</ul>
      {o.notes && <p className="text-sm italic mt-1">“{o.notes}”</p>}
      <p className="text-xs text-stone-500 mt-1">{new Date(o.created_at).toLocaleString()} · {o.customer_phone} · Pay at counter</p>
      <select aria-label="Order status" value={o.status} onChange={async e => { await supabase.from('orders').update({ status: e.target.value }).eq('id', o.id); load() }} className="mt-2 border rounded-lg px-3 py-2">{STATUSES.map(s => <option key={s}>{s}</option>)}</select></li>))}</ul>)
}

function WebsiteTab({ r, onSaved }: { r: any; onSaved: () => void }) {
  const [v, setV] = useState({ name: r.name, description: r.description, theme: r.theme, primary_color: r.primary_color }); const [msg, setMsg] = useState('')
  const t = THEMES[v.theme]
  return (<form className="space-y-4" onSubmit={async e => { e.preventDefault(); const { error } = await supabase.from('restaurants').update(v).eq('id', r.id); setMsg(error ? error.message : 'Saved. Your website is updated.'); onSaved() }}>
    <input value={v.name} onChange={e => setV({ ...v, name: e.target.value })} aria-label="Restaurant name" className={inp + ' w-full'} />
    <textarea value={v.description} onChange={e => setV({ ...v, description: e.target.value })} aria-label="Description" placeholder="Tell customers about your food" className={inp + ' w-full'} />
    <div className="flex gap-3 items-center"><select value={v.theme} onChange={e => setV({ ...v, theme: e.target.value })} aria-label="Style" className={inp}>{Object.entries(THEMES).map(([k, x]) => <option key={k} value={k}>{x.label}</option>)}</select>
      <label className="flex items-center gap-2">Button colour <input type="color" value={v.primary_color} onChange={e => setV({ ...v, primary_color: e.target.value })} /></label></div>
    <div className="rounded-xl p-6" style={{ background: t.bg, color: t.fg }} aria-label="Live preview"><p className="text-sm opacity-60">Live preview</p>
      <h2 style={{ fontFamily: t.head }} className="text-3xl font-extrabold">{v.name}</h2><p className="opacity-80">{v.description}</p>
      <span className="inline-block mt-3 px-4 py-2 rounded-lg text-white" style={{ background: v.primary_color }}>Order now</span></div>
    <button className="px-5 py-3 rounded-lg bg-stone-900 text-white font-semibold">Save changes</button><p role="status" className="text-sm">{msg}</p></form>)
}

function QrTab({ r }: { r: any }) {
  const [table, setTable] = useState(''); const [src, setSrc] = useState('')
  const url = `${location.origin}/restaurant/${r.slug}${table ? `?table=${encodeURIComponent(table)}` : ''}`
  useEffect(() => { QRCode.toDataURL(url, { width: 512, margin: 2 }).then(setSrc) }, [url])
  return (<div className="space-y-4"><label className="block text-sm font-medium">Table number (leave empty for your main menu code)
    <input value={table} onChange={e => setTable(e.target.value)} className={inp + ' block mt-1'} /></label>
    {src && <img src={src} alt={`QR code for ${table ? 'table ' + table : 'your menu'}`} className="w-64 h-64 bg-white p-2 rounded-xl" />}
    <p className="text-sm break-all">{url}</p>
    <a download={`qr-${table ? 'table-' + table : r.slug}.png`} href={src} className="inline-block px-5 py-3 rounded-lg bg-stone-900 text-white">Download PNG</a>
    <button onClick={() => window.print()} className="ml-3 underline">Print</button></div>)
}
