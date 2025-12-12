import React from 'react';
import { useLocation } from 'react-router-dom';

const PageTransition = ({ children, className = "" }) => {
  const location = useLocation();

  return (
    <div
      key={location.pathname}
      className={`animate-fade-in-up w-full ${className}`}
    >
      {children}
    </div>
  );
};

export default PageTransition;
