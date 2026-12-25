import { createContext, useContext } from 'react';
// go(moduleKey) switches the sidebar module from anywhere in the app.
export const NavCtx = createContext({ go: () => {} });
export const useNav = () => useContext(NavCtx);
