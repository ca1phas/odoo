// The way to the server: window.api.call runs as the signed-in user, so the app's own permissions hold.
const lowerFirst = (s) => s.charAt(0).toLowerCase() + s.slice(1);

function parentWin() {
  try {
    const P = window.parent;
    if (P && P !== window && P.document) return P; // throws if cross-origin
  } catch (e) {}
  return null;
}

export function callApi(controller, action, params) {
  if (window.api && typeof window.api.call === 'function') return window.api.call(controller, lowerFirst(action), params);
  const P = parentWin();
  if (P && typeof P.mdyAPI === 'function') return P.mdyAPI(controller.charAt(0).toUpperCase() + controller.slice(1), action, params);
  return Promise.reject(new Error('Open this view inside Nocoly to use the POS.'));
}
export const callWs = (action, params) => callApi('worksheet', action, params);

function mdGlobal() {
  const P = parentWin();
  const md = (P && P.md) || window.md;
  return (md && md.global) || {};
}
export const currentUser = () => mdGlobal().Account || {};
export const pushUniqueId = () => (mdGlobal().Config || {}).pushUniqueId || '';
