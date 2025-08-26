import styles from '../styles/pages/Dashboard.module.css';

import { useOutletContext } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import nhost from '../lib/nhost';
import { useEffect } from 'react';

const Dashboard = () => {
  const { user } = useOutletContext();
useEffect(() => {
    async function checkAuth() {
      const isAuthenticated = nhost.auth.isAuthenticated();
      const token = await nhost.auth.getAccessToken();
      const user = nhost.auth.getUser();

      console.log('✅ Authenticated:', isAuthenticated);
      console.log('🔑 Access Token:', token);
      console.log('👤 User:', user);
    }

    checkAuth();
  }, []);
  return (
    <>
    
      <Helmet>
        <title>Dashboard - Nhost</title>
      </Helmet>

      <div>
        <h2 className={styles.title}>Dashboard</h2>

        <p className={styles['welcome-text']}>
          Welcome, {user?.metadata?.firstName || 'stranger'}{' '}
          <span role="img" alt="hello">
            👋
          </span>
        </p>

        <p className={styles['info-text']}>
          Edit the <code>src/pages/Dashboard.js</code> file to populate this
          page.
        </p>
      </div>
    </>
  );
};

export default Dashboard;
