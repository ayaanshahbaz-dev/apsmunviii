import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowLeft, CheckCircle2, Search, Sparkles, Upload } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { generateDemoStudentCard } from '../utils/idCardGenerator';
import { StatusBadge } from '../components/StatusBadge';
import type { StudentRegistration } from '../types';

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_FILE_BYTES = 5 * 1024 * 1024;
const INSTITUTION = 'APS NMC';

export const PublicRegistrationPage: React.FC = () => {
  const { registrations, submitPublicRegistration } = useApp();

  const [mode, setMode] = useState<'register' | 'status'>('register');

  // Registration form state
  const [fullName, setFullName] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [studentClass, setStudentClass] = useState('');
  const [studentId, setStudentId] = useState('');
  const [cardImageUrl, setCardImageUrl] = useState('');
  const [cardFileName, setCardFileName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submittedReg, setSubmittedReg] = useState<StudentRegistration | null>(null);

  // Status lookup state
  const [lookupId, setLookupId] = useState('');
  const [lookupAttempted, setLookupAttempted] = useState(false);
  const [foundReg, setFoundReg] = useState<StudentRegistration | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    const file = e.target.files?.[0];
    if (!file) return;
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setError('Please upload a JPG, PNG, or WEBP image.');
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setError('Image must be under 5 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCardImageUrl(reader.result);
        setCardFileName(file.name);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleGenerateSampleCard = () => {
    setError(null);
    const sampleUrl = generateDemoStudentCard({
      fullName: fullName.trim() || 'Sample Student',
      studentId: studentId.trim() || 'NMC-2026-999',
      institution: INSTITUTION,
      studentClass: studentClass.trim() || 'Grade 11',
    });
    setCardImageUrl(sampleUrl);
    setCardFileName('demo_sample_card.svg');
  };

  const handleFillDuplicate = () => {
    setError(null);
    setFullName('Ayesha Rahman');
    setContactNumber('+92-311-0000399 (Demo)');
    setStudentClass('Grade 11');
    setStudentId('NMC-2026-101');
    setCardImageUrl(
      generateDemoStudentCard({
        fullName: 'Ayesha Rahman',
        studentId: 'NMC-2026-101',
        institution: INSTITUTION,
        studentClass: 'Grade 11',
        accentColor: '#821D20',
      })
    );
    setCardFileName('duplicate_test.svg');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!cardImageUrl) {
      setError('Please upload your student card or click "Use Demo Card".');
      return;
    }

    const result = submitPublicRegistration({
      fullName,
      studentId,
      institution: INSTITUTION,
      studentClass,
      contactNumber,
      cardImageUrl,
      cardFileName,
    });

    if (!result.ok) {
      setError(result.error || 'Duplicate Student ID.');
      return;
    }

    setSubmittedReg(result.registration || null);
  };

  const handleReset = () => {
    setFullName('');
    setContactNumber('');
    setStudentClass('');
    setStudentId('');
    setCardImageUrl('');
    setCardFileName('');
    setError(null);
    setSubmittedReg(null);
  };

  const handleStatusSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = lookupId.trim().toLowerCase();
    const match =
      registrations.find(
        (r) =>
          r.studentId.trim().toLowerCase() === q ||
          (r.registrationNumber && r.registrationNumber.trim().toLowerCase() === q)
      ) || null;
    setFoundReg(match);
    setLookupAttempted(true);
  };

  return (
    <div className="min-h-screen bg-[#F6F3EB] flex items-center justify-center p-5">
      <div className="w-full max-w-xl">
        <div className="flex items-center justify-between mb-4">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5E6458] hover:text-[#1C2118]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back
          </Link>
          <span className="text-[11px] font-semibold text-[#6F7568]">APS NMC Only · Demo</span>
        </div>

        <div className="bg-white rounded-2xl border border-[#E2DAC9] shadow-sm overflow-hidden">
          <div className="bg-[#222B15] px-6 py-5 border-b-2 border-[#B89242] flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <img
                src="/apsmun-logo.png"
                alt="APSMUN VIII"
                className="w-12 h-12 rounded-xl object-cover ring-1 ring-[#C9A457]/60"
              />
              <div>
                <h1 className="font-serif text-xl sm:text-2xl font-bold text-white">
                  Student Registration
                </h1>
                <p className="text-xs text-[#C7CEBC]">APS MUN VIII · APS NMC</p>
              </div>
            </div>

            {/* Clean Register / Check Status Switch */}
            <div className="inline-flex rounded-lg bg-white/10 p-1 text-xs">
              <button
                type="button"
                onClick={() => setMode('register')}
                className={`px-3 py-1.5 rounded-md font-semibold transition-colors cursor-pointer ${
                  mode === 'register' ? 'bg-white text-[#222B15]' : 'text-[#D6DBC9] hover:text-white'
                }`}
              >
                Register
              </button>
              <button
                type="button"
                onClick={() => setMode('status')}
                className={`px-3 py-1.5 rounded-md font-semibold transition-colors cursor-pointer ${
                  mode === 'status' ? 'bg-white text-[#222B15]' : 'text-[#D6DBC9] hover:text-white'
                }`}
              >
                Check Status
              </button>
            </div>
          </div>

          {mode === 'status' ? (
            <div className="p-6 sm:p-7 space-y-5">
              <form onSubmit={handleStatusSearch} className="flex gap-2">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-[#5E6458] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    required
                    value={lookupId}
                    onChange={(e) => setLookupId(e.target.value)}
                    placeholder="Enter Student ID (e.g. NMC-2026-101)"
                    className="w-full pl-9 pr-3 py-2.5 rounded-lg border border-[#D8CEB6] bg-[#FAF8F3] text-sm font-mono"
                  />
                </div>
                <button
                  type="submit"
                  className="px-4 py-2.5 rounded-lg bg-[#364620] hover:bg-[#222B15] text-white text-sm font-semibold cursor-pointer"
                >
                  Check
                </button>
              </form>

              <div className="flex flex-wrap gap-2 text-xs text-[#6F7568]">
                <span>Try demo IDs:</span>
                {['NMC-2026-101', 'NMC-2026-112', 'NMC-2026-140'].map((sample) => (
                  <button
                    key={sample}
                    type="button"
                    onClick={() => {
                      setLookupId(sample);
                      const m =
                        registrations.find(
                          (r) => r.studentId.toLowerCase() === sample.toLowerCase()
                        ) || null;
                      setFoundReg(m);
                      setLookupAttempted(true);
                    }}
                    className="font-mono text-[#364620] hover:underline cursor-pointer"
                  >
                    {sample}
                  </button>
                ))}
              </div>

              {lookupAttempted && !foundReg && (
                <div className="p-4 rounded-xl bg-[#FBF0F0] border border-[#8C2327]/25 text-xs text-[#8C2327]">
                  No registration found for <span className="font-mono font-bold">{lookupId}</span>.
                </div>
              )}

              {foundReg && (
                <div className="rounded-xl border border-[#E2DAC9] bg-[#FAF8F3] p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="font-serif text-lg font-bold text-[#1C2118]">
                        {foundReg.fullName}
                      </div>
                      <div className="text-xs text-[#5E6458]">
                        {foundReg.institution} · {foundReg.studentClass}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <StatusBadge status={foundReg.paymentStatus} />
                      <StatusBadge status={foundReg.status} />
                    </div>
                  </div>

                  {foundReg.status === 'Approved' && foundReg.registrationNumber && (
                    <div className="p-3.5 rounded-lg bg-[#EDF1E6] border border-[#364620]/25 flex items-center justify-between">
                      <span className="text-xs font-medium text-[#364620]">
                        Delegate Registration #
                      </span>
                      <span className="font-mono text-base font-bold text-[#222B15]">
                        {foundReg.registrationNumber}
                      </span>
                    </div>
                  )}

                  {foundReg.status === 'Pending' && foundReg.paymentStatus === 'Unpaid' && (
                    <div className="p-3.5 rounded-lg bg-[#FBF6E8] border border-[#B89242]/35 text-xs text-[#6F5219]">
                      Pay your fee offline at the <strong>APS NMC Finance Desk</strong> and show
                      Student ID <span className="font-mono font-bold">{foundReg.studentId}</span>{' '}
                      to get approved.
                    </div>
                  )}

                  {foundReg.status === 'Rejected' && foundReg.reviewNote && (
                    <div className="p-3.5 rounded-lg bg-[#FBF0F0] border border-[#8C2327]/25 text-xs text-[#8C2327]">
                      <strong>Reason:</strong> {foundReg.reviewNote}
                    </div>
                  )}

                  <div className="text-xs text-[#5E6458] flex justify-between pt-2 border-t border-[#E6DFCF]">
                    <span>
                      Student ID: <strong className="font-mono">{foundReg.studentId}</strong>
                    </span>
                    {foundReg.receiptNumber && (
                      <span>
                        Receipt: <strong className="font-mono">{foundReg.receiptNumber}</strong>
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>
          ) : submittedReg ? (
            <div className="p-7 text-center space-y-5">
              <CheckCircle2 className="w-12 h-12 mx-auto text-[#364620]" />
              <div>
                <h2 className="font-serif text-2xl font-bold text-[#1C2118]">
                  Registration Submitted
                </h2>
                <p className="text-sm text-[#5E6458] mt-1">
                  Status: <strong className="text-[#8F6E2A]">Pending Campus Payment</strong>
                </p>
              </div>
              <div className="bg-[#FBF6E8] rounded-xl border border-[#B89242]/35 px-4 py-3 text-xs text-[#6F5219]">
                <strong>Next step:</strong> Pay your fee offline at the APS NMC Finance Desk and
                show your Student ID (
                <span className="font-mono font-bold">{submittedReg.studentId}</span>) for approval.
              </div>
              <div className="bg-[#FAF8F3] rounded-xl border border-[#E6DFCF] p-4 text-left text-xs space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-[#5E6458]">Name</span>
                  <span className="font-semibold text-[#1C2118]">{submittedReg.fullName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#5E6458]">Student ID</span>
                  <span className="font-mono font-bold text-[#8C2327]">
                    {submittedReg.studentId}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#5E6458]">Campus</span>
                  <span className="font-semibold text-[#1C2118]">{submittedReg.institution}</span>
                </div>
              </div>
              <div className="flex justify-center gap-3">
                <button
                  onClick={handleReset}
                  className="px-4 py-2 rounded-lg bg-[#364620] text-white text-xs font-semibold cursor-pointer"
                >
                  New Registration
                </button>
                <Link
                  to="/login/finance"
                  className="px-4 py-2 rounded-lg border border-[#E2DAC9] text-xs font-semibold text-[#1C2118]"
                >
                  Finance Panel →
                </Link>
              </div>
            </div>
          ) : (
            <div className="p-6 sm:p-7 space-y-5">
              {error && (
                <div className="p-3 rounded-xl bg-[#FBF0F0] border border-[#8C2327]/30 flex items-start gap-2.5 text-xs text-[#8C2327]">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-[#3C4233] mb-1">
                      Full Name *
                    </label>
                    <input
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Full Name"
                      className="w-full px-3.5 py-2 rounded-lg border border-[#D8CEB6] bg-[#FAF8F3] text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#3C4233] mb-1">
                      Contact Number *
                    </label>
                    <input
                      required
                      value={contactNumber}
                      onChange={(e) => setContactNumber(e.target.value)}
                      placeholder="+92-300-0000000"
                      className="w-full px-3.5 py-2 rounded-lg border border-[#D8CEB6] bg-[#FAF8F3] text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#3C4233] mb-1">
                      Class *
                    </label>
                    <input
                      required
                      value={studentClass}
                      onChange={(e) => setStudentClass(e.target.value)}
                      placeholder="e.g. Grade 11"
                      className="w-full px-3.5 py-2 rounded-lg border border-[#D8CEB6] bg-[#FAF8F3] text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#3C4233] mb-1">
                      Campus
                    </label>
                    <input
                      value={INSTITUTION}
                      readOnly
                      className="w-full px-3.5 py-2 rounded-lg border border-[#E2DAC9] bg-[#EFE9DC] text-sm font-semibold text-[#364620] cursor-not-allowed"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-xs font-semibold text-[#3C4233]">Student ID *</label>
                      <button
                        type="button"
                        onClick={handleFillDuplicate}
                        className="text-[11px] font-semibold text-[#8C2327] hover:underline cursor-pointer"
                      >
                        Test Duplicate
                      </button>
                    </div>
                    <input
                      required
                      value={studentId}
                      onChange={(e) => setStudentId(e.target.value)}
                      placeholder="e.g. NMC-2026-225"
                      className="w-full px-3.5 py-2 rounded-lg border border-[#D8CEB6] bg-[#FAF8F3] text-sm font-mono"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-semibold text-[#3C4233]">
                      Student ID Card *
                    </label>
                    <button
                      type="button"
                      onClick={handleGenerateSampleCard}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#364620] hover:underline cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      Use Demo Card
                    </button>
                  </div>

                  <div className="border-2 border-dashed border-[#D8CEB6] rounded-xl bg-[#FAF8F3] p-4 text-center">
                    {cardImageUrl ? (
                      <div className="space-y-2">
                        <img
                          src={cardImageUrl}
                          alt="Card Preview"
                          className="max-h-44 mx-auto rounded-lg border border-[#E2DAC9]"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            setCardImageUrl('');
                            setCardFileName('');
                          }}
                          className="text-xs font-semibold text-[#8C2327] hover:underline cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                    ) : (
                      <label className="cursor-pointer block py-3">
                        <Upload className="w-6 h-6 mx-auto text-[#364620] mb-1.5" />
                        <div className="text-xs font-semibold text-[#1C2118]">
                          Upload Card Photo (JPG, PNG, WEBP)
                        </div>
                        <input
                          type="file"
                          accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                          onChange={handleFileChange}
                          className="hidden"
                        />
                      </label>
                    )}
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 rounded-lg bg-[#364620] hover:bg-[#222B15] text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  Submit Registration
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
