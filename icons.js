/* Alphabetic's hand-drawn 24 × 24 icon family. All assets are bundled locally. */
const ICON_PATHS = {
 library:'<path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H8v16H5.5A1.5 1.5 0 0 1 4 18.5zM8 6h5v14H8M14 5l4-1 3.5 14.5-4 1zM5 8h3m2 9h3m3-9 3-.7"/>',
 connections:'<path d="M8 8.5l6-2M8 10l7 6M17 8v6"/><circle cx="5.5" cy="9" r="3"/><circle cx="17" cy="5.5" r="3"/><circle cx="17" cy="17.5" r="3.5"/>',
 compare:'<rect x="3" y="4" width="7" height="16" rx="2"/><rect x="14" y="4" width="7" height="16" rx="2"/><path d="M6 8h1m10 8h1M10 12h4"/>',
 practice:'<path d="M12 3l8.5 9L12 21 3.5 12zM8.5 12l2.3 2.5 4.7-5"/>',
 saved:'<path d="M6 20V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v15l-6-4zM9 7h6"/>',
 bookmark:'<path d="M6 20V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v15l-6-4z"/>',
 heart:'<path d="M12 20S3 14.5 3 8.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 9 1.5C21 14.5 12 20 12 20z"/>',
 math:'<path d="M4 19h16M6 21V5M9 16c2 0 2-9 5-9s2 6 5 6M16 4h4m-2-2v4"/>',
 physics:'<circle cx="12" cy="12" r="2"/><ellipse cx="12" cy="12" rx="10" ry="4.5" transform="rotate(-35 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4.5" transform="rotate(55 12 12)"/>',
 chemistry:'<path d="M9 3h6m-5 0v6l-6 9a2 2 0 0 0 1.7 3h12.6a2 2 0 0 0 1.7-3l-6-9V3M7 14h10"/><circle cx="10" cy="17" r=".7"/><path d="M14 18h1M5 6h1M5.5 5.5v1"/>',
 biology:'<path d="M19 3C10 3 4 7 4 13a7 7 0 0 0 7 7c6 0 9-8 8-17zM5 21L16 8m-9 7h5V9"/>',
 medicine:'<path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/><path d="M6 12h3l1.5-2 3 4 1.5-2h3"/>',
 engineering:'<path d="M3 20L20 3v17zM10 17h7v-7M8 15l2 2m2-6 2 2m2-6 2 2M3 4l3-1 3 3-3 3-3-3z"/>',
 computing:'<rect x="5" y="5" width="14" height="14" rx="3"/><path d="M9 10l2 2-2 2m4 0h2M9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3"/>',
 arts:'<path d="M12 3a9 9 0 1 0 0 18h1a2.5 2.5 0 0 0 2-4c-1.2-1.4 0-3 1.5-3H18a3 3 0 0 0 3-3c0-4.5-4.5-8-9-8z"/><circle cx="7" cy="10" r="1"/><circle cx="10" cy="7" r="1"/><circle cx="15" cy="7.5" r="1"/><circle cx="6.5" cy="14.5" r="1"/>',
 humanities:'<path d="M12 6C9 3 5 3 2.5 4.5v15C6 18 9 18 12 21c3-3 6-3 9.5-1.5v-15C19 3 15 3 12 6zm0 0v15M6 8h2m-2 4h3m6-4h3m-3 4h3"/>',
 law:'<path d="M12 3v17m-5 1h10M5 7h14M5 7l-3 7h6zm14 0-3 7h6zM2 15c1 3 5 3 6 0m8 0c1 3 5 3 6 0"/><circle cx="12" cy="5" r="1.5"/>',
 languages:'<path d="M4 3h11a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H8l-5 4V5a2 2 0 0 1 1-2zM17 8h2a2 2 0 0 1 2 2v11l-4-3h-6a2 2 0 0 1-2-2M7 10l2-4 2 4M8 9h2"/>',
 business:'<path d="M3 20h18M5 16v-4h3v8m3-4V9h3v11m3-4V5h3v15M4 7l6-3 4 1 6-3"/>',
 practical:'<path d="M3 10l9-7 9 7M5 9v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V9M9 21v-7h6v7M10 8h4"/>',
 search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/>',
 moon:'<path d="M20.5 13A8.5 8.5 0 0 1 11 3.5 8.8 8.8 0 1 0 20.5 13z"/><path d="M17 3v4m-2-2h4"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
 menu:'<path d="M4 6h16M4 12h12M4 18h16"/>',
 close:'<path d="M6 6l12 12M18 6L6 18"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10v.1"/>',
 check:'<path d="M5 12l4.5 4.5L19 7"/>',
 'arrow-up-right':'<path d="M6 18L18 6M6 6h12v12"/>',
 'arrow-right':'<path d="M4 12h16m-6-6 6 6-6 6"/>',
 'arrow-left':'<path d="M20 12H4m6-6-6 6 6 6"/>',
 'chevron-down':'<path d="M6 9l6 6 6-6"/>',
 spark:'<path d="M12 2l2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5z"/>',
 orbit:'<circle cx="12" cy="12" r="5"/><path d="M8 3C3 3 0 8 5 14s14 10 16 5-4-13-9-15"/><circle cx="19" cy="7" r="2"/>',
 bridge:'<path d="M2 14c5-10 15-10 20 0M2 18h20M6 9v9m6-12v12m6-9v9"/>',
 refresh:'<path d="M20 7v5h-5M4 17v-5h5M5 7a8 8 0 0 1 13-2l2 3M4 16l2 3a8 8 0 0 0 13-2"/>',
 notebook:'<path d="M7 3h12a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM3 7h4m-4 5h4m-4 5h4M11 8h5m-5 4h5"/>',
 download:'<path d="M12 3v12m-4-4 4 4 4-4M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/>',
 upload:'<path d="M12 15V3M8 7l4-4 4 4M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/>',
 cloud:'<path d="M7 18H6A4 4 0 0 1 5 10a7 7 0 0 1 13-2 5 5 0 0 1 0 10h-1M9 18l2 2 4-5"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>'
};
function icon(name,extra=''){
 return `<svg class="ui-icon icon-${name} ${extra}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICON_PATHS[name]||ICON_PATHS.spark}</svg>`;
}
// Only interface controls are decorated; teaching material and notebook text stay literal.
const UI_GLYPHS={'▦':'library','⌘':'connections','◫':'compare','◇':'practice','♧':'saved','♡':'heart','♥':'heart','⌕':'search','☾':'moon','☀':'sun','☰':'menu','×':'close','↗':'arrow-up-right','→':'arrow-right','←':'arrow-left','✓':'check','↻':'refresh','✳':'spark','∑':'orbit','⤳':'bridge','¶':'notebook'};
const GLYPH_RE=/[▦⌘◫◇♧♡♥⌕☾☀☰×↗→←✓↻✳∑⤳¶]/g;
function decorateUI(root=document.body){
 if(!root||root.closest?.('svg,textarea,script,style'))return;
 const marks=[...(root.querySelectorAll?.('[data-icon]')||[])];if(root.matches?.('[data-icon]'))marks.unshift(root);
 for(const mark of marks){const name=mark.dataset.icon;mark.removeAttribute('data-icon');mark.innerHTML=icon(name);}
 const titled=[...(root.querySelectorAll?.('button[title]')||[])];if(root.matches?.('button[title]'))titled.unshift(root);
 for(const control of titled){control.dataset.tooltip=control.title;control.removeAttribute('title');}
 const summaries=[...(root.querySelectorAll?.('summary')||[])];if(root.matches?.('summary'))summaries.unshift(root);
 for(const summary of summaries)if(!summary.querySelector(':scope > svg')&&!summary.dataset.customChevron){summary.dataset.customChevron='true';summary.insertAdjacentHTML('afterbegin',icon('chevron-down','detail-chevron'));}
 const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);const targets=[];
 while(walker.nextNode()){
  const node=walker.currentNode,parent=node.parentElement;
  if(!parent||parent.closest('svg,textarea,script,style,.card-title,.saved-note-preview'))continue;
  if(!parent.closest('button,a,.empty-symbol,.art-asterisk,.art-chip,.map-line,.learned-badge,.result-row>span,.practice-aside>.serif,.page-subtitle,.connection-card .tags>span,.search-head>span,.search-result>span'))continue;
  GLYPH_RE.lastIndex=0;if(GLYPH_RE.test(node.textContent))targets.push(node);
 }
 for(const node of targets){
  const fragment=document.createDocumentFragment();let start=0;GLYPH_RE.lastIndex=0;
  for(const match of node.textContent.matchAll(GLYPH_RE)){
   fragment.append(document.createTextNode(node.textContent.slice(start,match.index)));
   const span=document.createElement('span');span.innerHTML=icon(UI_GLYPHS[match[0]],match[0]==='♥'?'filled':'');fragment.append(span.firstChild);start=match.index+match[0].length;
  }
  fragment.append(document.createTextNode(node.textContent.slice(start)));node.replaceWith(fragment);
 }
}
