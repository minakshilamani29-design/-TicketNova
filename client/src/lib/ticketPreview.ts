import type { Booking } from '../types';
import { currency, formatDate } from './format';

const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[ch] || ch);

/**
 * Generates a self-contained, downloadable HTML ticket preview.
 * Clearly marked as simulated preview inventory — never a genuine travel or entry pass.
 */
export function buildTicketPreviewHtml(booking: Booking): string {
  const rows = [
    ['Booking reference', booking.reference],
    ['Category', booking.category.toUpperCase()],
    ['Title', booking.itemTitle],
    ['Subtitle', booking.subtitle],
    ['Date', formatDate(booking.date)],
    ['Time', booking.time],
    ['Route / Venue', booking.routeOrVenue],
    ['Seat(s)', booking.seats.length ? booking.seats.join(', ') : '—'],
    ['Passengers', booking.passengers.map((p) => p.name).join(', ')],
    ['Status', booking.status],
    ['Amount (simulated)', currency(booking.total)],
  ];

  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>${escapeHtml(booking.reference)} · TicketNova Preview</title>
<style>
  body{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;background:#0b102b;color:#f8fafc;margin:0;padding:32px}
  .card{max-width:640px;margin:auto;background:#111834;border:1px solid rgba(139,92,246,.35);border-radius:24px;overflow:hidden;box-shadow:0 24px 60px rgba(0,0,0,.4)}
  .head{padding:24px 28px;background:linear-gradient(120deg,#5b21b6,#0e7490);display:flex;justify-content:space-between;align-items:center}
  .brand{font-size:20px;font-weight:800;letter-spacing:-.02em}.badge{font-size:10px;letter-spacing:.16em;text-transform:uppercase;border:1px solid rgba(255,255,255,.4);padding:6px 10px;border-radius:999px}
  .body{padding:28px}.title{font-size:22px;font-weight:800;margin:0 0 4px}
  .grid{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-top:24px}
  .label{font-size:10px;text-transform:uppercase;letter-spacing:.14em;color:#94a3b8;margin-bottom:4px}
  .value{font-size:14px;font-weight:600;color:#f8fafc;margin:0}
  .wide{grid-column:1/-1}.ref{font-family:ui-monospace,monospace;font-size:18px;color:#67e8f9;font-weight:800}
  .warn{margin-top:28px;padding:14px 16px;border-radius:14px;background:rgba(245,158,11,.12);border:1px solid rgba(245,158,11,.35);color:#fcd34d;font-size:12px;line-height:1.6}
  @media print{body{background:#fff;color:#0f172a}.card{border-color:#cbd5e1;box-shadow:none}.value{color:#0f172a}.label{color:#475569}.ref{color:#6d28d9}}
</style></head><body>
<div class="card">
  <div class="head"><div class="brand">Ticket<span style="color:#67e8f9">Nova</span></div><div class="badge">Preview · Not valid for entry</div></div>
  <div class="body">
    <p class="title">${escapeHtml(booking.itemTitle)}</p>
    <p style="color:#94a3b8;margin:0;font-size:13px">${escapeHtml(booking.subtitle)}</p>
    <div class="grid">
      ${rows.map(([label, value]) => `<div class="${['Booking reference', 'Route / Venue', 'Passengers'].includes(label) ? 'wide' : ''}"><div class="label">${escapeHtml(label)}</div><p class="value ${label === 'Booking reference' ? 'ref' : ''}">${escapeHtml(String(value))}</p></div>`).join('')}
    </div>
    <div class="warn"><strong>SIMULATED PREVIEW ONLY.</strong> This document is not a genuine ticket, boarding pass or proof of payment. TicketNova preview inventory, fares, availability and QR codes are for demonstration purposes. No real money was charged and no provider reservation was made. Live payments are disabled until merchant approval.</div>
  </div>
</div></body></html>`;
}

export function downloadTicketPreview(booking: Booking): void {
  const html = buildTicketPreviewHtml(booking);
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `TicketNova-Preview-${booking.reference}.html`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
