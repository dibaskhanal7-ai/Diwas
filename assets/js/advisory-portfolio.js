for (const link of document.querySelectorAll('.advisory-drawer a[href^="#"]')) {
  link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const destination = document.getElementById(link.hash.slice(1));
    if (!destination) return;
    event.preventDefault();
    if (location.hash !== link.hash) history.pushState(null, '', link.hash);
    requestAnimationFrame(() => destination.scrollIntoView({
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    }));
  });
}

for (const link of document.querySelectorAll('[data-advisory-reader]')) {
  const dialog = document.getElementById(link.dataset.advisoryReader);
  link.addEventListener('click', event => {
    if (!dialog || typeof dialog.showModal !== 'function' || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    dialog.showModal();
  });
}
const scope = document.querySelector('#advisory-project-scope');
const booking = document.querySelector('#advisory-book-link');
if (scope && booking) {
  const address = booking.href.split('?')[0];
  const fields = scope.closest('.advisory-request-fields');
  const context = fields.querySelector('#advisory-context');
  const availability = fields.querySelector('#advisory-availability');
  const cards = document.querySelectorAll('[data-service]');
  const update = () => {
    const topic = scope.value ? scope.selectedOptions[0].textContent : '';
    const subject = topic ? '15-minute discovery call | ' + topic : '15-minute discovery call';
    const body = [
      'Hi Diwas,',
      '',
      'I would like to request a 15-minute discovery call.',
      '',
      'Project scope: ' + topic,
      'Project context: ' + context.value.trim(),
      'Preferred times and time zone: ' + availability.value.trim(),
    ].join('\r\n');
    booking.href = address + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    for (const card of cards) card.toggleAttribute('data-selected', card.dataset.service === scope.value);
  };
  scope.addEventListener('change', update);
  fields.addEventListener('input', update);
  for (const link of document.querySelectorAll('[data-advisory-scope]')) {
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      scope.value = link.dataset.advisoryScope;
      update();
      requestAnimationFrame(() => scope.focus({ preventScroll: true }));
    });
  }
  fields.hidden = false;
  update();
}

if (document.getElementById('home')) {
  const followMovedSection = () => {
    if (location.hash === '#services' || location.hash === '#advisory-booking') {
      location.replace(new URL('advisory.html' + location.hash, location.href));
    }
  };
  followMovedSection();
  addEventListener('hashchange', followMovedSection);
}
const signup = document.querySelector('#advisory-newsletter');
signup?.addEventListener('submit', async event => {
  event.preventDefault();
  const button = signup.querySelector('button');
  const status = signup.querySelector('[role=status]');
  button.disabled = true;
  status.textContent = 'Submitting…';
  try {
    const result = await fetch(signup.action, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: signup.elements.email.value.trim(), website: signup.elements.website.value }),
      signal: AbortSignal.timeout(10000),
    });
    if (!result.ok) throw new Error();
    signup.reset();
    status.textContent = 'Check your email for a confirmation link.';
  } catch {
    status.textContent = 'Signup is currently unavailable. Please try again later.';
  } finally {
    button.disabled = false;
  }
});
