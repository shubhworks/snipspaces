/**
 * The Contact page: choose a reason, write, send. What was typed is never cleared unless it was
 * sent; when sending fails, the same message can go out through the visitor's mail program.
 */
/** An element the page is built with, checked to be the kind the script expects. */
function must<E extends Element>(
  kind: new () => E,
  selector: string,
  within: ParentNode = document,
): E {
  const found = within.querySelector(selector);
  if (!(found instanceof kind)) throw new Error(`The contact page lost "${selector}".`);
  return found;
}

const panel = must(HTMLElement, '[data-contact]');
const form = must(HTMLFormElement, 'form', panel);
const sent = must(HTMLElement, '[data-sent]', panel);
const failed = must(HTMLElement, '[data-failed]', form);
const send = must(HTMLButtonElement, '[type="submit"]', form);
const sendLabel = must(HTMLElement, '[data-send-label]', send);
const message = must(HTMLTextAreaElement, 'textarea', form);
const subject = must(HTMLInputElement, '[name="subject"]', form);
const topics = [...document.querySelectorAll<HTMLButtonElement>('button[data-topic]')];
const { csrfHeader = '', csrfValue = '', email: owner = '' } = form.dataset;
let topic: HTMLButtonElement | undefined;

function choose(button: HTMLButtonElement) {
  topic = button;
  for (const other of topics) other.setAttribute('aria-pressed', String(other === button));
  const heading = button.dataset.heading ?? '';
  form.setAttribute('aria-label', heading);
  must(HTMLElement, '[data-form-heading]', form).textContent = heading;
  message.placeholder = button.dataset.prompt ?? '';
  panel.hidden = false;
  form.hidden = false;
  sent.hidden = true;
  // The cursor goes to the first box still empty.
  const boxes = form.querySelectorAll<HTMLInputElement>('input[required], textarea');
  [...boxes].find((box) => box.value === '')?.focus();
  form.scrollIntoView({ block: 'nearest' });
}

/** The server's own words for what went wrong. */
async function reasonFrom(response: Response): Promise<string> {
  const body = (await response.json().catch(() => null)) as { message?: unknown } | null;
  return typeof body?.message === 'string'
    ? body.message
    : `Request failed with status ${String(response.status)}.`;
}

async function submit() {
  if (send.disabled || !topic) return;
  send.disabled = true;
  sendLabel.textContent = 'Sending…';
  failed.hidden = true;
  const values = Object.fromEntries(new FormData(form)) as Record<string, string>;
  let reason = '';
  try {
    const response = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', [csrfHeader]: csrfValue },
      cache: 'no-store',
      body: JSON.stringify({ topic: topic.dataset.topic, ...values }),
    });
    if (!response.ok) reason = await reasonFrom(response);
  } catch {
    reason = 'Could not reach the SnipSpaces server. Check your connection.';
  }
  send.disabled = false;
  sendLabel.textContent = 'Send message';

  if (reason === '') {
    must(HTMLElement, '[data-sent-to]', sent).textContent = values.email ?? '';
    subject.value = '';
    message.value = '';
    form.hidden = true;
    sent.hidden = false;
    return;
  }
  const title = `SnipSpaces: ${topic.dataset.label ?? ''}: ${subject.value}`;
  must(HTMLAnchorElement, '[data-mailto]', failed).href =
    `mailto:${owner}?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(message.value)}`;
  must(HTMLElement, '[data-reason]', failed).textContent = reason;
  failed.hidden = false;
}

for (const button of topics) button.addEventListener('click', () => choose(button));
form.addEventListener('submit', (event) => {
  event.preventDefault();
  void submit();
});
must(HTMLElement, '[data-again]', sent).addEventListener('click', () => {
  sent.hidden = true;
  form.hidden = false;
});
must(HTMLElement, '[data-copy-message]', failed).addEventListener('click', () => {
  void navigator.clipboard.writeText(message.value);
});

/* Copy the email address, and say whether that worked. */
const copy = must(HTMLButtonElement, '[data-copy-email]');
const copyLabel = must(HTMLElement, '[data-copy-label]', copy);
const copyStatus = must(HTMLElement, '[data-copy-status]');
let timer = 0;

copy.addEventListener('click', () => {
  const address = copy.dataset.copyEmail ?? '';
  const say = (label: string, status: string, shown: boolean) => {
    copyLabel.textContent = label;
    copyStatus.textContent = status;
    copyStatus.className = shown ? 'basis-full text-[#ff7b72]' : 'sr-only';
    clearTimeout(timer);
    timer = window.setTimeout(() => {
      copyLabel.textContent = 'Copy address';
      copyStatus.textContent = '';
    }, 2500);
  };
  navigator.clipboard.writeText(address).then(
    () => say('Copied', 'Email address copied.', false),
    () => say('Copy address', `Could not copy. The address is ${address}.`, true),
  );
});
