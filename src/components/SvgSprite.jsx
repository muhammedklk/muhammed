export function Icon({ name, ...props }) {
  return (
    <svg aria-hidden="true" {...props}>
      <use href={`#${name}`} />
    </svg>
  );
}

export function SvgSprite() {
  return (
    <svg style={{ position: 'absolute', width: 0, height: 0 }} aria-hidden="true">
      <symbol id="download" viewBox="0 0 24 24"><path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5" /></symbol>
      <symbol id="chat" viewBox="0 0 24 24"><path d="M4 3h16v2h2v12h-2v2h-8l-5 4v-4H4v-2H2V5h2z" fill="currentColor" stroke="none" /><path d="M6 10h2m3 0h2m3 0h2" stroke="#111" strokeWidth="2.5" /></symbol>
      <symbol id="grid" viewBox="0 0 24 24"><path fill="currentColor" stroke="none" d="M3 3h8v8H3zm10 0h8v8h-8zM3 13h8v8H3zm10 0h8v8h-8z" /></symbol>
      <symbol id="list" viewBox="0 0 24 24"><path d="M3 5h18M3 12h18M3 19h18" /></symbol>
      <symbol id="copy" viewBox="0 0 24 24"><rect x="8" y="8" width="13" height="13" rx="3" /><path d="M15 5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2" /></symbol>
      <symbol id="plus" viewBox="0 0 24 24"><path d="M3 12h18M12 3v18" /></symbol>
      <symbol id="close" viewBox="0 0 24 24"><path d="m5 5 14 14M19 5 5 19" /></symbol>
      <symbol id="pause" viewBox="0 0 24 24"><path strokeWidth="4" d="M8 5v14M16 5v14" /></symbol>
      <symbol id="play" viewBox="0 0 24 24"><path d="M6 4v16l13-8z" fill="currentColor" stroke="none" /></symbol>
      <symbol id="svc-uiux" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="m12 19 7-7 3 3-7 7-3-3Z" /><path strokeLinecap="round" strokeLinejoin="round" d="m18 13-1.5-7.5L2 2l3.5 14.5L13 18l5-5Z" /><path strokeLinecap="round" strokeLinejoin="round" d="m2 2 7.586 7.586" /><circle cx="11" cy="11" r="2" /></symbol>
      <symbol id="svc-web" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2.5" /><path strokeLinecap="round" d="M3 9h18M9 20V9" /><circle cx="6.2" cy="6.5" r=".75" fill="currentColor" stroke="none" /><circle cx="8.8" cy="6.5" r=".75" fill="currentColor" stroke="none" /></symbol>
      <symbol id="svc-code" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="m8 8-5 4 5 4M16 8l5 4-5 4M13.5 5l-3 14" /></symbol>
      <symbol id="svc-dash" viewBox="0 0 24 24"><rect x="3" y="3" width="8" height="9" rx="2" /><rect x="13" y="3" width="8" height="5" rx="2" /><rect x="13" y="10" width="8" height="11" rx="2" /><rect x="3" y="14" width="8" height="7" rx="2" /></symbol>
    </svg>
  );
}
