/*
 * Engage form block. Authoring table:
 *   row 1: action | /engage-the-pride-requests   (spreadsheet that receives submissions)
 *   rows 2+: label | type (text|email|select|textarea) | options or placeholder | required (yes/no)
 * Submits JSON { data: [{ name, value }] } to the sheet's "incoming" tab.
 */
function slug(s) { return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''); }

export default function decorate(block) {
  const rows = [...block.children].map((r) => [...r.children].map((c) => c.textContent.trim()));
  const action = (rows.shift() || [])[1] || '/engage-the-pride-requests';
  const form = document.createElement('form');
  rows.forEach(([label, type, extra, req]) => {
    const wrap = document.createElement('label');
    wrap.textContent = label;
    let field;
    if (type === 'select') {
      field = document.createElement('select');
      (extra || '').split(',').map((o) => o.trim()).filter(Boolean).forEach((o) => {
        const opt = document.createElement('option');
        opt.value = o;
        opt.textContent = o;
        field.append(opt);
      });
    } else if (type === 'textarea') {
      field = document.createElement('textarea');
      field.rows = 5;
      field.placeholder = extra || '';
    } else {
      field = document.createElement('input');
      field.type = type || 'text';
      field.placeholder = extra || '';
    }
    field.name = slug(label);
    field.required = /^y/i.test(req || '');
    wrap.append(field);
    form.append(wrap);
  });
  const submit = document.createElement('button');
  submit.type = 'submit';
  submit.textContent = 'Deploy the Pride';
  const msg = document.createElement('p');
  msg.className = 'form-message';
  msg.setAttribute('role', 'status');
  form.append(submit, msg);

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    submit.disabled = true;
    msg.className = 'form-message';
    const data = [...new FormData(form).entries()].map(([name, value]) => ({ name, value }));
    data.push({ name: 'timestamp', value: new Date().toISOString() });
    try {
      const resp = await fetch(action, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ data }),
      });
      if (!resp.ok) throw new Error(resp.status);
      form.reset();
      msg.textContent = 'Request received. The Pride is already on the prowl. Expect a briefing shortly.';
    } catch (err) {
      msg.className = 'form-message error';
      msg.textContent = 'Cat-astrophe! The request did not go through. Please try again.';
    }
    submit.disabled = false;
  });

  block.textContent = '';
  block.append(form);
}
