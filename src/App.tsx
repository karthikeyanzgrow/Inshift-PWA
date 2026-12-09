import React, { useEffect, useMemo, useState } from 'react';
import { Navigate, Route, Routes, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  Bell,
  CarFront,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  ClipboardList,
  Clock3,
  CreditCard,
  Download,
  Eye,
  FileText,
  HeartPulse,
  Home,
  House,
  Languages,
  LifeBuoy,
  LockKeyhole,
  LogOut,
  Mail,
  MapPin,
  Menu,
  Phone,
  Plane,
  Plus,
  Search,
  Settings,
  Shield,
  ShieldCheck,
  Sparkles,
  Upload,
  UserRound,
  Wallet,
  X,
} from 'lucide-react';
import { AppProvider, useApp } from './store/AppContext';
import { t } from './i18n/translations';
import { PRODUCTS, ADDONS_BY_KIND, calculatePlans, getInsuredItemLabel } from './data/products';
import { downloadPaymentReceipt, downloadPolicyCertificate } from './utils/certificate';
import { Product, ProductKind, QuoteFormState } from './types';
import { Modal, ModalPayload } from './components/Modal';
import { AuthPages } from './components/AuthPages';

function getProductIcon(kind: ProductKind) {
  if (kind === 'motor') return CarFront;
  if (kind === 'health') return HeartPulse;
  if (kind === 'travel') return Plane;
  return House;
}

function Logo({ small = false }: { small?: boolean }) {
  return (
    <div className="brand">
      <img
        src="/assets/inshift-logo.png"
        alt="Inshift"
        style={{
          height: small ? 34 : 38,
          width: 'auto',
          display: 'block',
          transform: 'scale(1.35)',
          transformOrigin: 'left center',
        }}
      />
    </div>
  );
}

function PageHead({ title, sub }: { title: string; sub?: string }) {
  const navigate = useNavigate();
  const { notifications } = useApp();
  const unread = notifications.some((n) => !n.read);
  return (
    <div className="page-head">
      <div>
        <div className="eyebrow">INSHIFT / UAE</div>
        <h1>{title}</h1>
        {sub && <p>{sub}</p>}
      </div>
    </div>
  );
}

const ProductCard: React.FC<{ p: Product; onClick: () => void }> = ({ p, onClick }) => {
  const Icon = getProductIcon(p.kind);
  return (
    <button className="product-card" onClick={onClick}>
      <div className="product-card-top">
        <div className="product-icon">
          <Icon size={23} />
        </div>
        {p.tag && <span className="pill">{p.tag}</span>}
      </div>
      <h3>{p.name}</h3>
      <p>{p.desc}</p>
      <div className="product-card-bottom">
        <b>{p.price}</b>
        <span className="round-arrow">
          <ArrowRight size={16} />
        </span>
      </div>
    </button>
  );
}

function HomePage() {
  const navigate = useNavigate();
  const { user, policies, claims, lang } = useApp();
  const latestClaim = claims[0];
  const renewalCount = policies.filter((p) => { const d = new Date(p.expiry); const days = (d.getTime() - Date.now()) / 86400000; return days >= 0 && days <= 90; }).length;

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <>
      <PageHead title={t(lang, 'overview')} sub={t(lang, 'overviewSub')} />
      <div className="welcome-banner">
        <div>
          <h2>{greeting}, {user.name}.</h2>
          <p>Everything you need to stay protected, all in one place.</p>
          <button className="banner-btn" onClick={() => navigate('/explore')}>
            Explore coverage <ArrowRight size={16} />
          </button>
        </div>
        <div className="banner-graphic">
          <div className="shield-orbit">
            <ShieldCheck size={64} />
          </div>
          <span className="orbit-dot" />
        </div>
      </div>

      <div className="stat-grid">
        <div className="stat-card">
          <div className="stat-icon blue">
            <ShieldCheck />
          </div>
          <span>{t(lang, 'activePolicies')}</span>
          <b>{policies.length.toString().padStart(2, '0')}</b>
          <small>{policies.length ? 'Saved to your account' : 'No policies yet'}</small>
        </div>
        <div className="stat-card">
          <div className="stat-icon amber">
            <Clock3 />
          </div>
          <span>{t(lang, 'renewals')}</span>
          <b>{renewalCount.toString().padStart(2, '0')}</b>
          <small>{renewalCount ? 'Within 90 days' : 'No upcoming renewals'}</small>
        </div>
        <div className="stat-card">
          <div className="stat-icon purple">
            <CheckCircle2 />
          </div>
          <span>{t(lang, 'openClaims')}</span>
          <b>{claims.length.toString().padStart(2, '0')}</b>
          <small>{claims.length ? 'Being processed' : 'No open claims'}</small>
        </div>
      </div>

      <div className="section-row">
        <div>
          <h2>{t(lang, 'quickActions')}</h2>
          <p>Get things done in a few taps.</p>
        </div>
      </div>
      <div className="quick-grid">
        <button onClick={() => navigate('/explore')}>
          <span className="quick-icon qi-blue">
            <Plus />
          </span>
          <b>{t(lang, 'getQuote')}</b>
          <small>Find your cover</small>
        </button>
        <button onClick={() => navigate('/claims/new')}>
          <span className="quick-icon qi-orange">
            <FileText />
          </span>
          <b>{t(lang, 'submitClaim')}</b>
          <small>Start a new claim</small>
        </button>
        <button onClick={() => navigate('/documents')}>
          <span className="quick-icon qi-green">
            <Upload />
          </span>
          <b>{t(lang, 'uploadDoc')}</b>
          <small>Keep files together</small>
        </button>
        <button onClick={() => navigate('/roadside')}>
          <span className="quick-icon qi-violet">
            <LifeBuoy />
          </span>
          <b>{t(lang, 'getAssistance')}</b>
          <small>We're here to help</small>
        </button>
      </div>

      <div className="content-grid">
        <section className="panel">
          <div className="section-row">
            <div>
              <h2>Your policies</h2>
              <p>Stay on top of your protection.</p>
            </div>
            <button className="link-btn" onClick={() => navigate('/policies')}>
              View all <ArrowRight size={15} />
            </button>
          </div>
          {!policies.length && <div className="empty-inline"><p>You haven't added an insurance policy yet.</p><button className="link-btn" onClick={() => navigate('/explore')}>Explore insurance <ArrowRight size={14}/></button></div>}
          {policies.slice(0, 2).map((p) => {
            const Icon = getProductIcon(p.kind);
            return (
              <div className="policy-mini" key={p.id}>
                <div className="product-icon">
                  <Icon size={21} />
                </div>
                <div className="grow">
                  <b>{p.name}</b>
                  <small>
                    {p.id} · Expires {p.expiry}
                  </small>
                </div>
                <span className={`status ${p.status === 'Demo only' ? 'demo' : 'active'}`}>{p.status}</span>
                <button
                  className="round-arrow"
                  onClick={() => navigate(`/policies/${p.id}`)}
                  aria-label="View policy"
                >
                  <ChevronRight size={17} />
                </button>
              </div>
            );
          })}
        </section>

        <section className="panel claim-panel">
          <div className="section-row">
            <div>
              <h2>Recent claim</h2>
              <p>Track your latest update.</p>
            </div>
            <button className="link-btn" onClick={() => navigate('/claims')}>
              All claims <ArrowRight size={15} />
            </button>
          </div>
          <div
            className="claim-highlight"
            style={{ cursor: latestClaim ? 'pointer' : 'default' }}
            onClick={() => latestClaim && navigate(`/claims/${latestClaim.id}`)}
          >
            <div className="claim-id">{latestClaim?.id || 'No claims yet'}</div>
            <h3>{latestClaim?.type || 'You are all clear'}</h3>
            <div className="progress-track">
              <span style={{ width: latestClaim ? `${latestClaim.step * 25}%` : '0%' }} />
            </div>
            <div className="progress-labels">
              <span>Submitted</span>
              <b>{latestClaim?.status || '—'}</b>
              <span>Settlement</span>
            </div>
            <div className="claim-note">
              <Clock3 size={15} /> {latestClaim ? `Submitted ${latestClaim.date}` : 'No active claims'}
            </div>
          </div>
        </section>
      </div>

      <div className="section-row section-space">
        <div>
          <h2>Find the right cover</h2>
          <p>Protection for the things that matter.</p>
        </div>
        <button className="link-btn" onClick={() => navigate('/explore')}>
          Explore all <ArrowRight size={15} />
        </button>
      </div>
      <div className="product-grid">
        {PRODUCTS.slice(0, 3).map((p) => (
          <ProductCard key={p.kind} p={p} onClick={() => navigate(`/quote/${p.kind}`)} />
        ))}
      </div>
    </>
  );
}

function ExplorePage({ onOpenModal }: { onOpenModal: (p: ModalPayload) => void }) {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const filtered = useMemo(
    () =>
      PRODUCTS.filter((p) =>
        (p.name + ' ' + p.desc).toLowerCase().includes(search.toLowerCase())
      ),
    [search]
  );

  return (
    <>
      <PageHead title="Explore insurance" sub="Explore cover options designed around your life." />
      <div className="searchbar">
        <Search size={18} />
        <input
          placeholder="Search insurance types..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>
      <div className="feature-strip">
        <div className="feature-icon">
          <ShieldCheck />
        </div>
        <div>
          <b>Not sure what you need?</b>
          <p>Compare cover types and find a plan that fits your needs.</p>
        </div>
        <button
          className="outline-btn"
          onClick={() =>
            onOpenModal({
              type: 'advisor',
              onAdvisorSelect: (kind) => kind && navigate(`/quote/${kind}`),
            })
          }
        >
          Help me choose
        </button>
      </div>
      <div className="section-row">
        <div>
          <h2>Insurance for every part of life</h2>
          <p>Choose a category to get started.</p>
        </div>
        <span className="muted tiny">{filtered.length} PRODUCTS</span>
      </div>
      <div className="product-grid">
        {filtered.map((p) => (
          <ProductCard key={p.kind} p={p} onClick={() => navigate(`/quote/${p.kind}`)} />
        ))}
      </div>
      <div className="note-card">
        <Shield size={20} />
        <div>
          <b>Good to know</b>
          <p>
            Coverage, eligibility and premiums depend on your details and selected tier. Final terms
            are shown before checkout.
          </p>
        </div>
      </div>
    </>
  );
}

function QuotePage({ onOpenModal }: { onOpenModal: (p: ModalPayload) => void }) {
  const { kind } = useParams<{ kind: string }>();
  const navigate = useNavigate();
  const { purchasePolicy, saveQuote, notify, quotes } = useApp();
  const [searchParams] = useSearchParams();
  const savedQuote = quotes.find((item:any) => item.id === searchParams.get('saved'));

  const product = PRODUCTS.find((p) => p.kind === kind) || PRODUCTS[0];
  const Icon = getProductIcon(product.kind);

  const [step, setStep] = useState(savedQuote ? 3 : 1);
  const [q, setQ] = useState<QuoteFormState>(() => savedQuote?.form || ({
    make: '',
    model: '',
    year: '',
    members: 'Individual',
    ageGroup: '18–30',
    destination: 'Europe (Schengen)',
    tripType: 'Single Trip',
    travelers: '1',
    homeType: 'Apartment',
    occupancy: 'Tenant',
    contentsValue: 'Up to AED 100,000',
    emirate: 'Dubai',
    cover: 'Comprehensive',
    addons: [],
  }));

  const plans = useMemo(() => calculatePlans(product.kind, q), [product.kind, q]);
  const continueDetails = () => {
    if (product.kind === 'motor' && (!q.make || !q.model.trim() || !q.year)) {
      notify('Enter your vehicle make, model and year before continuing.');
      return;
    }
    setStep(2);
  };

  const handleSelectPlan = (tier: string, priceNum: number, deductible: string) => {
    onOpenModal({
      type: 'payment',
      planName: `${product.name} · ${tier}`,
      amount: priceNum,
      onConfirmPayment: (method) => {
        const policy = purchasePolicy({
          name: product.name,
          kind: product.kind,
          insuredItem: getInsuredItemLabel(product.kind, q),
          coverage: `${q.cover} · ${tier}`,
          deductible,
          emirate: q.emirate,
          premiumAmount: priceNum,
          paymentMethod: method,
          addons: q.addons,
        });
        notify(`Demo policy record ${policy.id} created. This is not an active insurance contract.`);
        navigate(`/policies/${policy.id}`);
      },
    });
  };

  return (
    <>
      <PageHead
        title={`Get a ${product.kind} quote`}
        sub={`Let's find the right ${product.name.toLowerCase()} for you.`}
      />
      <div className="quote-estimate-disclaimer"><ShieldCheck size={16}/><span>Indicative prototype estimate only. Final premiums, eligibility, policy wording and acceptance must be confirmed by a licensed UAE insurer. This application is not issuing live insurance cover.</span></div>
      <div className="quote-layout">
        <div className="quote-main">
          <div className="quote-steps">
            <div className={step >= 1 ? 'current' : ''}>
              <i>1</i>
              <span>Your details</span>
            </div>
            <div className={step >= 2 ? 'current' : ''}>
              <i>2</i>
              <span>Choose cover</span>
            </div>
            <div className={step >= 3 ? 'current' : ''}>
              <i>3</i>
              <span>Compare plans</span>
            </div>
          </div>

          {step === 1 && (
            <div className="panel form-panel">
              <span className="eyebrow">STEP 01 / YOUR DETAILS</span>
              <h2>Tell us a little more</h2>
              <p className="muted">We’ll calculate an indicative estimate from the details you provide.</p>

              {product.kind === 'motor' && (
                <div className="form-grid">
                  <label>
                    Vehicle make
                    <select value={q.make} onChange={(e) => setQ({ ...q, make: e.target.value })}>
                      <option value="">Select vehicle make</option>
                      <option>Toyota</option>
                      <option>Nissan</option>
                      <option>Honda</option>
                      <option>BMW</option>
                      <option>Mercedes-Benz</option>
                      <option>Land Rover</option>
                    </select>
                  </label>
                  <label>
                    Vehicle model
                    <input value={q.model} onChange={(e) => setQ({ ...q, model: e.target.value })} />
                  </label>
                  <label>
                    Model year
                    <select value={q.year} onChange={(e) => setQ({ ...q, year: e.target.value })}>
                      <option value="">Select model year</option>
                      {['2026', '2025', '2024', '2023', '2022', '2021', '2020'].map((y) => (
                        <option key={y}>{y}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Emirate
                    <select
                      value={q.emirate}
                      onChange={(e) => setQ({ ...q, emirate: e.target.value })}
                    >
                      {['Dubai', 'Abu Dhabi', 'Sharjah', 'Ajman', 'Ras Al Khaimah', 'Fujairah'].map(
                        (x) => (
                          <option key={x}>{x}</option>
                        )
                      )}
                    </select>
                  </label>
                </div>
              )}

              {product.kind === 'health' && (
                <div className="form-grid">
                  <label>
                    Who is this for?
                    <select
                      value={q.members}
                      onChange={(e) => setQ({ ...q, members: e.target.value })}
                    >
                      <option>Individual</option>
                      <option>Couple</option>
                      <option>Family (4+)</option>
                    </select>
                  </label>
                  <label>
                    Primary age group
                    <select
                      value={q.ageGroup}
                      onChange={(e) => setQ({ ...q, ageGroup: e.target.value })}
                    >
                      <option>18–30</option>
                      <option>31–45</option>
                      <option>46–60</option>
                    </select>
                  </label>
                  <label>
                    Visa emirate
                    <select
                      value={q.emirate}
                      onChange={(e) => setQ({ ...q, emirate: e.target.value })}
                    >
                      {['Dubai', 'Abu Dhabi', 'Sharjah', 'Ajman'].map((x) => (
                        <option key={x}>{x}</option>
                      ))}
                    </select>
                  </label>
                </div>
              )}

              {product.kind === 'travel' && (
                <div className="form-grid">
                  <label>
                    Destination
                    <select
                      value={q.destination}
                      onChange={(e) => setQ({ ...q, destination: e.target.value })}
                    >
                      <option>Europe (Schengen)</option>
                      <option>GCC & Middle East</option>
                      <option>Asia Pacific</option>
                      <option>Worldwide (incl. USA/Canada)</option>
                    </select>
                  </label>
                  <label>
                    Trip type
                    <select
                      value={q.tripType}
                      onChange={(e) => setQ({ ...q, tripType: e.target.value })}
                    >
                      <option>Single Trip</option>
                      <option>Annual Multi-Trip</option>
                    </select>
                  </label>
                  <label>
                    Travelers
                    <select
                      value={q.travelers}
                      onChange={(e) => setQ({ ...q, travelers: e.target.value })}
                    >
                      <option value="1">1 Traveler</option>
                      <option value="2">2 Travelers</option>
                      <option value="4">Family (4)</option>
                    </select>
                  </label>
                </div>
              )}

              {product.kind === 'home' && (
                <div className="form-grid">
                  <label>
                    Property type
                    <select
                      value={q.homeType}
                      onChange={(e) => setQ({ ...q, homeType: e.target.value })}
                    >
                      <option>Apartment</option>
                      <option>Villa</option>
                    </select>
                  </label>
                  <label>
                    Occupancy
                    <select
                      value={q.occupancy}
                      onChange={(e) => setQ({ ...q, occupancy: e.target.value })}
                    >
                      <option>Tenant</option>
                      <option>Owner</option>
                    </select>
                  </label>
                  <label>
                    Contents value
                    <select
                      value={q.contentsValue}
                      onChange={(e) => setQ({ ...q, contentsValue: e.target.value })}
                    >
                      <option>Up to AED 100,000</option>
                      <option>AED 100,000 – 250,000</option>
                      <option>AED 250,000+</option>
                    </select>
                  </label>
                  <label>
                    Emirate
                    <select
                      value={q.emirate}
                      onChange={(e) => setQ({ ...q, emirate: e.target.value })}
                    >
                      {['Dubai', 'Abu Dhabi', 'Sharjah', 'Ajman'].map((x) => (
                        <option key={x}>{x}</option>
                      ))}
                    </select>
                  </label>
                </div>
              )}

              <div className="form-actions">
                <button className="primary" onClick={continueDetails}>
                  Continue <ArrowRight size={16} />
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="panel form-panel">
              <span className="eyebrow">STEP 02 / COVER PREFERENCE</span>
              <h2>Choose your level of cover</h2>
              <p className="muted">Select the type of protection you would like to explore.</p>
              <div className="choice-list">
                {(product.kind === 'motor'
                  ? [
                      {
                        v: 'Comprehensive',
                        d: 'Wider protection for your vehicle and third-party liability.',
                      },
                      {
                        v: 'Third-party liability',
                        d: 'Covers legal liability for damage or injury to third parties.',
                      },
                    ]
                  : [
                      {
                        v: 'Comprehensive',
                        d: 'Full protection with higher limits and broader network access.',
                      },
                      {
                        v: 'Standard',
                        d: 'Essential coverage designed for everyday peace of mind.',
                      },
                    ]
                ).map((x) => (
                  <button
                    key={x.v}
                    className={`choice ${q.cover === x.v ? 'selected' : ''}`}
                    onClick={() => setQ({ ...q, cover: x.v })}
                  >
                    <span className="radio-dot" />
                    <div>
                      <b>{x.v}</b>
                      <p>{x.d}</p>
                    </div>
                  </button>
                ))}
              </div>
              <div style={{ marginTop: 18 }}>
                <span className="eyebrow">OPTIONAL ADD-ONS</span>
                <div className="choice-list" style={{ marginTop: 8 }}>
                  {(ADDONS_BY_KIND[product.kind] || []).map((addon) => {
                    const checked = q.addons.includes(addon.id);
                    return (
                      <label
                        key={addon.id}
                        className={`choice ${checked ? 'selected' : ''}`}
                        style={{ cursor: 'pointer' }}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() =>
                            setQ({
                              ...q,
                              addons: checked
                                ? q.addons.filter((id) => id !== addon.id)
                                : [...q.addons, addon.id],
                            })
                          }
                        />
                        <div>
                          <b>{addon.label}</b>
                          <small>+ AED {addon.price}</small>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>
              <div className="form-actions">
                <button className="outline-btn" onClick={() => setStep(1)}>
                  <ArrowLeft size={16} /> Back
                </button>
                <button className="primary" onClick={() => setStep(3)}>
                  Compare plans <ArrowRight size={16} />
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="panel form-panel">
              <span className="eyebrow">STEP 03 / YOUR OPTIONS</span>
              <h2>Plans matched to your needs</h2>
              <p className="muted">Compare indicative options. Save this estimate or continue to the simulated checkout.</p>
              {plans.map((x) => (
                <div className="plan-row" key={x.tier}>
                  <div>
                    <span className="pill">{x.tag}</span>
                    <h3>{x.tier}</h3>
                    <p>{x.desc}</p>
                    <small className="muted">Deductible: {x.deductible}</small>
                  </div>
                  <div className="plan-price">
                    <b>{x.price}</b>
                    <small>{x.period}</small>
                    <button
                      className="primary"
                      onClick={() => handleSelectPlan(x.tier, x.priceNum, x.deductible)}
                    >
                      Continue to demo checkout
                    </button>
                  </div>
                </div>
              ))}
              <div className="form-actions">
                <button className="outline-btn" onClick={() => { const saved=saveQuote({kind:product.kind,productName:product.name,insuredItem:getInsuredItemLabel(product.kind,q),emirate:q.emirate,cover:q.cover,form:q,plans}); notify(`Quote ${saved.id} saved to your account.`); }}>
                  <FileText size={15}/> Save quote
                </button>
                <button className="outline-btn" onClick={() => setStep(2)}>
                  <ArrowLeft size={16} /> Back
                </button>
              </div>
            </div>
          )}
        </div>

        <aside className="panel quote-aside">
          <div className="product-icon">
            <Icon size={25} />
          </div>
          <h3>{product.name}</h3>
          <p>{product.desc}</p>
          <div className="aside-divider" />
          <span className="muted tiny">YOUR QUOTE DETAILS</span>
          <div className="aside-line">
            <span>Insured</span>
            <b>{getInsuredItemLabel(product.kind, q)}</b>
          </div>
          <div className="aside-line">
            <span>Emirate</span>
            <b>{q.emirate}</b>
          </div>
          <div className="aside-line">
            <span>Cover</span>
            <b>{q.cover}</b>
          </div>
          <div className="secure-note">
            <LockKeyhole size={15} /> Estimate only · no insurance cover issued.
          </div>
        </aside>
      </div>
    </>
  );
}

function QuotesPage() {
  const navigate=useNavigate();
  const {quotes,removeQuote}=useApp();
  return <>
    <PageHead title="Saved quotes" sub="Continue a quote whenever you're ready."/>
    {!quotes.length&&<div className="empty-state panel"><div className="empty-icon"><FileText/></div><h2>No saved quotes yet</h2><p>When you compare insurance options, save a quote to return to it later.</p><button className="primary" onClick={()=>navigate('/explore')}>Explore insurance <ArrowRight size={16}/></button></div>}
    {quotes.map((q:any)=><div className="policy-card" key={q.id}>
      <div className="policy-card-head"><div className="product-icon"><ShieldCheck size={22}/></div><div className="grow"><span className="eyebrow">{String(q.kind).toUpperCase()} INSURANCE</span><h3>{q.productName}</h3><small>{q.id} · Saved {q.createdAt}</small></div><span className="status demo">Saved</span></div>
      <div className="policy-meta"><div><span>Insured item</span><b>{q.insuredItem}</b></div><div><span>Emirate</span><b>{q.emirate}</b></div><div><span>Cover preference</span><b>{q.cover}</b></div></div>
      <div className="policy-card-foot"><button className="link-btn" onClick={()=>removeQuote(q.id)}>Remove</button><button className="primary" onClick={()=>navigate(`/quote/${q.kind}?saved=${q.id}`)}>Resume quote <ArrowRight size={15}/></button></div>
    </div>)}
  </>;
}

function PoliciesPage() {
  const navigate = useNavigate();
  const { policies } = useApp();
  const totalPremium = policies.reduce((sum, p) => sum + p.premiumAmount, 0);

  return (
    <>
      <PageHead title="My policies" sub="Your insurance, organised in one place." />
      <div className="summary-strip">
        <div>
          <span>Policies in your account</span>
          <b>{policies.length}</b>
        </div>
        <div>
          <span>Next renewal</span>
          <b>{policies[0]?.expiry || '—'}</b>
        </div>
        <div>
          <span>Recorded annual premium (demo)</span>
          <b>AED {totalPremium.toLocaleString()}</b>
        </div>
      </div>
      <div className="section-row">
        <div>
          <h2>All policies</h2>
          <p>View coverage, documents and renewal dates.</p>
        </div>
        <button className="primary" onClick={() => navigate('/explore')}>
          <Plus size={16} /> Get a quote
        </button>
      </div>
      {!policies.length && <div className="empty-state panel"><div className="empty-icon"><ShieldCheck/></div><h2>Your policies will appear here</h2><p>Get started by exploring insurance products and completing a quote.</p><button className="primary" onClick={() => navigate('/explore')}>Explore insurance <ArrowRight size={16}/></button></div>}
      {policies.map((p) => {
        const Icon = getProductIcon(p.kind);
        return (
          <div className="policy-card" key={p.id}>
            <div className="policy-card-head">
              <div className="product-icon">
                <Icon size={23} />
              </div>
              <div className="grow">
                <span className="eyebrow">{p.type.toUpperCase()} INSURANCE</span>
                <h3>{p.name}</h3>
                <small>{p.id}</small>
              </div>
              <span className={`status ${p.status === 'Demo only' ? 'demo' : 'active'}`}>{p.status}</span>
            </div>
            <div className="policy-meta">
              <div>
                <span>Insured item</span>
                <b>{p.insuredItem}</b>
              </div>
              <div>
                <span>Valid until</span>
                <b>{p.expiry}</b>
              </div>
              <div>
                <span>Annual premium</span>
                <b>{p.premium}</b>
              </div>
            </div>
            <div className="policy-card-foot">
              <span>
                <CheckCircle2 size={15} /> {p.status === 'Demo only' ? 'Demo record · not insured' : 'Coverage active'}
              </span>
              <button className="link-btn" onClick={() => navigate(`/policies/${p.id}`)}>
                View policy <ArrowRight size={15} />
              </button>
            </div>
          </div>
        );
      })}
    </>
  );
}

function PolicyDetailPage({ onOpenModal }: { onOpenModal: (p: ModalPayload) => void }) {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { policies, renewPolicy, notify } = useApp();
  const policy = policies.find((p) => p.id === id);
  if (!policy) return <PageHead title="Policy details" sub="This policy could not be found in your account." />;
  const Icon = getProductIcon(policy.kind);

  return (
    <>
      <PageHead title="Policy details" sub="A clear view of your saved policy record." />
      <div className="quote-estimate-disclaimer"><ShieldCheck size={16}/><span>This is a demo policy record created in the Inshift prototype. It is not an insurance contract or proof of cover.</span></div>
      <div className="panel detail-hero">
        <div className="product-icon">
          <Icon />
        </div>
        <span className={`status ${policy.status === 'Demo only' ? 'demo' : 'active'}`}>{policy.status}</span>
        <h2>{policy.name}</h2>
        <p>Policy no. {policy.id}</p>
        <div className="detail-amount">
          <span>Annual premium</span>
          <b>{policy.premium}</b>
        </div>
      </div>

      <div className="panel detail-list">
        <h2>Policy information</h2>
        {[
          ['Insured item', policy.insuredItem],
          ['Policy holder', policy.holderName],
          ['Insurance provider', policy.provider],
          ['Start date', policy.startDate],
          ['Expiry date', policy.expiry],
          ['Coverage', policy.coverage],
          ['Deductible', policy.deductible],
          ['Emirate', policy.emirate],
        ].map(([k, v]) => (
          <div className="aside-line" key={k}>
            <span>{k}</span>
            <b>{v}</b>
          </div>
        ))}
      </div>

      <div className="action-grid">
        <button
          onClick={() => {
            downloadPolicyCertificate(policy);
            notify(`Certificate downloaded for ${policy.id}.`);
          }}
        >
          <Download />
          Download demo summary
        </button>
        <button onClick={() => navigate('/claims/new')}>
          <FileText />
          Make a claim
        </button>
        <button
          onClick={() =>
            onOpenModal({
              type: 'payment',
              planName: `${policy.name} (Renewal)`,
              amount: policy.premiumAmount,
              onConfirmPayment: (method) => {
                renewPolicy(policy.id, method);
                notify('Demo renewal record saved. No insurance cover has been extended.');
              },
            })
          }
        >
          <Clock3 />
          Renew policy
        </button>
      </div>
    </>
  );
}

function ClaimsPage() {
  const navigate = useNavigate();
  const { claims } = useApp();

  return (
    <>
      <PageHead title="Claims" sub="Follow your claims from submission to resolution." />
      <div className="claim-top">
        <div>
          <span>Open claims</span>
          <b>{claims.length}</b>
        </div>
        <div>
          <span>Need to report an incident?</span>
          <button className="primary" onClick={() => navigate('/claims/new')}>
            <Plus size={16} /> New claim
          </button>
        </div>
      </div>
      <div className="section-row">
        <div>
          <h2>Claim history</h2>
          <p>Updates and actions for your claims.</p>
        </div>
      </div>
      {!claims.length && <div className="empty-state panel"><div className="empty-icon"><FileText/></div><h2>No claims to show</h2><p>When you submit a claim linked to one of your policies, its progress will appear here.</p></div>}
      {claims.map((c) => (
        <div className="claim-card" key={c.id}>
          <div className="claim-card-top">
            <div className="product-icon orange-icon">
              <CarFront />
            </div>
            <div className="grow">
              <b>{c.type}</b>
              <small>
                {c.id} · Submitted {c.date}
              </small>
            </div>
            <span className="status review">{c.status}</span>
          </div>
          <div className="claim-amount">
            <span>Estimated claim amount</span>
            <b>{c.amount}</b>
          </div>
          <div className="steps">
            {c.timeline.map((t, idx) => (
              <div
                key={t.title}
                className={`step ${t.done ? 'done' : idx === c.step ? 'current' : ''}`}
              >
                <i>{t.done ? <Check size={12} /> : idx + 1}</i>
                <span>{t.title}</span>
              </div>
            ))}
          </div>
          <div className="policy-card-foot">
            <span>
              <Clock3 size={15} /> {c.files.length} supporting file(s)
            </span>
            <button className="link-btn" onClick={() => navigate(`/claims/${c.id}`)}>
              Track claim <ArrowRight size={15} />
            </button>
          </div>
        </div>
      ))}
    </>
  );
}

function ClaimNewPage() {
  const navigate = useNavigate();
  const { policies, submitClaim, addDocuments, notify } = useApp();
  const [policyId, setPolicyId] = useState(policies[0]?.id || '');
  const [claimType, setClaimType] = useState('Motor accident');
  const [date, setDate] = useState(new Date().toISOString().slice(0,10));
  const [emirate, setEmirate] = useState('Dubai');
  const [referenceNo, setReferenceNo] = useState('');
  const [desc, setDesc] = useState('');
  const [files, setFiles] = useState<string[]>([]);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);

  if (!policies.length) return <><PageHead title="Submit a claim" sub="A claim must be linked to one of your policies."/><div className="empty-state panel"><div className="empty-icon"><ShieldCheck/></div><h2>No active policy found</h2><p>Purchase or add an insurance policy before starting a claim.</p><button className="primary" onClick={()=>navigate('/explore')}>Explore insurance <ArrowRight size={16}/></button></div></>;

  const handleSubmit = async () => {
    if (!policyId) { notify('Select the policy related to this claim.'); return; }
    if (!desc.trim()) {
      notify('Please add a short incident description.');
      return;
    }
    const created = submitClaim({
      policyId,
      type: claimType,
      date,
      emirate,
      referenceNo: referenceNo.trim() || undefined,
      description: desc.trim(),
      files,
    });
    if (selectedFiles.length) {
      const uploads = await Promise.all(selectedFiles.map((file) => new Promise<{name:string;size:string;dataUrl?:string;mimeType?:string}>((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve({name:file.name,size:`${Math.max(1,Math.round(file.size/1024))} KB`,dataUrl:typeof reader.result==='string'?reader.result:undefined,mimeType:file.type});
        reader.readAsDataURL(file);
      })));
      addDocuments(uploads, `Claim supporting documents · ${created.id}`);
    }
    notify(`Claim ${created.id} saved to your Inshift account.`);
    navigate(`/claims/${created.id}`);
  };

  return (
    <>
      <PageHead
        title="Submit a claim"
        sub="Tell us what happened. We'll guide you through the next steps."
      />
      <div className="panel form-panel">
        <span className="eyebrow">NEW CLAIM / INCIDENT DETAILS</span>
        <h2>Incident information</h2>
        <div className="form-grid">
          <label>
            Related policy
            <select value={policyId} onChange={(e) => setPolicyId(e.target.value)}>
              {policies.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.id})
                </option>
              ))}
            </select>
          </label>
          <label>
            Claim type
            <select value={claimType} onChange={(e) => setClaimType(e.target.value)}>
              <option>Motor accident</option>
              <option>Vehicle damage</option>
              <option>Health / medical</option>
              <option>Travel disruption</option>
              <option>Home damage</option>
            </select>
          </label>
          <label>
            Incident date
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </label>
          <label>
            Emirate
            <select value={emirate} onChange={(e) => setEmirate(e.target.value)}>
              <option>Dubai</option>
              <option>Abu Dhabi</option>
              <option>Sharjah</option>
              <option>Ajman</option>
            </select>
          </label>
        </div>

        <label>
          {claimType.includes('Motor') || claimType.includes('Vehicle')
            ? 'Police report number (optional)'
            : claimType.includes('Health')
            ? 'Hospital / clinic name (optional)'
            : 'Booking / reference number (optional)'}
        </label>
        <input
          value={referenceNo}
          onChange={(e) => setReferenceNo(e.target.value)}
          placeholder="e.g. DXB-2026-99412"
        />

        <label>Describe what happened</label>
        <textarea
          rows={4}
          value={desc}
          onChange={(e) => setDesc(e.target.value)}
          placeholder="Provide a brief description of the incident..."
        />

        <label>Supporting documents</label>
        <div className="upload-inline">
          <input
            type="file"
            multiple
            onChange={(e) => {
              const picked=Array.from<File>(e.target.files||[]);
              const allowed=['application/pdf','image/jpeg','image/png'];
              const valid=picked.filter(f=>allowed.includes(f.type)&&f.size<=5*1024*1024);
              if(valid.length!==picked.length) notify('Only PDF, JPG or PNG files up to 5 MB each are accepted.');
              if(valid.reduce((sum,f)=>sum+f.size,0)>8*1024*1024){notify('Please keep the combined upload under 8 MB.');setSelectedFiles([]);setFiles([]);return;}
              setSelectedFiles(valid);
              setFiles(valid.map(f=>f.name));
            }}
          />
          <small>Police report, photos, invoices or other supporting files.</small>
        </div>
        {files.length > 0 && <small className="muted">{files.join(', ')}</small>}

        <div className="form-actions">
          <button className="outline-btn" onClick={() => navigate('/claims')}>
            Cancel
          </button>
          <button className="primary" onClick={handleSubmit}>
            Submit claim <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </>
  );
}

function ClaimDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { claims, addClaimFiles, addClaimNote, addDocuments, notify } = useApp();
  const [noteText, setNoteText] = useState('');
  const claim = claims.find((c) => c.id === id);

  if (!claim) {
    return <PageHead title="Claim details" sub="No claim found." />;
  }

  return (
    <>
      <PageHead title="Claim details" sub="Your claim progress and next steps." />
      <div className="panel detail-hero">
        <span className="status review">{claim.status}</span>
        <h2>{claim.type}</h2>
        <p>
          {claim.id} · Submitted {claim.date} · {claim.emirate}
        </p>
        <div className="detail-amount">
          <span>Estimated amount</span>
          <b>{claim.amount}</b>
        </div>
      </div>

      <div className="quote-estimate-disclaimer"><ShieldCheck size={16}/><span>This is a customer claim record in the Inshift prototype. It has not been transmitted to an insurer or claims administrator.</span></div>
      <div className="panel detail-list">
        <h2>Incident summary</h2>
        <p className="muted" style={{ marginBottom: 14 }}>
          {claim.description}
        </p>
        <div className="aside-line">
          <span>Supporting files</span>
          <b>{claim.files.length ? claim.files.join(', ') : 'None'}</b>
        </div>
        <div style={{ marginTop: 12 }}>
          <input
            id="claim-extra-upload"
            type="file"
            hidden
            multiple
            onChange={(e) => {
              const picked=Array.from<File>(e.target.files||[]);
              const allowed=['application/pdf','image/jpeg','image/png'];
              const valid=picked.filter(f=>allowed.includes(f.type)&&f.size<=5*1024*1024);
              if(valid.length!==picked.length) notify('Only PDF, JPG or PNG files up to 5 MB each are accepted.');
              if(valid.reduce((sum,f)=>sum+f.size,0)>8*1024*1024){notify('Please keep the combined upload under 8 MB.');return;}
              if(valid.length){
                const names=valid.map(f=>f.name);
                addClaimFiles(claim.id,names);
                Promise.all(valid.map(file=>new Promise<{name:string;size:string;dataUrl?:string;mimeType?:string}>((resolve)=>{
                  const reader=new FileReader();
                  reader.onload=()=>resolve({name:file.name,size:`${Math.max(1,Math.round(file.size/1024))} KB`,dataUrl:typeof reader.result==='string'?reader.result:undefined,mimeType:file.type});
                  reader.readAsDataURL(file);
                }))).then(items=>addDocuments(items,`Claim supporting documents · ${claim.id}`));
                notify(`${names.length} supporting file(s) saved to your account.`);
              }
            }}
          />
          <button
            className="outline-btn"
            onClick={() => document.getElementById('claim-extra-upload')?.click()}
          >
            <Upload size={15} /> Add supporting file
          </button>
        </div>
      </div>

      <div className="panel detail-list">
        <h2>Notes & updates</h2>
        {(claim.notes || []).length === 0 ? (
          <p className="muted">No follow-up notes yet.</p>
        ) : (
          (claim.notes || []).map((n, idx) => (
            <div className="aside-line" key={idx}>
              <span>
                <b>{n.author}</b> · {n.date}
              </span>
              <b>{n.text}</b>
            </div>
          ))
        )}
        <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
          <input
            value={noteText}
            onChange={(e) => setNoteText(e.target.value)}
            placeholder="Add a note to your claim record..."
            style={{ flex: 1 }}
          />
          <button
            className="primary"
            onClick={() => {
              if (!noteText.trim()) return;
              addClaimNote(claim.id, noteText);
              setNoteText('');
              notify('Note saved to your claim record.');
            }}
          >
            Send
          </button>
        </div>
      </div>

      <div className="panel detail-list">
        <div className="section-row">
          <h2>Claim timeline</h2>

        </div>
        {claim.timeline.map((t, i) => (
          <div className="timeline-item" key={t.title}>
            <i className={t.done ? 'filled' : ''}>{t.done ? <Check size={12} /> : i + 1}</i>
            <div>
              <b>{t.title}</b>
              <small>{t.date}</small>
              <p>{t.description}</p>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

function DocumentsPage({ onOpenModal }: { onOpenModal: (p: ModalPayload) => void }) {
  const { documents, addDocuments, notify } = useApp();

  return (
    <>
      <PageHead title="My documents" sub="Important files, ready when you need them." />
      <div
        className="upload-zone"
        onClick={() => document.getElementById('doc-upload')?.click()}
      >
        <input
          id="doc-upload"
          type="file"
          hidden
          multiple
          onChange={(e) => {
            const picked = Array.from<File>(e.target.files || []);
            if (!picked.length) return;
            const allowed = ['application/pdf', 'image/jpeg', 'image/png'];
            const files = picked.filter((f) => allowed.includes(f.type) && f.size <= 5 * 1024 * 1024);
            if (files.length !== picked.length) notify('Only PDF, JPG or PNG files up to 5 MB each are accepted.');
            if (!files.length) return;
            if (files.reduce((sum, f) => sum + f.size, 0) > 8 * 1024 * 1024) {
              notify('Please upload files with a combined size under 8 MB.');
              return;
            }
            Promise.all(
              files.map(
                (f) =>
                  new Promise<{ name: string; size: string; dataUrl: string; mimeType: string }>(
                    (resolve) => {
                      const reader = new FileReader();
                      reader.onload = () =>
                        resolve({
                          name: f.name,
                          size: `${Math.max(12, Math.round(f.size / 1024))} KB`,
                          dataUrl: typeof reader.result === 'string' ? reader.result : '',
                          mimeType: f.type,
                        });
                      reader.readAsDataURL(f);
                    }
                  )
              )
            ).then((list) => {
              addDocuments(list);
              notify(`${list.length} file(s) uploaded and saved.`);
            });
          }}
        />
        <div className="upload-icon">
          <Upload />
        </div>
        <h3>Upload a document</h3>
        <p>PDF, JPG or PNG · Max 5 MB per file · 8 MB total</p>
        <button className="outline-btn" type="button">
          Choose files
        </button>
      </div>

      <div className="section-row">
        <div>
          <h2>Saved documents</h2>
          <p>Documents associated with your account.</p>
        </div>
      </div>
      {!documents.length && <div className="empty-state panel"><div className="empty-icon"><FileText/></div><h2>No documents uploaded</h2><p>Your policy documents and uploaded files will be stored securely in your account.</p></div>}
      {documents.map((doc) => (
        <div className="doc-row" key={doc.id}>
          <div className="doc-icon">
            <FileText />
          </div>
          <div className="grow">
            <b>{doc.name}</b>
            <small>
              {doc.category} · {doc.size}
            </small>
          </div>
          <span className="status active">{doc.status}</span>
          <button
            className="round-arrow"
            onClick={() => onOpenModal({ type: 'doc-preview', doc })}
            aria-label="Preview document"
          >
            <Eye size={16} />
          </button>
        </div>
      ))}
    </>
  );
}

function LegalInfoPage() {
  const {document}=useParams<{document:string}>();
  const isPrivacy=document==='privacy';
  return <>
    <PageHead title={isPrivacy?'Privacy notice':'Terms of use'} sub="Customer information for the Inshift prototype."/>
    <div className="quote-estimate-disclaimer"><ShieldCheck size={16}/><span>Draft notice for product testing only. This is not a final legal document. Inshift must have UAE-qualified legal review and publish approved terms before onboarding real customers.</span></div>
    <div className="panel detail-list">
      <h2>{isPrivacy?'Privacy and personal information':'Using the Inshift prototype'}</h2>
      {isPrivacy?<><p>Inshift collects the account details you submit, including your name, email address and UAE mobile number, and stores account-linked quote, policy-record, claim-record, document, payment-simulation and support-request information in its SQLite database.</p><p>Uploaded documents are stored with your account record in this prototype. Access is intended to be restricted to the authenticated account owner. Do not upload real Emirates ID, medical, financial or other sensitive documents into this development environment.</p><p>Production deployment requires an approved privacy notice covering controller identity, purposes, lawful basis, recipients, cross-border transfers, retention, data-subject rights, security measures and contact details.</p></>:<><p>Inshift is a software prototype for exploring insurance customer journeys. Indicative prices, demo policy records, simulated payments and claim records do not create an insurance contract or provide insurance cover.</p><p>UAE PASS, insurer quotations, policy issuance, claims transmission, payment processing, garage network lookup and roadside dispatch are not connected unless explicitly integrated and verified.</p><p>Production terms must define the contracting entity, licensed insurance partners, product distribution role, customer responsibilities, payment terms, complaints process, limitations and applicable UAE law.</p></>}
      <div className="aside-line"><span>Document status</span><b>Draft · requires legal approval</b></div>
    </div>
  </>;
}

function GarageLocatorPage() {
  const {notify,submitSupportTicket}=useApp();
  const [emirate,setEmirate]=useState('Dubai');
  const [service,setService]=useState('Accident repair');
  const [area,setArea]=useState('');
  const requestLookup=()=>{
    const ticket=submitSupportTicket({subject:'Garage network lookup request',category:'Garage locator',description:`Requested garage network lookup. Emirate: ${emirate}. Area: ${area||'Not specified'}. Service: ${service}.`});
    notify(`Lookup request ${ticket.id} saved to your account.`);
  };
  return <>
    <PageHead title="Garage locator" sub="Find a repair location within your insurer's approved network."/>
    <div className="panel form-panel">
      <span className="eyebrow">GARAGE NETWORK</span><h2>Search by location and service</h2>
      <p className="muted">A live approved-garage directory is not connected yet. Submit a lookup request and it will be saved to your account.</p>
      <div className="form-grid">
        <label>Emirate<select value={emirate} onChange={e=>setEmirate(e.target.value)}>{['Dubai','Abu Dhabi','Sharjah','Ajman','Umm Al Quwain','Ras Al Khaimah','Fujairah'].map(x=><option key={x}>{x}</option>)}</select></label>
        <label>Service type<select value={service} onChange={e=>setService(e.target.value)}><option>Accident repair</option><option>Mechanical repair</option><option>Glass replacement</option><option>Vehicle inspection</option></select></label>
        <label>Area or neighbourhood<input value={area} onChange={e=>setArea(e.target.value)} placeholder="e.g. Al Quoz"/></label>
      </div>
      <div className="form-actions"><button className="primary" onClick={requestLookup}>Request garage lookup <ArrowRight size={16}/></button></div>
    </div>
    <div className="map-preview"><div className="map-road map-road-one"/><div className="map-road map-road-two"/><div className="map-road map-road-three"/><div className="map-placeholder-pin"><MapPin size={25}/></div><span>Verified network map</span></div>
    <div className="empty-state panel"><div className="empty-icon"><MapPin/></div><h2>Approved network not connected</h2><p>Garage listings, map pins, opening hours, contact details and directions will be populated from the selected insurer's verified network. Inshift will not display unverified garage listings.</p></div>
  </>;
}

function RoadsidePage() {
  const navigate=useNavigate();
  const {user,policies,submitSupportTicket,notify}=useApp();
  const motorPolicies=policies.filter(p=>p.kind==='motor');
  const [policyId,setPolicyId]=useState(motorPolicies[0]?.id||'');
  const [emirate,setEmirate]=useState('Dubai');
  const [location,setLocation]=useState('');
  const [vehicle,setVehicle]=useState('');
  const [phone,setPhone]=useState(user.mobile);
  const [issue,setIssue]=useState('Breakdown');
  const [details,setDetails]=useState('');
  const submit=(e:React.FormEvent)=>{
    e.preventDefault();
    if(!location.trim()||!phone.trim()){notify('Enter your current location and contact number.');return;}
    const ticket=submitSupportTicket({subject:'Roadside assistance request',category:'Roadside assistance',description:`Service: ${issue}. Policy: ${policyId||'Not selected'}. Vehicle: ${vehicle||'Not provided'}. Location: ${location}, ${emirate}. Contact: ${phone}. Details: ${details}`});
    notify(`Assistance request ${ticket.id} saved. No service provider has been dispatched.`);
    navigate('/support');
  };
  return <>
    <PageHead title="Roadside assistance" sub="Record a breakdown or request vehicle support."/>
    <div className="quote-estimate-disclaimer"><ShieldCheck size={16}/><span>Service dispatch is not connected in this prototype. Submitting this form saves a request to your Inshift account; it does not contact a recovery operator.</span></div>
    {!motorPolicies.length&&<div className="empty-inline"><p>No motor policy is linked to this account. You can still record a request, but coverage eligibility cannot be checked.</p></div>}
    <div className="panel form-panel">
      <span className="eyebrow">ASSISTANCE REQUEST</span><h2>Where do you need help?</h2>
      <form onSubmit={submit}>
        <div className="form-grid">
          <label>Service needed<select value={issue} onChange={e=>setIssue(e.target.value)}><option>Breakdown</option><option>Flat tyre</option><option>Battery jump-start</option><option>Towing</option><option>Accident recovery</option><option>Fuel assistance</option><option>Lockout assistance</option></select></label>
          <label>Related motor policy<select value={policyId} onChange={e=>setPolicyId(e.target.value)}><option value="">No policy selected</option>{motorPolicies.map(p=><option key={p.id} value={p.id}>{p.id} · {p.insuredItem}</option>)}</select></label>
          <label>Vehicle<input value={vehicle} onChange={e=>setVehicle(e.target.value)} placeholder="Make, model and colour"/></label>
          <label>Emirate<select value={emirate} onChange={e=>setEmirate(e.target.value)}>{['Dubai','Abu Dhabi','Sharjah','Ajman','Umm Al Quwain','Ras Al Khaimah','Fujairah'].map(x=><option key={x}>{x}</option>)}</select></label>
          <label>Current location<input value={location} onChange={e=>setLocation(e.target.value)} placeholder="Road, area, landmark or location details" required/></label>
          <label>Contact mobile<input type="tel" value={phone} onChange={e=>setPhone(e.target.value)} required/></label>
        </div>
        <label>Additional details<textarea rows={3} value={details} onChange={e=>setDetails(e.target.value)} placeholder="Describe the issue or any access instructions."/></label>
        <div className="form-actions"><button className="primary" type="submit">Save assistance request <ArrowRight size={16}/></button></div>
      </form>
    </div>
  </>;
}

function SupportPage({ onOpenModal }: { onOpenModal: (p: ModalPayload) => void }) {
  const navigate=useNavigate();
  const {submitSupportTicket,supportTickets,notify}=useApp();
  const [subject,setSubject]=useState('');
  const [category,setCategory]=useState('Policy enquiry');
  const [description,setDescription]=useState('');
  const faqs = [
    ['How do I download my policy documents?','Open My Policies, select a policy and choose Policy documents to view or download your schedule.'],
    ['How can I renew my insurance?','Visit My Policies, open the policy you want to renew, and click Renew policy.'],
    ['How do I submit and track a claim?','Open Claims, choose New claim and complete the incident details. You can follow progress from the claim tracking screen.'],
    ['Can I update my personal details?','Visit My Profile to update your name and preferences.'],
  ];
  const submit=(e:React.FormEvent)=>{
    e.preventDefault();
    if(subject.trim().length<4||description.trim().length<10){notify('Add a subject and a little more detail so we can help.');return;}
    const ticket=submitSupportTicket({subject,category,description});
    setSubject('');setDescription('');notify(`Support request ${ticket.id} submitted.`);
  };
  return <>
    <PageHead title="Help & support" sub="Get help with your policy, quote, claim or account."/>
    <div className="support-hero"><div className="support-bubble"><LifeBuoy size={35}/></div><div><h2>We're here for you.</h2><p>Send a request and keep track of your conversation.</p></div></div>
    <div className="support-grid">
      <button onClick={()=>onOpenModal({type:'contact'})}><Phone/><b>Call support</b><small>Speak to our team</small><span>Contact details</span></button>
      <button onClick={()=>onOpenModal({type:'contact'})}><Mail/><b>Email support</b><small>Contact our team</small><span>Contact details</span></button>
      <button onClick={()=>onOpenModal({type:'contact'})}><MapPin/><b>Find assistance</b><small>Garage and service help</small><span>Explore assistance</span></button>
    </div>
    <div className="panel form-panel support-form">
      <span className="eyebrow">CUSTOMER SERVICE</span><h2>Send us a message</h2>
      <form onSubmit={submit}>
        <label>Enquiry category<select value={category} onChange={e=>setCategory(e.target.value)}><option>Policy enquiry</option><option>Quote assistance</option><option>Claims support</option><option>Payment enquiry</option><option>Document request</option><option>Complaint</option><option>Other</option></select></label>
        <label>Subject<input value={subject} onChange={e=>setSubject(e.target.value)} placeholder="Briefly describe your request" required minLength={4}/></label>
        <label>Message<textarea rows={4} value={description} onChange={e=>setDescription(e.target.value)} placeholder="Tell us how we can help…" required minLength={10}/></label>
        <div className="form-actions"><button className="primary" type="submit">Submit enquiry <ArrowRight size={16}/></button></div>
      </form>
    </div>
    {supportTickets.length>0&&<><div className="section-row"><div><h2>Your enquiries</h2><p>Requests linked to your account.</p></div></div>{supportTickets.map((ticket:any)=><div className="doc-row" key={ticket.id}><div className="doc-icon"><Mail/></div><div className="grow"><b>{ticket.subject}</b><small>{ticket.id} · {ticket.category} · {ticket.createdAt}</small></div><span className="status review">{ticket.status}</span></div>)}</>}
    <div className="section-row"><div><h2>Frequently asked questions</h2><p>Quick answers to common questions.</p></div></div>
    {faqs.map(([q,a])=><details className="faq" key={q}><summary>{q}<ChevronDown size={17}/></summary><p>{a}</p></details>)}
  </>;
}

function PaymentsPage() {
  const { payments } = useApp();
  const totalPaid = payments.reduce((sum, p) => sum + p.amountNum, 0);

  return (
    <>
      <PageHead title="Payments" sub="Your payment activity and upcoming payments." />
      <div className="summary-strip">
        <div>
          <span>Simulated payments this year</span>
          <b>AED {totalPaid.toLocaleString()}</b>
        </div>
        <div>
          <span>Upcoming</span>
          <b>AED 0</b>
        </div>
        <div>
          <span>Default method</span>
          <b>{payments[0]?.method || 'No payment method'}</b>
        </div>
      </div>
      <div className="panel">
        <h2>Recent transactions</h2>
        {!payments.length && <div className="empty-inline"><p>No payment transactions yet.</p></div>}
        {payments.map((p) => (
          <div className="doc-row" key={p.id}>
            <div className="doc-icon">
              <CreditCard />
            </div>
            <div className="grow">
              <b>{p.title}</b>
              <small>
                {p.date} · {p.method}
              </small>
            </div>
            <b>{p.amount}</b>
            <span className={`status ${p.status === 'Demo payment' ? 'demo' : 'active'}`}>{p.status}</span>
            <button
              className="round-arrow"
              onClick={() => downloadPaymentReceipt(p)}
              aria-label="Download receipt"
              title="Download receipt"
            >
              <Download size={15} />
            </button>
          </div>
        ))}
      </div>
    </>
  );
}

function NotificationsPage() {
  const { notifications, markNotificationRead, markAllNotificationsRead } = useApp();

  return (
    <>
      <PageHead title="Notifications" sub="The latest updates from your Inshift account." />
      <div className="section-row">
        <div />
        <button className="link-btn" onClick={markAllNotificationsRead}>
          Mark all as read
        </button>
      </div>
      {notifications.map((n) => (
        <div
          className="notification-row"
          key={n.id}
          style={{ opacity: n.read ? 0.7 : 1, cursor: 'pointer' }}
          onClick={() => markNotificationRead(n.id)}
        >
          <div className="notification-icon">
            <Bell />
          </div>
          <div className="grow">
            <b>{n.title}</b>
            <p>{n.message}</p>
            <small>{n.date}</small>
          </div>
          {!n.read && <span className="status active">New</span>}
        </div>
      ))}
    </>
  );
}

function ProfilePage({ onOpenModal }: { onOpenModal: (p: ModalPayload) => void }) {
  const { user, lang, setLang, logout, updateProfile, notify } = useApp();
  const initials = user.name.trim().charAt(0).toUpperCase() || 'U';

  return (
    <>
      <PageHead title="My profile" sub="Your account details and preferences." />
      <div className="profile-card">
        <div className="avatar">{initials}</div>
        <div className="grow">
          <h2>{user.name}</h2>
          <p>
            {user.mobile} · {user.email}
          </p>
          <span className="status active">
            {user.verified ? 'Account verified' : 'Verification pending'}
          </span>
        </div>
        <button className="outline-btn" onClick={() => onOpenModal({ type: 'edit-profile' })}>
          Edit profile
        </button>
      </div>

      <div className="panel settings-list">
        <button onClick={() => onOpenModal({ type: 'edit-profile' })}>
          <UserRound size={19} />
          <span>
            <b>Personal information</b>
            <small>Manage your profile details</small>
          </span>
          <ChevronRight size={18} />
        </button>
        <button
          onClick={() => notify('UAE PASS verification will be available after Inshift completes its official service-provider integration.')}
        >
          <ShieldCheck size={19} />
          <span>
            <b>Identity verification</b>
            <small>{user.verified ? 'Account verification complete' : 'Official UAE PASS integration pending'}</small>
          </span>
          <ChevronRight size={18} />
        </button>
        <button onClick={() => setLang(lang === 'EN' ? 'AR' : 'EN')}>
          <Languages size={19} />
          <span>
            <b>Language</b>
            <small>Current: {lang === 'EN' ? 'English' : 'العربية'}</small>
          </span>
          <ChevronRight size={18} />
        </button>
        <button onClick={() => onOpenModal({ type: 'settings' })}>
          <Settings size={19} />
          <span>
            <b>App preferences</b>
            <small>Privacy and security</small>
          </span>
          <ChevronRight size={18} />
        </button>
      </div>

      <button className="logout" onClick={logout}>
        <LogOut size={17} /> Sign out
      </button>
    </>
  );
}

function AppShell() {
  const { authed, authReady, user, lang, setLang, claims, notifications, toast } = useApp();
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [modal, setModal] = useState<ModalPayload | null>(null);
  const [mobileMenu, setMobileMenu] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    setMobileMenu(false);
    window.scrollTo(0, 0);
  }, [location.pathname]);

  useEffect(() => {
    document.body.style.overflow = mobileMenu ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenu]);

  useEffect(() => {
    if ('serviceWorker' in navigator && import.meta.env.PROD) {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }
  }, []);

  if (!authReady) {
    return <div className="auth-loading"><img src="/assets/inshift-logo.png" alt="" /><span>Preparing your secure session…</span></div>;
  }

  if (!authed && location.pathname.startsWith('/legal/')) {
    return <LegalInfoPage />;
  }

  if (!authed) {
    return (
      <>
        <AuthPages mode={authMode} onSwitchMode={setAuthMode} />
        {modal && <Modal payload={modal} onClose={() => setModal(null)} />}
        {toast && (
          <div className="toast">
            <CheckCircle2 size={17} />
            {toast}
          </div>
        )}
      </>
    );
  }

  const navItems: [string, string, any][] = [
    ['/home', t(lang, 'home'), Home],
    ['/explore', t(lang, 'explore'), Shield],
    ['/quotes', 'Saved quotes', FileText],
    ['/policies', t(lang, 'policies'), ClipboardList],
    ['/claims', t(lang, 'claims'), CheckCircle2],
    ['/documents', t(lang, 'documents'), FileText],
    ['/support', t(lang, 'support'), LifeBuoy],
  ];

  const isActive = (path: string) =>
    location.pathname === path || location.pathname.startsWith(path + '/');

  const unread = notifications.some((n) => !n.read);
  const initials = user.name.trim().charAt(0).toUpperCase() || 'U';

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileMenu ? 'show' : ''}`}>
        <div className="side-brand">
          <Logo />
          <button className="close-menu" onClick={() => setMobileMenu(false)} aria-label="Close menu">
            <X />
          </button>
        </div>
        <div className="side-label">{t(lang, 'workspace')}</div>
        <nav>
          {navItems.map(([path, label, Icon]) => (
            <button
              key={path}
              className={isActive(path) ? 'active' : ''}
              onClick={() => navigate(path)}
            >
              <Icon size={19} />
              {label}
              {path === '/claims' && <span className="nav-count">{claims.length}</span>}
            </button>
          ))}
        </nav>

        <div className="side-label other-label">Services</div>
        <nav>
          <button className={isActive('/roadside') ? 'active' : ''} onClick={() => navigate('/roadside')}><CarFront size={19}/>Roadside assistance</button>
          <button className={isActive('/garages') ? 'active' : ''} onClick={() => navigate('/garages')}><MapPin size={19}/>Garage locator</button>
        </nav>
        <div className="side-label other-label">{t(lang, 'account')}</div>
        <nav>
          <button
            className={isActive('/payments') ? 'active' : ''}
            onClick={() => navigate('/payments')}
          >
            <Wallet size={19} />
            {t(lang, 'payments')}
          </button>
          <button
            className={isActive('/profile') ? 'active' : ''}
            onClick={() => navigate('/profile')}
          >
            <UserRound size={19} />
            {t(lang, 'profile')}
          </button>
          <button
            className={isActive('/notifications') ? 'active' : ''}
            onClick={() => navigate('/notifications')}
          >
            <Bell size={19} />
            {t(lang, 'notifications')}
            {unread && <span className="notification-dot" />}
          </button>
        </nav>

        <div className="sidebar-bottom">
          <div className="help-card">
            <div className="help-icon">
              <CircleHelp />
            </div>
            <b>Need a hand?</b>
            <p>Our support team is ready to help.</p>
            <button onClick={() => navigate('/support')}>
              Get support <ArrowRight size={14} />
            </button>
          </div>
          <div className="side-user">
            <div className="avatar small-avatar">{initials}</div>
            <div className="grow">
              <b>{user.name}</b>
              <small>Personal account</small>
            </div>
            <button onClick={() => navigate('/profile')} aria-label="Profile settings">
              <Settings size={17} />
            </button>
          </div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <button className="mobile-menu" onClick={() => setMobileMenu(true)} aria-label="Open menu">
            <Menu />
          </button>
          <div className="breadcrumbs">
            <img src="/assets/inshift-logo.png" alt="Inshift" style={{ height: 60, width: 'auto', display: 'block' }} />
          </div>
          <div className="top-actions">
            <button
              className="icon-btn top-bell"
              onClick={() => navigate('/notifications')}
              aria-label="Notifications"
            >
              <Bell size={18} />
              {unread && <i />}
            </button>
            <button className="top-avatar" onClick={() => navigate('/profile')}>
              {initials}
            </button>
          </div>
        </header>

        <div className="page-content">
          <Routes>
            <Route path="/home" element={<HomePage />} />
            <Route path="/explore" element={<ExplorePage onOpenModal={setModal} />} />
            <Route path="/quotes" element={<QuotesPage />} />
            <Route path="/quote/:kind" element={<QuotePage onOpenModal={setModal} />} />
            <Route path="/policies" element={<PoliciesPage />} />
            <Route path="/policies/:id" element={<PolicyDetailPage onOpenModal={setModal} />} />
            <Route path="/claims" element={<ClaimsPage />} />
            <Route path="/claims/new" element={<ClaimNewPage />} />
            <Route path="/claims/:id" element={<ClaimDetailPage />} />
            <Route path="/documents" element={<DocumentsPage onOpenModal={setModal} />} />
            <Route path="/support" element={<SupportPage onOpenModal={setModal} />} />
            <Route path="/garages" element={<GarageLocatorPage />} />
            <Route path="/roadside" element={<RoadsidePage />} />
            <Route path="/legal/:document" element={<LegalInfoPage />} />
            <Route path="/payments" element={<PaymentsPage />} />
            <Route path="/notifications" element={<NotificationsPage />} />
            <Route path="/profile" element={<ProfilePage onOpenModal={setModal} />} />
            <Route path="*" element={<Navigate to="/home" replace />} />
          </Routes>

          <footer className="app-footer">
            <span>© 2026 Inshift. All rights reserved.</span>
            <span>UAE Insurance Hub</span>
          </footer>
        </div>
      </main>

      <nav className="mobile-bottom-nav" aria-label="Main navigation">
        {navItems.slice(0, 5).map(([path, label, Icon]) => (
          <button
            key={path}
            className={isActive(path) ? 'active' : ''}
            onClick={() => navigate(path)}
          >
            <Icon size={19} />
            <span>{label.split(' ')[0]}</span>
          </button>
        ))}
      </nav>

      {mobileMenu && <div className="scrim" onClick={() => setMobileMenu(false)} />}
      {modal && <Modal payload={modal} onClose={() => setModal(null)} />}
      {toast && (
        <div className="toast">
          <CheckCircle2 size={17} />
          {toast}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}
