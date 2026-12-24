export const metadata = {title:'About StatusLab · HTTP monitoring playground', description:'Explore StatusLab pages and HTTP monitoring test endpoints.'};

const destinations = [
  {href:'/', name:'Public status page', detail:'The main endpoint monitored for its configured HTTP response.'},
  {href:'/control', name:'Control panel', detail:'Choose a response code and delay, then send a test request.'},
  {href:'/probe', name:'Probe endpoint', detail:'A direct endpoint for monitor checks using the active response settings.'},
  {href:'/api/health', name:'Backend health', detail:'A machine readable check for the Rails connection.'},
  {href:'/status/404', name:'Fixed 404 sample', detail:'A fixed status endpoint for checking error page handling.'},
];

export default function AboutPage() {
  return <main className="directoryPage">
    <header className="directoryHeader"><a className="directoryBrand" href="/">∿ StatusLab</a><nav aria-label="Main navigation"><a href="/">Home</a><a href="/control">Control panel</a></nav></header>
    <section className="directoryContent">
      <div className="directoryEyebrow">MONITORING TOOLKIT</div>
      <h1>Explore StatusLab</h1>
      <p>Quick links to the website, response controls, and monitor check endpoints.</p>
      <div className="destinationGrid">{destinations.map(item=><a className="destinationCard" href={item.href} key={item.href}><strong>{item.name}<span>↗</span></strong><small>{item.href}</small><p>{item.detail}</p></a>)}</div>
    </section>
  </main>;
}
