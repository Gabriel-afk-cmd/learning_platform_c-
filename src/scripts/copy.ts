/** «Kopieren» an jedem Codeblock */
for (const pre of document.querySelectorAll<HTMLElement>('pre.astro-code')) {
  const box = document.createElement('div');
  box.className = 'codebox';
  pre.replaceWith(box);
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = 'Kopieren';
  b.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(pre.textContent ?? ''); b.textContent = 'Kopiert'; }
    catch { getSelection()?.selectAllChildren(pre); b.textContent = 'Markiert, drück Ctrl+C'; }
    setTimeout(() => { b.textContent = 'Kopieren'; }, 2000);
  });
  box.append(pre, b);
}
