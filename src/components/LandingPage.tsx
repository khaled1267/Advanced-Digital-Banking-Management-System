import Link from "next/link";
import {
  ArrowDownLeft, ArrowRight, ArrowUpRight, Banknote,
  BriefcaseBusiness, Building2, Check, ChevronRight, Clock3, CreditCard,
  FileDown, FileSpreadsheet, Landmark, LockKeyhole, RefreshCw, ShieldCheck,
  UsersRound, Wallet, WalletCards,
} from "lucide-react";
import BankingPreview from "@/components/BankingPreview";
import LandingNav from "@/components/LandingNav";

const features = [
  { icon: WalletCards, title: "Account management", description: "Keep your banking accounts and balances organized in one place." },
  { icon: ArrowUpRight, title: "Fund transfers", description: "Move funds between accounts with validated transfer requests." },
  { icon: Banknote, title: "Deposit management", description: "Submit deposit requests and follow their progress." },
  { icon: ArrowDownLeft, title: "Withdrawal management", description: "Request withdrawals and track each request through review." },
  { icon: BriefcaseBusiness, title: "Loan management", description: "Apply for loans and follow review, approval and repayment details." },
  { icon: RefreshCw, title: "Transaction history", description: "Review account activity with clear transaction records." },
  { icon: FileDown, title: "PDF statements", description: "Download account statements as portable PDF documents." },
  { icon: FileSpreadsheet, title: "CSV statements", description: "Export statement data as CSV for your records." },
];

const roles = [
  { name: "Customer", icon: UsersRound, label: "CUSTOMER DEMO WORKSPACE", items: ["View sample accounts and activity", "Explore simulated deposit and withdrawal requests", "Review example loan and statement workflows"] },
  { name: "Staff", icon: BriefcaseBusiness, label: "CUSTOMER OPERATIONS", items: ["Register sample customers and create demo accounts", "Review simulated workflow requests", "Review and forward loan applications"] },
  { name: "Admin", icon: Building2, label: "PLATFORM OVERSIGHT", items: ["Manage users and accounts", "Review and manage loan applications", "Monitor simulated activity"] },
];

export default function LandingPage() {
  return (
    <main className="landing-page" id="home">
      <LandingNav />

      <aside className="landing-demo-notice" aria-label="Educational demo notice">
        <div className="landing-container">
          <p className="landing-notice-title">EDUCATIONAL DEMO ONLY —</p>
          <p>NexaLedger is a software learning project that simulates banking workflows. It is not a real bank, financial institution, or financial service provider. It is not affiliated with or authorized by any real bank. Never enter real banking passwords, card details, PINs, or personal financial information.</p>
        </div>
      </aside>

      <section className="landing-hero">
        <div className="landing-hero-wash" />
        <div className="landing-container landing-hero-copy">
          <a className="landing-eyebrow" href="#features"><span><Landmark size={13} /></span> Learn with simulated banking workflows <ChevronRight size={14} /></a>
          <h1>Learn banking workflows.<br /><span>Explore by simulation.</span></h1>
          <p>Explore sample accounts, transfers, deposits, withdrawals, loans, and statements in an educational software project. No real money or financial services are involved.</p>
          <div className="landing-hero-actions">
            <Link className="landing-button" href="/register">Create a demo account <ArrowUpRight size={17} /></Link>
            <a className="landing-button-quiet" href="#features">Explore features <ArrowRight size={16} /></a>
          </div>
          <div className="landing-proof"><span className="landing-proof-icon"><Check size={16} /></span><span>Fictional sample data</span><i /> <span>Simulated BDT workflows</span></div>
        </div>
        <div className="landing-container landing-preview-wrap"><BankingPreview /></div>
        <div className="landing-hero-orb landing-hero-orb-one" /><div className="landing-hero-orb landing-hero-orb-two" />
      </section>

      <section className="landing-trust-strip" aria-label="Demo details"><div className="landing-container landing-trust-inner"><span><UsersRound size={17} /> Educational project</span><i /><span><Check size={16} /> Simulated requests</span><i /><span><Landmark size={17} /> Fictional BDT examples</span><i /><span><WalletCards size={16} /> No real money</span></div></section>

      <section className="landing-section landing-features" id="features">
        <div className="landing-container">
          <div className="landing-section-heading"><div><span className="landing-kicker">SIMULATED WORKFLOWS</span><h2>Explore common banking<br className="desktop-only" /> workflows in a demo.</h2></div><p>Educational examples show how account and transaction workflows can be represented in software.</p></div>
          <div className="landing-feature-grid">{features.map(({ icon: Icon, title, description }, index) => <article className="landing-feature-card" key={title}><span className={`landing-feature-icon tone-${index % 4}`}><Icon size={20} strokeWidth={1.8} /></span><span className="landing-feature-arrow"><ArrowUpRight size={16} /></span><h3>{title}</h3><p>{description}</p></article>)}</div>
        </div>
      </section>

      <section className="landing-showcase" id="solutions">
        <div className="landing-container landing-showcase-grid">
          <div className="landing-showcase-copy"><span className="landing-kicker">A SOFTWARE DEMONSTRATION</span><h2>Sample data,<br />for learning.</h2><p>Explore fictional account summaries, sample activity, and common workflow screens. No real financial accounts or services are connected.</p><ul><li><Check size={16} /> View fictional account examples</li><li><Check size={16} /> Follow simulated transaction activity</li><li><Check size={16} /> Explore sample statements</li></ul><Link className="landing-text-link" href="/register">Create a demo account <ArrowRight size={16} /></Link></div>
          <div className="landing-showcase-art"><div className="showcase-glow" /><div className="showcase-mini-card"><div><span className="showcase-mini-icon"><Wallet size={17} /></span><span className="showcase-mini-menu">•••</span></div><small>Sample account balance</small><strong>৳ 248,560<span>.00</span></strong><div className="showcase-mini-bottom"><span>BDT · illustrative</span><span>↗ 8.2%</span></div><svg viewBox="0 0 360 70" preserveAspectRatio="none" aria-hidden="true"><path d="M0 54 C24 52 31 37 54 42 S86 51 110 31 S146 43 168 29 S209 33 231 17 S267 35 289 20 S326 14 360 3" fill="none" stroke="currentColor" strokeWidth="2.5" /><path d="M0 54 C24 52 31 37 54 42 S86 51 110 31 S146 43 168 29 S209 33 231 17 S267 35 289 20 S326 14 360 3 V70 H0Z" fill="url(#showcase-fill)" opacity=".17" /><defs><linearGradient id="showcase-fill" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#5C80FF"/><stop offset="1" stopColor="#5C80FF" stopOpacity="0"/></linearGradient></defs></svg></div><div className="showcase-float-chip"><span><ArrowDownLeft size={15} /></span><div><small>Sample money in</small><b>৳ 84,000</b></div><i>+12.4%</i></div><div className="showcase-caption"><span><span /> Illustrative preview</span><small>No real account data</small></div></div>
        </div>
      </section>

      <section className="landing-section landing-how" id="about">
        <div className="landing-container"><div className="landing-centered-heading"><span className="landing-kicker">LEARN BY EXPLORING</span><h2>Three steps through a simulation.</h2><p>Use fictional test information to explore the software demo.</p></div><div className="landing-step-grid"><article><span className="landing-step-number">01</span><span className="landing-step-icon"><UsersRound size={20} /></span><h3>Create a demo account</h3><p>Register with fictional information for this educational project.</p></article><div className="landing-step-connector" /><article><span className="landing-step-number">02</span><span className="landing-step-icon"><CreditCard size={20} /></span><h3>Explore sample workflows</h3><p>View simulated accounts and submit fictional workflow requests.</p></article><div className="landing-step-connector" /><article><span className="landing-step-number">03</span><span className="landing-step-icon"><Clock3 size={20} /></span><h3>Review sample activity</h3><p>See illustrative transaction history and sample statements.</p></article></div></div>
      </section>

      <section className="landing-section landing-roles" aria-labelledby="roles-title"><div className="landing-container"><div className="landing-section-heading"><div><span className="landing-kicker">SIMULATED WORKSPACES</span><h2 id="roles-title">Explore simulated workflows<br className="desktop-only" /> for different roles.</h2></div><p>Each demo workspace shows sample tasks and role-based access in this educational project.</p></div><div className="landing-role-grid">{roles.map(({ name, icon: Icon, label, items }) => <article className="landing-role-card" key={name}><div className="landing-role-heading"><span><Icon size={19} /></span><span className="landing-role-label">{label}</span></div><h3>{name}</h3><ul>{items.map((item) => <li key={item}><Check size={15} />{item}</li>)}</ul></article>)}</div></div></section>

      <section className="landing-security" id="security"><div className="landing-container landing-security-grid"><div><span className="landing-kicker">APPLICATION SECURITY (DEMO)</span><h2>Software controls<br /><span>for this simulator.</span></h2><p>This project demonstrates application controls such as authenticated sessions, role checks, and server-side input validation. These do not make it a real banking service.</p><Link className="landing-security-link" href="/login">Sign in to the demo <ArrowRight size={16} /></Link></div><div className="landing-security-list"><article><span><LockKeyhole size={19} /></span><div><h3>HTTP-only session cookie</h3><p>The demo stores its application session token in an HTTP-only cookie.</p></div></article><article><span><UsersRound size={19} /></span><div><h3>Role-based access</h3><p>Demo pages and operations check the signed-in user&apos;s application role.</p></div></article><article><span><ShieldCheck size={19} /></span><div><h3>Server-side validation</h3><p>Demo requests are checked against application validation rules.</p></div></article></div></div></section>

      <section className="landing-cta"><div className="landing-container landing-cta-inner"><div><span>NEXALEDGER BANKING SIMULATOR</span><h2>Explore a banking<br />software demo.</h2><p>Learn about simulated account and transaction workflows.</p></div><Link className="landing-button landing-button-light" href="/register">Create a demo account <ArrowUpRight size={17} /></Link><div className="landing-cta-decoration" /></div></section>

      <footer className="landing-footer"><div className="landing-container"><div className="landing-footer-main"><div className="landing-footer-brand"><Link className="landing-brand" href="/" aria-label="NexaLedger Banking Simulator home"><span className="landing-brand-mark"><Landmark size={19} /></span><span>NexaLedger<span className="landing-brand-dot">.</span></span></Link><p>An educational software project demonstrating simulated banking workflows.</p></div><div className="landing-footer-column"><h3>Explore</h3><a href="#features">Features</a><a href="#solutions">Solutions</a><a href="#security">Security</a><a href="#about">About</a></div><div className="landing-footer-column"><h3>Demo workflows</h3><a href="#features">Sample accounts & transfers</a><a href="#features">Simulated deposits & withdrawals</a><a href="#features">Sample loans & transactions</a><a href="#features">Illustrative statements</a></div><div className="landing-footer-column"><h3>Demo account</h3><Link href="/login">Log in</Link><Link href="/register">Create a demo account</Link></div></div><div className="landing-footer-bottom"><span>© {new Date().getFullYear()} NexaLedger Banking Simulator.</span> <div className="text-2xl font-bold ">Developed by Khaled Mahmud</div><span>NexaLedger Banking Simulator — Educational software project. Not a real bank or financial institution. Not affiliated with any real bank.</span></div></div></footer>
    </main>
  );
}
// khaled mahmud
