import { useState } from 'react';
import {
  CheckCircle2,
  CreditCard,
  FileText,
  LifeBuoy,
  LockKeyhole,
  Settings,
  ShieldCheck,
  Sparkles,
  UserRound,
  X,
  ArrowRight,
} from 'lucide-react';
import { useApp } from '../store/AppContext';
import { DocumentItem } from '../types';

export interface ModalPayload {
  type:
    | 'payment'
    | 'advisor'
    | 'contact'
    | 'edit-profile'
    | 'settings'
    | 'doc-preview';
  planName?: string;
  amount?: number;
  doc?: DocumentItem;
  onConfirmPayment?: (method: string) => void;
  onAdvisorSelect?: (kind: string) => void;
}

export function Modal({
  payload,
  onClose,
}: {
  payload: ModalPayload;
  onClose: () => void;
}) {
  const { user, updateProfile, notify } = useApp();
  const [advisorCat, setAdvisorCat] = useState('');
  const [editName, setEditName] = useState(user.name);
  const [payMethod, setPayMethod] = useState('Demo card');
  const [busy, setBusy] = useState(false);

  const handleAction = () => {

    if (payload.type === 'payment') {
      setBusy(true);
      setTimeout(() => {
        setBusy(false);
        payload.onConfirmPayment?.(payMethod);
        onClose();
      }, 600);
      return;
    }

    if (payload.type === 'edit-profile') {
      if (!editName.trim()) {
        notify('Please enter your name.');
        return;
      }
      updateProfile({ name: editName.trim() });
      notify('Profile updated.');
      onClose();
      return;
    }

    if (payload.type === 'advisor') {
      payload.onAdvisorSelect?.(advisorCat);
      onClose();
      return;
    }

    onClose();
  };

  const disabled =
    busy ||
    (payload.type === 'advisor' && !advisorCat);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose} aria-label="Close">
          <X size={18} />
        </button>

        {payload.type === 'payment' && (
          <>
            <div className="modal-icon">
              <CreditCard />
            </div>
            <h2>Complete payment</h2>
            <p>
              {payload.planName} · <b>AED {payload.amount?.toLocaleString()}</b>
            </p>
            <div className="modal-body">
              <div className="info-box">
                <ShieldCheck size={18} />
                <span>Demo checkout only. No money will be charged and no card details are collected.</span>
              </div>
              <label>Payment method</label>
              <select value={payMethod} onChange={(e) => setPayMethod(e.target.value)}>
                <option>Demo card</option>
                <option>Demo wallet</option>
                <option>Demo bank transfer</option>
              </select>
            </div>
            <button className="primary full" disabled={disabled} onClick={handleAction}>
              {busy ? 'Processing demo payment…' : `Confirm demo payment · AED ${payload.amount?.toLocaleString()}`}{' '}
              <ArrowRight size={16} />
            </button>
          </>
        )}

        {payload.type === 'edit-profile' && (
          <>
            <div className="modal-icon">
              <UserRound />
            </div>
            <h2>Edit profile</h2>
            <p>Update your personal details.</p>
            <div className="modal-body">
              <label>Full name</label>
              <input value={editName} onChange={(e) => setEditName(e.target.value)} />
            </div>
            <button className="primary full" onClick={handleAction}>
              Save changes <ArrowRight size={16} />
            </button>
          </>
        )}

        {payload.type === 'advisor' && (
          <>
            <div className="modal-icon">
              <Sparkles />
            </div>
            <h2>Let’s find your cover</h2>
            <p>Tell us what you want to protect and we’ll take you straight to a quote.</p>
            <div className="modal-body">
              <label>What would you like to insure?</label>
              <select value={advisorCat} onChange={(e) => setAdvisorCat(e.target.value)}>
                <option value="">Select a category</option>
                <option value="motor">My car (Motor)</option>
                <option value="health">My health (Health)</option>
                <option value="travel">My trip (Travel)</option>
                <option value="home">My home (Home)</option>
              </select>
            </div>
            <button className="primary full" disabled={disabled} onClick={handleAction}>
              Start quote <ArrowRight size={16} />
            </button>
          </>
        )}

        {payload.type === 'contact' && (
          <>
            <div className="modal-icon">
              <LifeBuoy />
            </div>
            <h2>Contact Inshift support</h2>
            <p>Use the in-app enquiry form and our team can follow up once support channels are configured.</p>
            <div className="modal-body">
              <div className="contact-details">
                <b>In-app support enquiry</b>
                <span>Submit a request from Help &amp; Support</span>
                <small>Contact channels will be configured before production launch.</small>
              </div>
            </div>
            <button className="primary full" onClick={onClose}>
              Done <CheckCircle2 size={16} />
            </button>
          </>
        )}

        {payload.type === 'doc-preview' && payload.doc && (
          <>
            <div className="modal-icon">
              <FileText />
            </div>
            <h2>{payload.doc.name}</h2>
            <p>
              {payload.doc.category} · {payload.doc.size} · {payload.doc.date}
            </p>
            <div className="modal-body">
              {payload.doc.dataUrl && payload.doc.mimeType?.startsWith('image/') ? (
                <img
                  src={payload.doc.dataUrl}
                  alt={payload.doc.name}
                  style={{ width: '100%', maxHeight: 320, objectFit: 'contain', borderRadius: 10 }}
                />
              ) : payload.doc.dataUrl && payload.doc.mimeType === 'application/pdf' ? (
                <iframe
                  src={payload.doc.dataUrl}
                  title={payload.doc.name}
                  style={{ width: '100%', height: 320, border: '1px solid #e2e8f0', borderRadius: 10 }}
                />
              ) : (
                <div className="info-box">
                  <ShieldCheck size={18} />
                  <span>{payload.doc.contentSummary || 'Verified digital insurance document.'}</span>
                </div>
              )}
            </div>
            {payload.doc.dataUrl && (
              <a
                href={payload.doc.dataUrl}
                download={payload.doc.name}
                className="primary full"
                style={{ textDecoration: 'none', marginBottom: 8 }}
              >
                Download file
              </a>
            )}
            <button className="primary full" onClick={onClose}>
              Close preview
            </button>
          </>
        )}

        {payload.type === 'settings' && (
          <>
            <div className="modal-icon">
              <Settings />
            </div>
            <h2>Account preferences</h2>
            <p>Manage your security and notification preferences.</p>
            <div className="modal-body">
              <div className="info-box">
                <LockKeyhole size={18} />
                <span>Two-factor SMS verification and digital policy delivery are enabled.</span>
              </div>
            </div>
            <button className="primary full" onClick={onClose}>
              Done
            </button>
          </>
        )}

        <button className="modal-cancel" onClick={onClose}>
          Cancel
        </button>
      </div>
    </div>
  );
}
