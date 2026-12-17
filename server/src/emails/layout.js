/** Layout of every email. Email apps need tables and inline styles. */
const COLORS = { navy: '#2c3e50', primary: '#1A7BBD', green: '#388E3C', text: '#333333', muted: '#6b7280', line: '#e5e7eb', panel: '#f8f9fa' };

const escapeHtml = (value) =>
  String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

/** "9820122088" → "+91 98201 22088" */
export const formatPhone = (n) => (/^\d{10}$/.test(n) ? `+91 ${n.slice(0, 5)} ${n.slice(5)}` : n);

const multiline = (value) => escapeHtml(value).replace(/\r?\n/g, '<br>');

const referenceBox = ({ label, value }) => `
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 24px">
    <tr><td align="center" style="background:${COLORS.panel};border:1px solid ${COLORS.line};border-left:4px solid ${COLORS.green};border-radius:6px;padding:16px">
      <div style="font-size:13px;color:${COLORS.muted};margin-bottom:4px">${escapeHtml(label)}</div>
      <div style="font-size:22px;font-weight:bold;color:${COLORS.navy};letter-spacing:.5px">${escapeHtml(value)}</div>
    </td></tr>
  </table>`;

const detailTable = ({ title, rows }) => `
  <div style="font-size:15px;font-weight:bold;color:${COLORS.primary};margin:0 0 8px">${escapeHtml(title)}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid ${COLORS.line};margin:0 0 24px">
    ${rows
      .map(
        ([label, value]) => `<tr>
      <td valign="top" style="padding:9px 12px 9px 0;width:38%;font-size:14px;color:${COLORS.muted};border-bottom:1px solid ${COLORS.line}">${escapeHtml(label)}</td>
      <td valign="top" style="padding:9px 0;font-size:14px;color:${COLORS.text};border-bottom:1px solid ${COLORS.line};word-break:break-word">${multiline(value)}</td>
    </tr>`,
      )
      .join('')}
  </table>`;

/** content = { heading, greeting, intro[], reference?, tables[], outro[] } */
export function renderEmail(business, content) {
  const tables = content.tables
    .map((t) => ({ ...t, rows: t.rows.filter(([, value]) => value) }))
    .filter((t) => t.rows.length);
  const paragraph = (text) => `<p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:${COLORS.text}">${multiline(text)}</p>`;
  const logo = /^https:\/\//.test(business.logo?.url ?? '')
    ? `<img src="${escapeHtml(business.logo.url)}" alt="${escapeHtml(business.businessName)}" height="48" style="display:block;margin:0 auto;height:48px;width:auto;border:0">`
    : `<span style="font-size:22px;font-weight:bold;color:${COLORS.navy}">${escapeHtml(business.businessName)}</span>`;

  const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(content.heading)}</title></head>
<body style="margin:0;padding:0;background:#eef2f5;font-family:'Open Sans',Arial,Helvetica,sans-serif">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#eef2f5;padding:24px 12px"><tr><td align="center">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background:#ffffff;border-radius:8px;overflow:hidden">
  <tr><td align="center" style="padding:20px 24px;border-bottom:1px solid ${COLORS.line}">${logo}</td></tr>
  <tr><td align="center" style="background:${COLORS.navy};padding:20px 24px;color:#ffffff;font-size:20px;font-weight:bold">${escapeHtml(content.heading)}</td></tr>
  <tr><td style="padding:28px 24px 12px">
    ${paragraph(content.greeting)}
    ${content.intro.map(paragraph).join('')}
    ${content.reference ? referenceBox(content.reference) : ''}
    ${tables.map(detailTable).join('')}
    ${content.outro.map(paragraph).join('')}
  </td></tr>
  <tr><td style="background:${COLORS.panel};padding:18px 24px;font-size:13px;line-height:1.6;color:${COLORS.muted};border-top:1px solid ${COLORS.line}">
    <strong style="color:${COLORS.navy}">${escapeHtml(business.businessName)}</strong><br>
    ${business.address ? `${escapeHtml(business.address)}<br>` : ''}
    ${business.contactNumber ? `Contact Number: ${escapeHtml(formatPhone(business.contactNumber))}<br>` : ''}
    ${business.email ? `Email: <a href="mailto:${escapeHtml(business.email)}" style="color:${COLORS.primary}">${escapeHtml(business.email)}</a>` : ''}
  </td></tr>
</table></td></tr></table></body></html>`;

  const text = [
    content.heading,
    '',
    content.greeting,
    '',
    ...content.intro.flatMap((p) => [p, '']),
    ...(content.reference ? [`${content.reference.label}: ${content.reference.value}`, ''] : []),
    ...tables.flatMap((t) => [t.title, ...t.rows.map(([l, v]) => `${l}: ${v}`), '']),
    ...content.outro.flatMap((p) => [p, '']),
    business.businessName,
    business.address,
    business.contactNumber && `Contact Number: ${formatPhone(business.contactNumber)}`,
    business.email && `Email: ${business.email}`,
  ]
    .filter((line) => line !== undefined && line !== null && line !== false)
    .join('\n');

  return { html, text };
}
