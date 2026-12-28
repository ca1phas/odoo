// An icon: its Material Symbols name, written in the icon font. A tag of its own, so that no rule for the span or i around it reaches it.
import React from 'react';
import { MODULE_SYMBOLS, SYMBOLS } from './symbols.js';

const Symbol = ({ symbol, size, fill, className, title, style }) => (
  <dk-icon class={`dk-i material-symbols-outlined${fill ? ' fill' : ''}${className ? ' ' + className : ''}`} data-material-symbol={symbol} translate="no" title={title} aria-hidden={title ? undefined : 'true'} role={title ? 'img' : undefined} aria-label={title} style={{ fontSize: size, ...style }}>{symbol}</dk-icon>);
export default function Icon({ name, size = 16, className = '', title, style }) {
  return <Symbol symbol={SYMBOLS[name] || SYMBOLS.info} size={size + (size % 2)} fill={name === 'starOn'} className={className} title={title} style={style} />;
}
// The launcher's icon of a module.
export const ModuleIcon = ({ name, size = 48 }) => <Symbol symbol={MODULE_SYMBOLS[name] || MODULE_SYMBOLS.contacts} size={size} className="" />;
