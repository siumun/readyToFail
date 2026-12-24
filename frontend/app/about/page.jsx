export const metadata = {title:'About StatusLab · HTTP monitoring playground', description:'Explore the StatusLab status page and control panel.'};

const destinations = [
  {href:'/', name:'Public status page', detail:'The main endpoint monitored for its configured HTTP response.'},
  {href:'/control', name:'Control panel', detail:'Choose a response code and delay, then send a test request.'},
];

export default function AboutPage() {
  return <main className="directoryPage">
    <header className="directoryHeader"><a className="directoryBrand" href="/">∿ StatusLab</a><nav aria-label="Main navigation"><a href="/">Home</a><a href="/control">Control panel</a></nav></header>
    <section className="directoryContent">
      <div className="directoryEyebrow">MONITORING TOOLKIT</div>
      <h1>Explore StatusLab</h1>
      <p>Quick links to the website and response controls.</p>
      <div className="destinationGrid">{destinations.map(item=><a className="destinationCard" href={item.href} key={item.href}><strong>{item.name}<span>↗</span></strong><small>{item.href}</small><p>{item.detail}</p></a>)}</div>
    </section>
  </main>;
}
