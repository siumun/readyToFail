export default function NotFound() {
  return <main style={{minHeight:'100vh', display:'grid', placeItems:'center', padding:24, background:'#f5f7fa', color:'#17263a', fontFamily:'Inter,system-ui,sans-serif'}}>
    <section style={{maxWidth:480, textAlign:'center'}}>
      <div style={{fontSize:12, fontWeight:750, letterSpacing:2, color:'#13836e'}}>STATUSLAB</div>
      <h1 style={{fontSize:72, letterSpacing:-4, margin:'14px 0 0'}}>404</h1>
      <h2 style={{fontSize:24, margin:'0 0 12px'}}>Page not found</h2>
      <p style={{color:'#596b80', lineHeight:1.6}}>This address does not match a page or endpoint.</p>
      <a href="/" style={{display:'inline-block', marginTop:12, padding:'11px 16px', borderRadius:9, background:'#17263a', color:'#fff', textDecoration:'none', fontWeight:650}}>Return to StatusLab</a>
    </section>
  </main>;
}
