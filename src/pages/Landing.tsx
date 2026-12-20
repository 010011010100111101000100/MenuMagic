import { Link } from 'react-router-dom'
const feats = [
  ['Your own website', 'Pick a style, set your colours, and your restaurant has a page of its own in minutes.'],
  ['Menu you can edit anywhere', 'Add dishes, change prices, and mark items sold out from your phone.'],
  ['Orders in one place', 'Pickup and table orders arrive in your dashboard. No account needed for customers.'],
  ['Table QR codes', 'Print a QR code for the menu, or one per table so orders show the table number.'],
]
export default function Landing() {
  return (
    <div className="min-h-screen bg-stone-950 text-stone-50">
      <header className="max-w-6xl mx-auto flex items-center justify-between p-6">
        <span className="font-display text-2xl font-extrabold">MenuMagic</span>
        <nav className="flex gap-3"><Link to="/login" className="px-4 py-2 rounded-lg hover:bg-white/10">Log in</Link>
        <Link to="/login?mode=signup" className="px-4 py-2 rounded-lg bg-amber-400 text-stone-950 font-semibold">Sign up</Link></nav>
      </header>
      <section className="max-w-6xl mx-auto px-6 py-16 grid md:grid-cols-2 gap-12 items-center">
        <div>
          <h1 className="font-display text-5xl md:text-6xl font-extrabold leading-[1.05]">Your restaurant deserves a better menu.</h1>
          <p className="mt-6 text-lg text-stone-300 max-w-prose">Create your own restaurant website, show off your food and take pickup and table orders. You stay in control of your menu, your prices and your customers.</p>
          <Link to="/login?mode=signup" className="inline-block mt-8 px-6 py-3.5 rounded-xl bg-amber-400 text-stone-950 font-semibold text-lg">Create your restaurant website</Link>
        </div>
        <div className="rounded-2xl bg-stone-900 border border-stone-700 p-6 shadow-2xl" aria-label="Sample menu (demo)">
          <p className="text-sm text-stone-400">Sample menu – demo only</p>
          <h2 className="font-display text-2xl mt-1">The Golden Fork</h2>
          {[['Smash burger', 'Two patties, cheddar, pickles', 16], ['Wood-fired margherita', 'Tomato, mozzarella, basil', 21], ['Flat white', 'Double shot, silky milk', 5.5]].map(([n, d, p]) => (
            <div key={n as string} className="flex justify-between gap-4 py-3 border-t border-stone-800 first:mt-4">
              <div><p className="font-semibold">{n}</p><p className="text-sm text-stone-400">{d}</p></div><p className="text-amber-300 font-semibold">${(p as number).toFixed(2)}</p></div>))}
        </div>
      </section>
      <section className="max-w-6xl mx-auto px-6 pb-20 grid sm:grid-cols-2 gap-x-12 gap-y-8">
        {feats.map(([t, d]) => <div key={t} className="border-t border-stone-700 pt-4"><h3 className="font-display text-xl">{t}</h3><p className="mt-2 text-stone-300">{d}</p></div>)}
      </section>
      <footer className="border-t border-stone-800 p-6 text-center text-sm text-stone-400">© MenuMagic · Free to start</footer>
    </div>)
}
