const S = { width: '1em', height: '1em', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true };
const F = { width: '1em', height: '1em', fill: 'currentColor', 'aria-hidden': true };

export const IWhatsapp = (p) => (
  <svg viewBox="0 0 24 24" {...F} {...p}><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21h.01c5.46 0 9.91-4.45 9.91-9.91A9.85 9.85 0 0 0 19.09 4.9 9.84 9.84 0 0 0 12.04 2Zm0 18.15h-.01a8.2 8.2 0 0 1-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.38c0-4.54 3.7-8.23 8.25-8.23 2.2 0 4.27.86 5.82 2.42a8.18 8.18 0 0 1 2.41 5.82c0 4.54-3.7 8.23-8.23 8.23Zm4.52-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.12-.16.25-.64.81-.78.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-2-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.12-.14.16-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.43.06-.66.31-.22.25-.86.85-.86 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.14-1.18-.06-.1-.22-.16-.47-.27Z" /></svg>
);
export const ITiktok = (p) => (
  <svg viewBox="0 0 24 24" {...F} {...p}><path d="M16.6 2h-3.2v13.2a2.9 2.9 0 1 1-2.9-2.9c.3 0 .6 0 .9.1V9.1a6.1 6.1 0 1 0 5.2 6.1V8.6a7.5 7.5 0 0 0 4.4 1.4V6.8a4.3 4.3 0 0 1-4.4-4.8Z" /></svg>
);
export const IFacebook = (p) => (
  <svg viewBox="0 0 24 24" {...F} {...p}><path d="M13.5 22v-8.2h2.8l.5-3.3h-3.3V8.4c0-.9.4-1.8 1.9-1.8h1.5V3.8S15.6 3.6 14.4 3.6c-2.6 0-4.3 1.6-4.3 4.4v2.5H7.3v3.3h2.8V22h3.4Z" /></svg>
);
export const IPhone = (p) => (
  <svg viewBox="0 0 24 24" {...S} {...p}><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z" /></svg>
);
export const IMenu = (p) => (<svg viewBox="0 0 24 24" {...S} {...p}><path d="M4 7h16M4 12h16M4 17h16" /></svg>);
export const IClose = (p) => (<svg viewBox="0 0 24 24" {...S} {...p}><path d="M6 6l12 12M18 6 6 18" /></svg>);
export const IHeart = ({ on, ...p }) => (<svg viewBox="0 0 24 24" {...S} fill={on ? 'currentColor' : 'none'} {...p}><path d="M12 20s-7-4.4-9-9a5 5 0 0 1 9-3 5 5 0 0 1 9 3c-2 4.6-9 9-9 9Z" /></svg>);
export const IBag = (p) => (<svg viewBox="0 0 24 24" {...S} {...p}><path d="M5 8h14l-1 12H6L5 8Z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></svg>);
export const ISearch = (p) => (<svg viewBox="0 0 24 24" {...S} {...p}><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4 4" /></svg>);
export const IFilter = (p) => (<svg viewBox="0 0 24 24" {...S} {...p}><path d="M4 6h16M7 12h10M10 18h4" /></svg>);
export const ICheck = (p) => (<svg viewBox="0 0 24 24" {...S} {...p}><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>);
export const IChevron = (p) => (<svg viewBox="0 0 24 24" {...S} {...p}><path d="m6 9 6 6 6-6" /></svg>);
export const ITag = (p) => (<svg viewBox="0 0 24 24" {...S} {...p}><path d="M3 12V4h8l10 10-8 8L3 12Z" /><circle cx="7.5" cy="8.5" r="1.2" /></svg>);
export const ITruck = (p) => (<svg viewBox="0 0 24 24" {...S} {...p}><path d="M3 6h11v10H3zM14 9h4l3 3v4h-7" /><circle cx="7" cy="18" r="1.8" /><circle cx="17" cy="18" r="1.8" /></svg>);
export const IShield = (p) => (<svg viewBox="0 0 24 24" {...S} {...p}><path d="M12 3 5 6v6c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6l-7-3Z" /><path d="m9 12 2.2 2.2L15.5 10" /></svg>);
export const ISpark = (p) => (<svg viewBox="0 0 24 24" {...S} {...p}><path d="M12 3v5M12 16v5M3 12h5M16 12h5M6 6l3 3M15 15l3 3M18 6l-3 3M9 15l-3 3" /></svg>);
export const IRuler = (p) => (<svg viewBox="0 0 24 24" {...S} {...p}><path d="m4 15 11-11 5 5L9 20 4 15Z" /><path d="m8 11 2 2M11 8l2 2M6 13l1.5 1.5" /></svg>);
export const IPalette = (p) => (<svg viewBox="0 0 24 24" {...S} {...p}><path d="M12 3a9 9 0 1 0 0 18c1.5 0 2-1 1.5-2-.6-1.2.2-2.5 1.6-2.5H17a4 4 0 0 0 4-4C21 6.6 17 3 12 3Z" /><circle cx="7.5" cy="11" r="1" /><circle cx="10.5" cy="7" r="1" /><circle cx="15.5" cy="7.5" r="1" /></svg>);
export const IList = (p) => (<svg viewBox="0 0 24 24" {...S} {...p}><path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01" /></svg>);
export const IBox = (p) => (<svg viewBox="0 0 24 24" {...S} {...p}><path d="m3 7 9-4 9 4v10l-9 4-9-4V7Z" /><path d="m3 7 9 4 9-4M12 11v10" /></svg>);
export const IChat = (p) => (<svg viewBox="0 0 24 24" {...S} {...p}><path d="M4 5h16v11H9l-5 4V5Z" /></svg>);
export const IUsers = (p) => (<svg viewBox="0 0 24 24" {...S} {...p}><circle cx="9" cy="8" r="3.2" /><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M16 5a3 3 0 0 1 0 6M18 14c2 .7 3 2.6 3 5" /></svg>);
export const IStore = (p) => (<svg viewBox="0 0 24 24" {...S} {...p}><path d="M4 9 5.5 4h13L20 9M4 9v11h16V9M4 9c0 1.7 1.3 3 3 3s3-1.3 3-3c0 1.7 1.3 3 3 3s3-1.3 3-3c0 1.7 1.3 3 3 3M10 20v-5h4v5" /></svg>);
export const IPlay = (p) => (<svg viewBox="0 0 24 24" {...F} {...p}><path d="M8 5v14l11-7L8 5Z" /></svg>);
