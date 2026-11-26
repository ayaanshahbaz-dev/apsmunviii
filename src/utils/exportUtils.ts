import type { StudentRegistration } from '../types';

function escapeCsvCell(value: string | number | undefined | null): string {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function downloadCsv(
  filename: string,
  headers: string[],
  rows: Array<Array<string | number | undefined | null>>
) {
  const lines = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((row) => row.map(escapeCsvCell).join(',')),
  ];
  const blob = new Blob([lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function printCampusReceipt(reg: StudentRegistration) {
  const win = window.open('', '_blank', 'width=680,height=760');
  if (!win) {
    window.alert('Please allow pop-ups in your browser to print the receipt.');
    return;
  }

  const origin = window.location.origin;
  const html = `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Receipt ${reg.receiptNumber || reg.studentId} — APS MUN VIII</title>
  <style>
    * { box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background: #F6F3EB;
      color: #1C2118;
      margin: 0;
      padding: 32px;
    }
    .receipt {
      max-width: 560px;
      margin: 0 auto;
      background: #FFFFFF;
      border: 1px solid #DCD4C2;
      border-top: 5px solid #222B15;
      border-radius: 12px;
      overflow: hidden;
    }
    .header {
      padding: 24px 28px;
      border-bottom: 1px solid #EAE3D3;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
    }
    .brand { display: flex; align-items: center; gap: 14px; }
    .brand img { width: 52px; height: 52px; border-radius: 10px; object-fit: cover; border: 1px solid #DCD4C2; }
    .brand h1 { margin: 0; font-size: 20px; color: #1C2118; }
    .brand p { margin: 2px 0 0; font-size: 12px; color: #5E6458; }
    .badge {
      padding: 6px 12px;
      border-radius: 999px;
      background: #EDF1E6;
      color: #222B15;
      font-size: 12px;
      font-weight: 700;
      letter-spacing: 0.04em;
    }
    .body { padding: 24px 28px; }
    .reg-box {
      background: #F6F3EB;
      border: 1px solid #E2DAC9;
      border-radius: 10px;
      padding: 14px 18px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;
    }
    .reg-box span { font-size: 12px; color: #5E6458; }
    .reg-box strong { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 18px; color: #222B15; }
    table { width: 100%; border-collapse: collapse; font-size: 13px; }
    td { padding: 10px 0; border-bottom: 1px solid #F0EAE0; }
    td.label { color: #5E6458; width: 42%; }
    td.val { font-weight: 600; text-align: right; color: #1C2118; }
    .mono { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; }
    .footer {
      padding: 18px 28px 24px;
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      font-size: 11px;
      color: #6F7568;
    }
    .sig { text-align: right; }
    .sig-line { width: 160px; border-top: 1px solid #9B9483; margin-bottom: 4px; }
    .actions { text-align: center; margin-top: 20px; }
    .btn {
      background: #222B15;
      color: #fff;
      border: none;
      padding: 10px 20px;
      border-radius: 8px;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
    }
    @media print {
      body { background: #fff; padding: 0; }
      .actions { display: none; }
      .receipt { border: 1px solid #ccc; }
    }
  </style>
</head>
<body>
  <div class="receipt">
    <div class="header">
      <div class="brand">
        <img src="${origin}/apsmun-logo.png" alt="APS MUN VIII" />
        <div>
          <h1>APS MUN VIII</h1>
          <p>Campus Fee Receipt &amp; Delegate Slip · APS NMC</p>
        </div>
      </div>
      <div class="badge">PAID · ${reg.status.toUpperCase()}</div>
    </div>

    <div class="body">
      <div class="reg-box">
        <span>Delegate Registration Number</span>
        <strong>${reg.registrationNumber || 'PENDING APPROVAL'}</strong>
      </div>

      <table>
        <tr><td class="label">Receipt Number</td><td class="val mono">${reg.receiptNumber || '—'}</td></tr>
        <tr><td class="label">Delegate Name</td><td class="val">${reg.fullName}</td></tr>
        <tr><td class="label">Student ID</td><td class="val mono">${reg.studentId}</td></tr>
        <tr><td class="label">Campus</td><td class="val">${reg.institution}</td></tr>
        <tr><td class="label">Class / Grade</td><td class="val">${reg.studentClass}</td></tr>
        <tr><td class="label">Payment Method</td><td class="val">Offline (APS NMC Finance Desk)</td></tr>
        <tr><td class="label">Collected / Verified At</td><td class="val mono">${reg.paidAt || reg.reviewedAt || reg.registrationDate}</td></tr>
        <tr><td class="label">Verified By</td><td class="val">${reg.reviewedBy || 'Finance & Registrations'}</td></tr>
      </table>
    </div>

    <div class="footer">
      <div>Demo Prototype Receipt · Fictional Sample Data</div>
      <div class="sig">
        <div class="sig-line"></div>
        <div>Finance &amp; Registrations Desk</div>
      </div>
    </div>
  </div>

  <div class="actions">
    <button class="btn" onclick="window.print()">Print / Save as PDF</button>
  </div>
</body>
</html>`;

  win.document.open();
  win.document.write(html);
  win.document.close();
}

