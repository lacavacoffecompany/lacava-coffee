// Export quote: opens the visitor’s email app with the message written. Nothing is sent from this page.
const form = document.querySelector('form');
const draft = form.querySelector('.draft');
const done = form.querySelector('.done');
const write = () => {
  const d = new FormData(form);
  const amount = d.get('qty') ? `${d.get('qty')} ${d.get('unit')}` : '(amount)';
  draft.textContent = `Hello Lacava, I’d like an export quote for ${amount} of ${d.get('kind')}, delivered to ${d.get('to').trim() || '(country)'}. Please send me prices and terms.`;
};
form.addEventListener('input', () => { write(); done.textContent = ''; });
form.addEventListener('submit', (e) => {
  e.preventDefault();
  location.href = `mailto:joliva@calabashcompany.com?subject=${encodeURIComponent('Export quote request')}&body=${encodeURIComponent(draft.textContent)}`;
  done.textContent = 'Your email app should open. If it doesn’t, copy the message and email it to us.';
});
document.querySelector('#copy').addEventListener('click', async () => {
  if (!form.reportValidity()) return;
  try {
    await navigator.clipboard.writeText(draft.textContent);
    done.textContent = 'Copied. Now paste it in an email to joliva@calabashcompany.com.';
  } catch {
    getSelection().selectAllChildren(draft);
    done.textContent = 'We couldn’t copy it. The message is selected, so you can copy it yourself.';
  }
});
write();
