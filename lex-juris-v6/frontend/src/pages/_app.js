import '../styles/globals.css';
import { useEffect } from 'react';
import { useRouter } from 'next/router';
import Layout from '../components/Layout';

const PUBLIC_ROUTES = ['/login', '/register'];
const NO_LAYOUT_ROUTES = ['/login', '/register', '/admin', '/dashboard/client', '/dashboard/lawyer'];

export default function App({ Component, pageProps }) {
  const router = useRouter();

  useEffect(() => {
    // Auto-redirect root to login if needed
    if (typeof window !== 'undefined') {
      const user = sessionStorage.getItem('lj_user');
      if (!user && router.pathname === '/') {
        // Optional: could redirect to /login here
        // router.push('/login');
      }
    }
  }, [router.pathname]);

  const noLayout = NO_LAYOUT_ROUTES.some(r => router.pathname.startsWith(r));

  if (noLayout) return <Component {...pageProps} />;
  return <Layout><Component {...pageProps} /></Layout>;
}
