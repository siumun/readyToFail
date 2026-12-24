'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function AdminLogin() {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  async function submit(event) {
    event.preventDefault(); setBusy(true); setError('');
    try {
      const response = await fetch('/api/admin/login', {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({password})});
      const result = await response.json();
      if (!response.ok) throw Error(result.error || 'Sign in failed.');
      router.replace('/admin'); router.refresh();
    } catch (e) { setError(e.message || 'Sign in failed.'); }
    finally { setBusy(false); }
  }

  return <main className="adminPage">
    <section className="adminCard">
      <a className="adminBrand" href="/control"><span className="adminMark">∿</span><span>StatusLab</span></a>
      <div className="adminEyebrow">RESTRICTED ACCESS</div>
      <h1>Admin sign in</h1>
      <p className="adminIntro">Sign in to view the protected monitoring check.</p>
      <form onSubmit={submit}>
        <label htmlFor="admin-password">Admin password</label>
        <input id="admin-password" type="password" autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)} />
        {error && <p className="adminError" role="alert">{error}</p>}
        <button className="adminButton" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
      </form>
      <a className="adminBack" href="/control">← Back to control panel</a>
    </section>
  </main>;
}
