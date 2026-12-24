'use client';
import { useCallback, useEffect, useState } from 'react';

const codes = [200, 201, 204, 301, 302, 400, 401, 403, 404, 408, 429, 500, 502, 503, 504];
const names = {200:'OK',201:'Created',204:'No Content',301:'Moved Permanently',302:'Found',400:'Bad Request',401:'Unauthorized',403:'Forbidden',404:'Not Found',408:'Request Timeout',429:'Too Many Requests',500:'Internal Server Error',502:'Bad Gateway',503:'Service Unavailable',504:'Gateway Timeout'};
const label = c => c < 300 ? 'Success' : c < 400 ? 'Redirect' : c < 500 ? 'Client error' : 'Server error';
const tone = c => c < 300 ? 'good' : c < 400 ? 'blue' : c < 500 ? 'amber' : 'red';
function Icon({name, size=20}) {
  const paths = {
    pulse:'M2 12h5l3-8 4 16 3-8h5',
    sliders:'M4 6h16M4 12h16M4 18h16 M8 3v6 M16 9v6 M10 15v6',
    globe:'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20ZM2 12h20M12 2c5 5 5 15 0 20M12 2c-5 5-5 15 0 20',
    play:'M8 5l12 7-12 7z', clock:'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20ZM12 6v6l4 3',
    copy:'M8 8h12v13H8z M16 8V3H3v13h5', check:'M5 12l4 4L20 5'
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]}/></svg>;
}
export default function Home() {
  const [active,setActive] = useState(null);
  const [connectionError,setConnectionError] = useState('');
  const [code,setCode] = useState(200), [delay,setDelay] = useState(0);
  const [custom,setCustom] = useState(''), [notice,setNotice] = useState('');
  const [busy,setBusy] = useState(false), [testing,setTesting] = useState(false);
  const [results,setResults] = useState([]), [origin,setOrigin] = useState('');
  const [token,setToken] = useState('');
  const refresh = useCallback(async () => {
    setConnectionError('');
    try {
      const response = await fetch('/api/config', {cache:'no-store'});
      const value = await response.json();
      if (!response.ok) throw Error(value.error || 'Cannot reach Rails.');
      setActive(value); setCode(value.code); setDelay(value.delay_ms);
    } catch (error) {
      setActive(null);
      setConnectionError(error.message || 'Cannot reach Rails.');
    }
  }, []);
  useEffect(() => {
    setOrigin(window.location.origin);
    refresh();
  }, [refresh]);
  async function apply(e) {
    e.preventDefault(); setBusy(true); setNotice('');
    try {
      const c = custom ? Number(custom) : Number(code);
      if(!Number.isInteger(c)||c<200||c>599||!Number.isInteger(Number(delay))||Number(delay)<0||Number(delay)>30000) throw Error('Enter a valid status and delay.');
      const r = await fetch('/api/config',{method:'PUT',headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},body:JSON.stringify({code:c,delay_ms:Number(delay)})});
      const v = await r.json(); if(!r.ok) throw Error(v.error || 'Update failed.');
      setActive(v);setNotice('Response configuration saved.');
    } catch(e) {setNotice(e.message || 'Unable to save.')} finally {setBusy(false)}
  }
  async function test() {
    setTesting(true); const start = performance.now();
    let status, error;
    try { const r = await fetch('/?test='+Date.now(),{cache:'no-store',redirect:'manual'}); status = r.type === 'opaqueredirect' ? 'Redirect' : r.status; }
    catch { error = true; }
    setResults(old => [{status:error?'Network error':status,ms:Math.round(performance.now()-start),time:new Date().toLocaleTimeString(),id:Date.now()},...old].slice(0,8));
    setTesting(false);
  }
  async function copy() {try {await navigator.clipboard.writeText(origin+'/');setNotice('Website URL copied.')} catch {setNotice('Copy unavailable. Select the website URL above.')} }
  return <div className="shell">
    <aside>
      <div className="brand"><span className="brandmark"><Icon name="pulse" size={25}/></span><span>StatusLab</span></div>
      <div className="sideLabel">WORKSPACE</div>
      <div className="nav"><Icon name="sliders" size={19}/> Control panel</div>
      <div className="sideBottom"><span className="sideDot"/> HTTP playground</div>
    </aside>
    <main>
      <header><div className="crumb">Workspace <span>/</span> Control panel</div><div className="headerActions"><a className="adminEntry" href="/admin/login">Admin sign in</a><div className="tag"><span/> Test environment</div></div></header>
      <div className="content">
        <div className="eyebrow">MONITORING TOOLKIT</div>
        <h1>HTTP control panel</h1>
        <p className="intro">Change the public website response and verify how your monitoring tools react.</p>
        {connectionError && <div className="connectionAlert" role="alert">
          <strong>Backend connection unavailable</strong>
          <p>{connectionError}</p>
          <button className="copy" onClick={refresh}>Retry connection</button>
        </div>}
        <section className="endpoint">
          <div className="endpointIcon"><Icon name="globe" size={24}/></div>
          <div className="endpointInfo"><div className="smallLabel">PUBLIC WEBSITE</div><div className="url">{origin || 'http://localhost:3000'}/</div></div>
          <button className="copy" onClick={copy}><Icon name="copy" size={17}/> Copy URL</button>
          <a className="copy" href="/" target="_blank" rel="noreferrer">View website ↗</a>
        </section>
        <div className="grid">
          <section className="card">
            <div className="cardHeading"><span className="iconBox"><Icon name="sliders"/></span><div><h2>Response settings</h2><p>Configure the next probe response.</p></div></div>
            <form onSubmit={apply}>
              <label htmlFor="status">HTTP status</label>
              <select id="status" value={code} onChange={e=>{setCode(Number(e.target.value));setCustom('')}}>
                {codes.map(c=><option key={c} value={c}>{c} — {names[c]}</option>)}
                {!codes.includes(code)&&<option value={code}>{code} — Custom status</option>}
              </select>
              <label htmlFor="custom">Custom status <span>optional</span></label>
              <input id="custom" type="number" min="200" max="599" placeholder="Enter a code from 200 to 599" value={custom} onChange={e=>setCustom(e.target.value)}/>
              <label htmlFor="delay">Response delay</label>
              <div className="inputUnit"><input id="delay" type="number" min="0" max="30000" required value={delay} onChange={e=>setDelay(e.target.value)}/><span>ms</span></div>
              <details><summary>Write access token</summary><input type="password" aria-label="Write access token" placeholder="Only if configured" value={token} onChange={e=>setToken(e.target.value)}/></details>
              <button className="primary" disabled={busy || !active}>{busy?'Saving…':'Apply configuration'}</button>
            </form>
          </section>
          <section className="card">
            <div className="cardHeading"><span className="iconBox"><Icon name="pulse"/></span><div><h2>Live response</h2><p>Current behavior of the public website.</p></div></div>
            <div className="preview">
              <div className="smallLabel">ACTIVE STATUS</div>
              {active ? <>
                <div className="statusLine"><strong>{active.code}</strong><span className={'badge '+tone(active.code)}><i/>{label(active.code)}</span></div>
                <div className="statusName">{names[active.code] || 'Custom status'}</div>
                <div className="delayLine"><Icon name="clock" size={16}/> {active.delay_ms} ms delay</div>
              </> : <div className="statusName">Waiting for backend configuration</div>}
            </div>
            <button className="secondary" disabled={testing} onClick={test}><Icon name="play" size={16}/> {testing?'Sending request…':'Send test request'}</button>
          </section>
        </div>
        <section className="card history"><div className="historyHead"><div><h2>Request history</h2><p>Results from tests in this browser session.</p></div><button className="clear" onClick={()=>setResults([])} disabled={!results.length}>Clear</button></div>
          {results.length ? <div className="rows">{results.map(r=><div className="row" key={r.id}><span className="method">GET</span><span>/</span><b>{r.status}</b><span>{r.ms} ms</span><time>{r.time}</time></div>)}</div> : <div className="empty">No requests yet. Send a test request to see its result here.</div>}
        </section>
        {notice && <div className="notice" role="status">{notice}</div>}
      </div>
    </main>
    <style jsx>{`
      .connectionAlert{background:#fff4df;border:1px solid #ebd2a2;border-radius:12px;padding:16px 18px;margin-bottom:20px;color:#704b15}
      .connectionAlert p{font-size:14px;margin:6px 0 12px}
    `}</style>
  </div>;
}
