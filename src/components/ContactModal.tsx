import React, { useEffect, useState } from 'react';
import {
  X,
  Copy,
  Check,
  Mail,
  Send,
  Phone,
  Linkedin,
  ExternalLink,
  Loader2,
} from 'lucide-react';
import { PORTFOLIO_DATA } from '../data/portfolio';

interface ContactModalProps {
  open: boolean;
  onClose: () => void;
}

type DeliveryStatus = 'idle' | 'sending' | 'sent' | 'mailto_ready' | 'error';

const WEB3FORMS_KEY = (import.meta.env.VITE_WEB3FORMS_ACCESS_KEY as string | undefined)?.trim();
const FORMSPREE_ENDPOINT = (import.meta.env.VITE_FORMSPREE_ENDPOINT as string | undefined)?.trim();

export const ContactModal: React.FC<ContactModalProps> = ({ open, onClose }) => {
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedMsg, setCopiedMsg] = useState(false);
  const [senderName, setSenderName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<DeliveryStatus>('idle');
  const [errorDetail, setErrorDetail] = useState('');

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) {
      setStatus('idle');
      setErrorDetail('');
    }
  }, [open]);

  if (!open) return null;

  const subjectText = senderName.trim()
    ? `Portfolio Inquiry from ${senderName.trim()}`
    : 'Portfolio Inquiry for Mohanish Gunda';

  const bodyLines = [
    message.trim(),
    '',
    '---',
    `From: ${senderName.trim() || 'Visitor'}`,
    `Reply-To: ${senderEmail.trim() || 'Not provided'}`,
  ].join('\n');

  const mailtoUrl = `mailto:${PORTFOLIO_DATA.profile.email}?subject=${encodeURIComponent(
    subjectText
  )}&body=${encodeURIComponent(bodyLines)}`;

  const gmailComposeUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
    PORTFOLIO_DATA.profile.email
  )}&su=${encodeURIComponent(subjectText)}&body=${encodeURIComponent(bodyLines)}`;

  const hasApiRelay = Boolean(WEB3FORMS_KEY || FORMSPREE_ENDPOINT);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PORTFOLIO_DATA.profile.email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      setCopiedEmail(false);
    }
  };

  const handleCopyMessage = async () => {
    try {
      await navigator.clipboard.writeText(
        `To: ${PORTFOLIO_DATA.profile.email}\nSubject: ${subjectText}\n\n${bodyLines}`
      );
      setCopiedMsg(true);
      window.setTimeout(() => setCopiedMsg(false), 2000);
    } catch {
      setCopiedMsg(false);
    }
  };

  const launchMailto = () => {
    const anchor = document.createElement('a');
    anchor.href = mailtoUrl;
    anchor.style.display = 'none';
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorDetail('');

    // 1. Real Email Service API (Web3Forms or Formspree when configured)
    if (WEB3FORMS_KEY) {
      setStatus('sending');
      try {
        const res = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({
            access_key: WEB3FORMS_KEY,
            subject: subjectText,
            from_name: senderName.trim(),
            name: senderName.trim(),
            email: senderEmail.trim(),
            message: message.trim(),
          }),
        });
        const data = await res.json();
        if (res.ok && data?.success) {
          setStatus('sent');
          setSenderName('');
          setSenderEmail('');
          setMessage('');
        } else {
          setStatus('error');
          setErrorDetail(data?.message || 'Email service rejected the request.');
        }
      } catch {
        setStatus('error');
        setErrorDetail('Network error reaching email service. Use Gmail or Mail App below.');
      }
      return;
    }

    if (FORMSPREE_ENDPOINT) {
      setStatus('sending');
      try {
        const res = await fetch(FORMSPREE_ENDPOINT, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({
            name: senderName.trim(),
            email: senderEmail.trim(),
            message: message.trim(),
            _subject: subjectText,
          }),
        });
        if (res.ok) {
          setStatus('sent');
          setSenderName('');
          setSenderEmail('');
          setMessage('');
        } else {
          setStatus('error');
          setErrorDetail('Formspree returned an error. Use Gmail or Mail App below.');
        }
      } catch {
        setStatus('error');
        setErrorDetail('Network error reaching Formspree. Use Gmail or Mail App below.');
      }
      return;
    }

    // 2. Reliable Direct mailto + Gmail Web Compose integration
    launchMailto();
    setStatus('mailto_ready');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Contact Mohanish Gunda"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 px-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md overflow-hidden rounded-2xl border border-black/15 dark:border-white/15 bg-white dark:bg-[#111111] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="font-serif text-3xl text-neutral-950 dark:text-white">
              Let&apos;s Talk
            </h2>
            <p className="mt-1 text-xs text-neutral-600 dark:text-neutral-400">
              Route your message straight to{' '}
              <span className="font-mono text-neutral-800 dark:text-neutral-200">
                {PORTFOLIO_DATA.profile.email}
              </span>
              .
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close contact dialog"
            className="rounded-lg border border-black/10 dark:border-white/10 p-1.5 text-neutral-500 hover:text-neutral-950 dark:hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Direct Email + 1-click Copy + Gmail Web Compose */}
        <div className="mt-4 flex items-center justify-between gap-2 rounded-xl border border-black/10 dark:border-white/10 bg-neutral-50 dark:bg-[#161616] px-3.5 py-2.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <Mail className="h-4 w-4 shrink-0 text-neutral-500 dark:text-neutral-400" />
            <span className="truncate font-mono text-xs text-neutral-900 dark:text-neutral-100">
              {PORTFOLIO_DATA.profile.email}
            </span>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleCopyEmail}
              className="inline-flex items-center gap-1 rounded-lg border border-black/12 dark:border-white/15 bg-white dark:bg-[#111111] px-2.5 py-1 font-mono text-[11px] font-medium text-neutral-800 dark:text-neutral-200 hover:border-black/30 dark:hover:border-white/30 cursor-pointer"
            >
              {copiedEmail ? (
                <>
                  <Check className="h-3 w-3 text-emerald-500" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3" />
                  Copy
                </>
              )}
            </button>
            <a
              href={gmailComposeUrl}
              target="_blank"
              rel="noopener noreferrer"
              title="Compose directly in Gmail"
              className="inline-flex items-center gap-1 rounded-lg border border-black/12 dark:border-white/15 bg-white dark:bg-[#111111] px-2.5 py-1 font-mono text-[11px] font-medium text-neutral-800 dark:text-neutral-200 hover:border-black/30 dark:hover:border-white/30"
            >
              Gmail
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>

        {/* Quick Links: Phone & LinkedIn */}
        <div className="mt-2.5 grid grid-cols-2 gap-2.5">
          <a
            href={`tel:${PORTFOLIO_DATA.profile.phone}`}
            className="flex items-center gap-2 rounded-xl border border-black/10 dark:border-white/10 bg-neutral-50 dark:bg-[#161616] px-3 py-2 font-mono text-[11px] text-neutral-700 dark:text-neutral-300 hover:border-black/25 dark:hover:border-white/25"
          >
            <Phone className="h-3.5 w-3.5 text-neutral-500" />
            <span className="truncate">{PORTFOLIO_DATA.profile.phone}</span>
          </a>
          <a
            href={PORTFOLIO_DATA.profile.linkedinUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 rounded-xl border border-black/10 dark:border-white/10 bg-neutral-50 dark:bg-[#161616] px-3 py-2 font-mono text-[11px] text-neutral-700 dark:text-neutral-300 hover:border-black/25 dark:hover:border-white/25"
          >
            <Linkedin className="h-3.5 w-3.5 text-neutral-500" />
            <span className="truncate">in/mohanishgunda</span>
          </a>
        </div>

        {/* Compose Form */}
        <form onSubmit={handleSubmit} className="mt-5 space-y-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="contact-name"
                className="block font-mono text-[10px] tracking-wider text-neutral-500"
              >
                YOUR NAME
              </label>
              <input
                id="contact-name"
                type="text"
                required
                value={senderName}
                onChange={(e) => setSenderName(e.target.value)}
                placeholder="Alex"
                className="mt-1 w-full rounded-lg border border-black/12 dark:border-white/12 bg-neutral-50 dark:bg-[#161616] px-3 py-2 text-xs text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:border-black/40 dark:focus:border-white/40 focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="contact-email"
                className="block font-mono text-[10px] tracking-wider text-neutral-500"
              >
                YOUR EMAIL
              </label>
              <input
                id="contact-email"
                type="email"
                required
                value={senderEmail}
                onChange={(e) => setSenderEmail(e.target.value)}
                placeholder="alex@company.com"
                className="mt-1 w-full rounded-lg border border-black/12 dark:border-white/12 bg-neutral-50 dark:bg-[#161616] px-3 py-2 text-xs text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:border-black/40 dark:focus:border-white/40 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="contact-message"
              className="block font-mono text-[10px] tracking-wider text-neutral-500"
            >
              MESSAGE
            </label>
            <textarea
              id="contact-message"
              rows={3}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Hey Mohanish, would love to connect about..."
              className="mt-1 w-full resize-none rounded-lg border border-black/12 dark:border-white/12 bg-neutral-50 dark:bg-[#161616] px-3 py-2 text-xs text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:border-black/40 dark:focus:border-white/40 focus:outline-none"
            />
          </div>

          {status === 'sent' && (
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 font-mono text-[11px] text-emerald-700 dark:text-emerald-300">
              Message delivered to {PORTFOLIO_DATA.profile.email}.
            </div>
          )}

          {(status === 'mailto_ready' || status === 'error') && (
            <div className="rounded-xl border border-black/12 dark:border-white/15 bg-neutral-50 dark:bg-[#161616] px-3.5 py-2.5 text-[11px] text-neutral-700 dark:text-neutral-300 space-y-2">
              <p>
                {status === 'error'
                  ? errorDetail
                  : `Draft prepared for ${PORTFOLIO_DATA.profile.email}. If your mail app didn't open automatically, send directly via Gmail or copy:`}
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <a
                  href={gmailComposeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-full bg-neutral-900 dark:bg-white px-3 py-1 font-mono text-[10px] font-semibold text-white dark:text-[#0a0a0a]"
                >
                  Open Gmail Web
                  <ExternalLink className="h-3 w-3" />
                </a>
                <a
                  href={mailtoUrl}
                  className="inline-flex items-center gap-1 rounded-full border border-black/15 dark:border-white/20 px-3 py-1 font-mono text-[10px]"
                >
                  Retry Mail App
                </a>
                <button
                  type="button"
                  onClick={handleCopyMessage}
                  className="inline-flex items-center gap-1 rounded-full border border-black/15 dark:border-white/20 px-3 py-1 font-mono text-[10px] cursor-pointer"
                >
                  {copiedMsg ? 'Copied!' : 'Copy Message'}
                </button>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between gap-2 pt-1">
            <a
              href={gmailComposeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-mono text-[11px] text-neutral-600 dark:text-neutral-400 underline decoration-neutral-400/40 underline-offset-4 hover:text-neutral-950 dark:hover:text-white"
            >
              Send via Gmail Web
              <ExternalLink className="h-3 w-3" />
            </a>

            <button
              type="submit"
              disabled={status === 'sending'}
              className="inline-flex items-center gap-1.5 rounded-full bg-neutral-900 dark:bg-white px-4 py-2 text-xs font-semibold text-white dark:text-[#0a0a0a] transition-opacity hover:opacity-90 disabled:opacity-60 cursor-pointer shrink-0"
            >
              {status === 'sending' ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Sending...
                </>
              ) : (
                <>
                  <Send className="h-3.5 w-3.5" />
                  {hasApiRelay ? 'Send Message' : 'Send via Mail App'}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
