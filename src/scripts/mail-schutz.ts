// Imprint: address and email are stored reversed in the HTML so harvesting bots get
// nothing usable; CSS shows them the right way round. The mailto link is only built
// when a person points at or focuses the link.
for (const a of document.querySelectorAll<HTMLAnchorElement>("a.mail-schutz")) {
  const build = () => { if (!a.href) a.href = "mailto:" + [...(a.dataset.m ?? "")].reverse().join(""); };
  a.addEventListener("pointerenter", build);
  a.addEventListener("focus", build);
  a.addEventListener("touchstart", build, { passive: true });
  a.tabIndex = 0;
}
