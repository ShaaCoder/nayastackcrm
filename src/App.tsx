import React, { useState } from 'react';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import Accounts from './components/Accounts';
import Contacts from './components/Contacts';
import Leads from './components/Leads';
import Opportunities from './components/Opportunities';
import Activities from './components/Activities';
import Invoices from './components/Invoices';

function App() {
  const [currentPage, setCurrentPage] = useState('dashboard');

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard />;
      case 'accounts':
        return <Accounts />;
      case 'contacts':
        return <Contacts />;
      case 'leads':
        return <Leads />;
      case 'opportunities':
        return <Opportunities />;
      case 'activities':
        return <Activities />;
      case 'invoices':
        return <Invoices />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <Layout currentPage={currentPage} onPageChange={setCurrentPage}>
      {renderPage()}
    </Layout>
  );
}

export default App;