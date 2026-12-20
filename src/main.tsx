import React from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import './index.css'
import { configured } from './lib/supabase'
import Landing from './pages/Landing'
import Auth from './pages/Auth'
import Dashboard from './pages/Dashboard'
import Public from './pages/Public'

const Setup = () => (
  <main className="max-w-xl mx-auto p-8"><h1 className="font-display text-3xl font-extrabold">Almost there</h1>
  <p className="mt-3">Copy <code>.env.example</code> to <code>.env</code>, add your Supabase URL and anon key, then restart <code>npm run dev</code>. See the README.</p></main>)

createRoot(document.getElementById('root')!).render(
  <BrowserRouter>{!configured ? <Setup /> : (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Auth />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/restaurant/:slug" element={<Public />} />
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>)}
  </BrowserRouter>)
