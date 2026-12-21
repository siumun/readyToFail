import './style.css';
export const metadata = { title: 'StatusLab · HTTP monitoring playground', description: 'A controllable HTTP endpoint for testing uptime monitors.' };
export default function Layout({ children }) {
  return <html lang="en"><body>{children}</body></html>;
}
