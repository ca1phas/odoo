import { createContext, useContext } from 'react';
// go(moduleKey) switches the sidebar module from anywhere in the app. go('register', {kind: 'refund' | 'pay', id, name, shop}) hands an order over to the till.
export const NavCtx = createContext({ go: () => {} });
export const useNav = () => useContext(NavCtx);
