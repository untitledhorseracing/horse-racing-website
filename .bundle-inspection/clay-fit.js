/* clay-fit.js (optional) - stops 9-slice borders from overlapping on small elements.
   Caps each clay element's --clay-bw at half its width/height. Re-runs on resize and on new nodes.
   Add a selector to SEL (or put data-clay on the element) for every new clay component. */
(() => {
  const SEL = '[data-clay], .download-format-toggle, .download-format-option, .download-changelog-toggle, .download-format-menu, .download-changelog';
  const fit = el => {
    const w = el.offsetWidth, h = el.offsetHeight;
    if (!w || !h) return;                                   // hidden: the observer fires again when shown
    if (!el.dataset.clayBw) {
      const v = parseFloat(getComputedStyle(el).getPropertyValue('--clay-bw'));
      if (!v) return;
      el.dataset.clayBw = v;                                // remember the design value from CSS
    }
    el.style.setProperty('--clay-bw', Math.min(+el.dataset.clayBw, w / 2, h / 2) + 'px');
  };
  const ro = new ResizeObserver(entries => entries.forEach(e => fit(e.target)));
  const scan = root => root.querySelectorAll && root.querySelectorAll(SEL).forEach(el => {
    if (!el._clayFit) { el._clayFit = true; ro.observe(el); }
  });
  const start = () => {
    scan(document);
    new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => n.nodeType === 1 && (n.matches(SEL) && scan({ querySelectorAll: () => [n] }), scan(n)))))
      .observe(document.body, { childList: true, subtree: true });
  };
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', start) : start();
})();
