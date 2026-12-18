(function () {
  function closeAllHelp(exceptId) {
    document.querySelectorAll('[data-help-target]').forEach((btn) => {
      const targetId = btn.getAttribute('data-help-target');
      if (targetId && targetId !== exceptId) {
        btn.setAttribute('aria-expanded', 'false');
        const box = document.getElementById(targetId);
        if (box) box.classList.add('hidden');
      }
    });
  }

  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-help-target]');
    if (btn) {
      e.preventDefault();
      e.stopPropagation();
      const targetId = btn.getAttribute('data-help-target');
      const box = targetId ? document.getElementById(targetId) : null;
      if (!box) return;
      const willOpen = box.classList.contains('hidden');
      closeAllHelp(willOpen ? targetId : null);
      box.classList.toggle('hidden', !willOpen);
      btn.setAttribute('aria-expanded', String(willOpen));
      return;
    }

    if (!e.target.closest('.info-help-box')) {
      closeAllHelp(null);
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeAllHelp(null);
  });
})();
