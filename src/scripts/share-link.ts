// A [data-share] button shares the address in data-share-url: the share sheet on phones, and a
// copy to the clipboard everywhere else.
document.querySelectorAll<HTMLButtonElement>('[data-share]').forEach((button) => {
  const label = button.textContent;
  let timer = 0;
  button.addEventListener('click', async () => {
    const link = button.dataset.shareUrl!;
    if (navigator.share && window.matchMedia('(pointer: coarse)').matches) {
      await navigator.share({ url: link }).catch(() => {}); // closed without sharing
      return;
    }
    try {
      await navigator.clipboard.writeText(link);
      button.textContent = 'Link copied';
      clearTimeout(timer);
      timer = window.setTimeout(() => (button.textContent = label), 2000);
    } catch {
      window.prompt('Copy this link', link);
    }
  });
});

export {};
