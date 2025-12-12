import React from 'react';
import { Outlet } from 'react-router-dom';
import MiniFooter from './MiniFooter';
import PageTransition from '../ui/PageTransition';

const WithMiniFooter = () => {
  return (
    <div className="flex flex-col min-h-screen">
      <div className="flex-grow">
        <PageTransition>
          <Outlet />
        </PageTransition>
      </div>
      <MiniFooter />
    </div>
  );
};

export default WithMiniFooter;
