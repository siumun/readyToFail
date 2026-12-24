import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { ADMIN_COOKIE, isAdminSessionValid } from '../../lib/admin-session';
import { getConfig } from '../../lib/backend';

export const dynamic = 'force-dynamic';
export const metadata = {title:'Protected monitor check · StatusLab', robots:{index:false, follow:false}};

export default async function AdminPage() {
  const jar = await cookies();
  if (!isAdminSessionValid(jar.get(ADMIN_COOKIE)?.value)) redirect('/admin/login');
  let health;
  try {
    await getConfig();
    health = {status:'ok', backend:'connected', httpStatus:200};
  } catch (error) { health = {status:'unavailable', error:error.message, httpStatus:503}; }
  return <main className="adminPage">
    <section className="adminCard adminDashboard">
      <a className="adminBrand" href="/control"><span className="adminMark">∿</span><span>StatusLab</span></a>
      <div className="adminEyebrow">PROTECTED PAGE</div>
      <h1>Monitor check</h1>
      <p className="adminIntro">This page is available only with a valid admin session.</p>
      <div className={'healthPanel ' + (health.status === 'ok' ? 'healthGood' : 'healthBad')}>
        <span className="healthDot" />
        <div><strong>{health.status === 'ok' ? 'Backend connected' : 'Backend unavailable'}</strong><span>HTTP {health.httpStatus || 503} · {health.backend || 'Health check failed'}</span></div>
      </div>
      {health.error && <p className="adminError">{health.error}</p>}
      <div className="adminActions"><a className="adminButton" href="/api/health" target="_blank" rel="noreferrer">Open health endpoint</a><form action="/api/admin/logout" method="post"><button className="adminSecondary">Sign out</button></form></div>
      <a className="adminBack" href="/control">← Back to control panel</a>
    </section>
  </main>;
}
