import { PaymentItem, Policy } from '../types';

export function downloadPolicyCertificate(policy: Policy) {
  const html = `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Demo Policy Summary - ${policy.id}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: #0f172a; padding: 40px; max-width: 760px; margin: auto; }
    .head { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #0b6e41; padding-bottom: 16px; margin-bottom: 24px; }
    .brand { font-size: 24px; font-weight: 800; color: #0b6e41; letter-spacing: -0.02em; }
    .badge { background: #ecfdf5; color: #047857; padding: 6px 12px; border-radius: 999px; font-weight: 600; font-size: 13px; }
    h1 { font-size: 22px; margin: 0 0 6px; }
    .sub { color: #64748b; margin: 0 0 24px; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 24px; }
    td { padding: 12px 10px; border-bottom: 1px solid #e2e8f0; font-size: 14px; }
    td:first-child { color: #64748b; width: 42%; }
    td:last-child { font-weight: 600; text-align: right; }
    .foot { font-size: 12px; color: #64748b; border-top: 1px solid #e2e8f0; padding-top: 16px; }
  </style>
</head>
<body>
  <div class="head">
    <div class="brand">inshift · UAE</div>
    <div class="badge">${policy.status}</div>
  </div>
  <h1>Demo Policy Summary</h1>
  <p class="sub">Policy Number: <strong>${policy.id}</strong></p>
  <table>
    <tr><td>Policy Name</td><td>${policy.name}</td></tr>
    <tr><td>Policy Holder</td><td>${policy.holderName}</td></tr>
    <tr><td>Insured Item</td><td>${policy.insuredItem}</td></tr>
    <tr><td>Insurance Provider</td><td>${policy.provider}</td></tr>
    <tr><td>Coverage</td><td>${policy.coverage}</td></tr>
    <tr><td>Deductible</td><td>${policy.deductible}</td></tr>
    <tr><td>Emirate</td><td>${policy.emirate}</td></tr>
    <tr><td>Start Date</td><td>${policy.startDate}</td></tr>
    <tr><td>Expiry Date</td><td>${policy.expiry}</td></tr>
    <tr><td>Annual Premium</td><td>${policy.premium}</td></tr>
    ${policy.addons?.length ? `<tr><td>Add-on Riders</td><td>${policy.addons.join(', ')}</td></tr>` : ''}
  </table>
  <div class="foot">DEMO RECORD ONLY — This document is not an insurance policy, certificate of insurance, proof of cover or evidence of insurer acceptance. No insurance cover is provided by this prototype.</div>
</body>
</html>`;

  const blob = new Blob([html], { type: 'text/html' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `Inshift-Demo-Summary-${policy.id}.html`;
  a.click();
  URL.revokeObjectURL(url);
}

export function downloadPaymentReceipt(payment: PaymentItem) {
  const html = `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Demo Payment Record - ${payment.id}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: #0f172a; padding: 40px; max-width: 640px; margin: auto; }
    .head { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #0b6e41; padding-bottom: 16px; margin-bottom: 24px; }
    .brand { font-size: 22px; font-weight: 800; color: #0b6e41; }
    .badge { background: #ecfdf5; color: #047857; padding: 6px 12px; border-radius: 999px; font-weight: 600; font-size: 13px; }
    table { width: 100%; border-collapse: collapse; margin: 20px 0; }
    td { padding: 12px 8px; border-bottom: 1px solid #e2e8f0; font-size: 14px; }
    td:first-child { color: #64748b; }
    td:last-child { font-weight: 600; text-align: right; }
  </style>
</head>
<body>
  <div class="head">
    <div class="brand">inshift · UAE</div>
    <div class="badge">${payment.status}</div>
  </div>
  <h2>Demo Payment Record</h2>
  <table>
    <tr><td>Receipt ID</td><td>${payment.id}</td></tr>
    <tr><td>Policy ID</td><td>${payment.policyId}</td></tr>
    <tr><td>Description</td><td>${payment.title}</td></tr>
    <tr><td>Date</td><td>${payment.date}</td></tr>
    <tr><td>Payment Method</td><td>${payment.method}</td></tr>
    <tr><td>Simulated amount</td><td>${payment.amount}</td></tr>
  </table>
  <p><strong>DEMO ONLY:</strong> No funds were charged or transferred. This record is not a bank or payment-provider receipt.</p>
</body>
</html>`;

  const blob = new Blob([html], { type: 'text/html' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `Inshift-Demo-Payment-${payment.id}.html`;
  a.click();
  URL.revokeObjectURL(url);
}
