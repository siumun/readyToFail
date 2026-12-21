import Head from 'next/head';

export async function getServerSideProps({res}) {
  const {backendUrl} = await import('../lib/backend');
  const {STATUS_CODES} = await import('node:http');
  let code = 503, delay = 0;
  try {
    const response = await fetch(backendUrl() + '/api/config', {
      cache:'no-store', signal:AbortSignal.timeout(5000)
    });
    if (!response.ok) throw Error('Backend unavailable');
    const config = await response.json();
    if (!Number.isInteger(config.code) || config.code < 200 || config.code > 599 ||
        !Number.isInteger(config.delay_ms) || config.delay_ms < 0 || config.delay_ms > 30000) throw Error('Invalid configuration');
    code = config.code;
    delay = config.delay_ms;
  } catch {
    code = 503;
  }
  if (delay) await new Promise(resolve => setTimeout(resolve, delay));
  res.statusCode = code;
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-StatusLab-Code', String(code));
  if ([204, 205, 304].includes(code)) res.end();
  return {props:{code, message:STATUS_CODES[code] || 'Custom status'}};
}

export default function PublicStatus({code, message}) {
  const healthy = code < 400;
  return <>
    <Head><title>{code} {message} · StatusLab</title><meta name="viewport" content="width=device-width, initial-scale=1"/></Head>
    <div className={'public ' + (healthy ? 'healthy' : 'failure')}>
      <div className="top"><div className="brand"><span className="mark">∿</span> StatusLab</div><span className="live"><i/> Live endpoint</span></div>
      <main>
        <div className="visual" aria-hidden="true"><div className="orbit outer"/><div className="orbit inner"/><div className="core"><svg viewBox="0 0 48 48" fill="none"><path d="M5 25h10l5-14 8 27 6-17 4 4h5" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/></svg></div></div>
        <div className="kicker">HTTP RESPONSE</div>
        <h1>{code}</h1>
        <h2>{message}</h2>
        <p>{healthy ? 'This endpoint is responding with the configured HTTP status.' : 'This endpoint is currently returning an error response.'}</p>
        <div className="receipt"><span>Response status</span><strong><i/> {code} {message}</strong></div>
      </main>
      <footer>STATUSLAB <span>·</span> Monitoring test endpoint</footer>
    </div>
    <style jsx>{`
      :global(*){box-sizing:border-box}:global(body){margin:0}
      .public{--accent:#13836e;--soft:#dff4ed;min-height:100vh;display:flex;flex-direction:column;background-color:#f5f7fa;background-image:linear-gradient(#dfe5ec55 1px,transparent 1px),linear-gradient(90deg,#dfe5ec55 1px,transparent 1px);background-size:32px 32px;color:#17263a;font-family:Inter,system-ui,sans-serif}
      .failure{--accent:#b4473e;--soft:#fce8e4}
      .top{display:flex;justify-content:space-between;align-items:center;padding:24px clamp(20px,5vw,72px);border-bottom:1px solid #dce3ea;background:#ffffffc9}
      .brand{display:flex;align-items:center;gap:10px;font-size:21px;font-weight:750;letter-spacing:-.8px}
      .mark{display:grid;place-items:center;width:36px;height:36px;border-radius:10px;background:#17263a;color:#71dec6;font-size:30px}
      .live,.receipt strong{display:flex;align-items:center;gap:8px}.live{font-size:12px;font-weight:650;color:#58697d}.live i,.receipt i{width:8px;height:8px;background:var(--accent);border-radius:50%}
      main{width:min(540px,calc(100% - 40px));margin:auto;text-align:center;padding:48px 0}
      .visual{height:130px;width:130px;position:relative;margin:0 auto 26px;display:grid;place-items:center}
      .orbit{position:absolute;border:1px solid var(--accent);border-radius:50%;opacity:.25}.outer{inset:0}.inner{inset:12px}
      .core{width:82px;height:82px;display:grid;place-items:center;border-radius:24px;background:var(--soft);color:var(--accent);border:1px solid var(--accent)}.core svg{width:48px}
      .kicker{font-size:11px;font-weight:750;letter-spacing:2px;color:var(--accent)}
      h1{font-size:clamp(82px,16vw,132px);line-height:1;letter-spacing:-8px;margin:9px 0 0;font-weight:780}
      h2{font-size:clamp(25px,5vw,36px);letter-spacing:-1.3px;margin:4px 0 10px}
      p{color:#596b80;line-height:1.6;margin:0 auto 26px;max-width:400px}
      .receipt{display:flex;justify-content:space-between;align-items:center;gap:10px;text-align:left;background:white;border:1px solid #dce3ea;border-radius:12px;padding:16px 18px;font-size:13px;color:#64748b}
      .receipt strong{color:#26364a}.receipt i{flex-shrink:0}
      footer{text-align:center;padding:24px;color:#69798c;font-size:11px;letter-spacing:.5px}footer span{padding:0 5px}
    `}</style>
  </>;
}
