import React, { memo, useEffect, useState } from 'react';

const Route = ({ path, component: Component, exact = false }) => {
  const [currentPath, setCurrentPath] = useState(window.location.pathname);

  useEffect(() => {
    const handleLocationChange = () => {
      setCurrentPath(window.location.pathname);
    };

    window.addEventListener('popstate', handleLocationChange);
    return () => window.removeEventListener('popstate', handleLocationChange);
  }, []);

  const match = exact
    ? currentPath === path
    : currentPath.startsWith(path);

  return match ? <Component /> : null;
};

export const Router = memo(({ children }) => {
  return <>{children}</>;
});

Router.displayName = 'Router';

export const navigate = (path) => {
  window.history.pushState({}, '', path);
  window.dispatchEvent(new PopStateEvent('popstate'));
};

export default Route;
