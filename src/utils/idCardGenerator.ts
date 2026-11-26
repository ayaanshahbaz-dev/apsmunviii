// Generates clearly marked fictional SVG student ID cards as data URLs for the demo prototype.

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function generateDemoStudentCard(params: {
  fullName: string;
  studentId: string;
  institution: string;
  studentClass: string;
  accentColor?: string;
}): string {
  const accent = params.accentColor || '#465426';
  const initials = params.fullName
    .replace(/\[DEMO\]/gi, '')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="520" height="320" viewBox="0 0 520 320">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#FCF9F2"/>
        <stop offset="100%" stop-color="#EFE7D4"/>
      </linearGradient>
    </defs>
    <rect width="520" height="320" rx="14" fill="url(#bg)" stroke="#C9BC9E" stroke-width="2"/>
    <rect x="0" y="0" width="520" height="68" rx="14" fill="${accent}"/>
    <rect x="0" y="54" width="520" height="14" fill="${accent}"/>
    <rect x="0" y="68" width="520" height="4" fill="#B38C3D"/>

    <text x="24" y="30" font-family="Georgia, serif" font-size="16" font-weight="bold" fill="#FCF9F2">${escapeXml(params.institution.toUpperCase())}</text>
    <text x="24" y="51" font-family="Arial, sans-serif" font-size="11" letter-spacing="1.5" fill="#E8DFC8">STUDENT IDENTIFICATION CARD · ACADEMIC SESSION 2026</text>

    <rect x="24" y="92" width="110" height="134" rx="8" fill="#E3DAC4" stroke="#B38C3D" stroke-width="1.5"/>
    <circle cx="79" cy="140" r="24" fill="${accent}" opacity="0.22"/>
    <path d="M45 206 C45 178, 113 178, 113 206 Z" fill="${accent}" opacity="0.22"/>
    <text x="79" y="148" text-anchor="middle" font-family="Arial, sans-serif" font-size="22" font-weight="bold" fill="${accent}">${escapeXml(initials)}</text>
    <text x="79" y="218" text-anchor="middle" font-family="Arial, sans-serif" font-size="9" fill="#555C4C">SAMPLE PHOTO</text>

    <text x="156" y="114" font-family="Arial, sans-serif" font-size="10" fill="#6B705C" letter-spacing="1">STUDENT NAME</text>
    <text x="156" y="135" font-family="Arial, sans-serif" font-size="18" font-weight="bold" fill="#1E2317">${escapeXml(params.fullName)}</text>

    <text x="156" y="166" font-family="Arial, sans-serif" font-size="10" fill="#6B705C" letter-spacing="1">STUDENT ID NUMBER</text>
    <text x="156" y="187" font-family="Courier New, monospace" font-size="16" font-weight="bold" fill="#821D20">${escapeXml(params.studentId)}</text>

    <text x="156" y="216" font-family="Arial, sans-serif" font-size="10" fill="#6B705C" letter-spacing="1">CLASS / GRADE</text>
    <text x="156" y="235" font-family="Arial, sans-serif" font-size="14" font-weight="600" fill="#1E2317">${escapeXml(params.studentClass)}</text>

    <rect x="355" y="196" width="140" height="36" rx="4" fill="#FDF2F2" stroke="#821D20" stroke-dasharray="4 2"/>
    <text x="425" y="213" text-anchor="middle" font-family="Arial, sans-serif" font-size="9" font-weight="bold" fill="#821D20">FICTIONAL SAMPLE</text>
    <text x="425" y="225" text-anchor="middle" font-family="Arial, sans-serif" font-size="8" fill="#821D20">FOR DEMO ONLY</text>

    <line x1="24" y1="262" x2="496" y2="262" stroke="#D8CEB6" stroke-width="1"/>
    <text x="24" y="284" font-family="Arial, sans-serif" font-size="10" fill="#555C4C">Valid for institutional identification · Demo Prototype Record</text>
    <text x="496" y="284" text-anchor="end" font-family="Georgia, serif" font-size="11" font-style="italic" fill="#465426">Authorized Registrar (Sample)</text>

    <g transform="rotate(-16 260 160)" opacity="0.13">
      <text x="260" y="172" text-anchor="middle" font-family="Arial, sans-serif" font-size="40" font-weight="bold" fill="#821D20">DEMO SAMPLE</text>
    </g>
  </svg>`;

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

