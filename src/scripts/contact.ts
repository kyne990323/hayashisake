import { get } from './shared';

const form = get<HTMLFormElement>('#inquiry');
const subject = get<HTMLInputElement>('#inquiry-subject');
const send = get<HTMLButtonElement>('#inquiry button[type=submit]');
const caption = send.querySelector('span')!;
const notice = get('#inquiry-status');
const direct = notice.querySelector<HTMLElement>('[data-club-email]')!;
const another = get<HTMLButtonElement>('#another-inquiry');

const fields = form.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('label input, textarea');
const about = new URLSearchParams(location.search).get('about');
if (about && !subject.value) subject.value = about.slice(0, subject.maxLength);

function report(message: string, success: boolean) {
  notice.querySelector('span')!.textContent = message;
  direct.hidden = success;
  another.hidden = !success;
  form.hidden = success;
  notice.hidden = false;
  notice.focus();
}

another.onclick = () => {
  notice.hidden = another.hidden = true;
  form.hidden = false;
  nameField.focus();
};

const nameField = get<HTMLInputElement>('#inquiry [name=name]');
const message = get<HTMLTextAreaElement>('#inquiry [name=message]');
for (const field of [nameField, message]) {
  field.oninput = () => field.setCustomValidity('');
}

form.onsubmit = async event => {
  event.preventDefault();
  if (send.disabled || form.hidden) return;
  for (const field of [nameField, message]) {
    if (!field.value.trim()) {
      field.setCustomValidity(field === nameField ? 'Please enter your name.' : 'Please enter a message.');
      field.reportValidity();
      return;
    }
  }
  const data = new FormData(form);
  if (data.get('_honey')) return;
  const endpoint = new URL(form.action);
  endpoint.pathname = '/ajax' + endpoint.pathname;
  notice.hidden = true;
  fields.forEach(field => field.readOnly = true);
  send.disabled = true;
  caption.textContent = 'Sending…';
  const controller = new AbortController();
  // The form service can take over a minute to acknowledge a submission.
  const waiting = window.setTimeout(() => {
    notice.querySelector('span')!.textContent = 'Still waiting for confirmation. Please keep this page open.';
    direct.hidden = true;
    notice.hidden = false;
  }, 12000);
  const timeout = window.setTimeout(() => controller.abort(), 105000);
  try {
    const response = await fetch(endpoint, {
      method: 'POST', body: data, credentials: 'omit',
      headers: { Accept: 'application/json' }, signal: controller.signal,
    });
    if (!response.ok) throw new Error('Form service unavailable');
    const result = await response.json();
    if (/activat|confirm your email/i.test(result.message ?? '')) {
      report('Email delivery is awaiting activation. You can reach me directly at', false);
    } else if (result.success === true || result.success === 'true') {
      form.reset();
      report('Thank you. Your message has been submitted.', true);
    } else {
      throw new Error('Submission declined');
    }
  } catch {
    report('I couldn’t confirm delivery. Your message is still here. You can email me at', false);
  } finally {
    window.clearTimeout(waiting);
    window.clearTimeout(timeout);
    fields.forEach(field => field.readOnly = false);
    send.disabled = false;
    caption.textContent = 'Send message';
  }
};
