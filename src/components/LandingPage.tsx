import Link from "next/link";
import {
  Activity, ArrowDownLeft, ArrowLeftRight, ArrowRight,
  Banknote, BriefcaseBusiness, Building2, Check, ChevronRight, CircleDollarSign,
  FileText, HandCoins, Landmark, LockKeyhole, ShieldCheck, UsersRound, WalletCards,
} from "lucide-react";
import LandingNav from "@/components/LandingNav";

const capabilities = [
  { icon: WalletCards, title: "Account management", description: "Open and maintain customer accounts with role-aware access and clear account records." },
  { icon: ArrowLeftRight, title: "Transfers", description: "Review transfer details, validate account limits, and follow ledger activity." },
  { icon: ArrowDownLeft, title: "Deposits and withdrawals", description: "Submit requests and move them through staff review with visible status." },
  { icon: HandCoins, title: "Loan workflows", description: "Track applications through review, decisions, disbursement, and repayment." },
  { icon: Activity, title: "Transaction history", description: "Search account activity and review clear, dated transaction records." },
  { icon: FileText, title: "Account statements", description: "Review account activity and export statements as PDF or CSV." },
];

const workspaces = [
  { name: "Customer", icon: UsersRound, description: "A focused view of accounts, balances, requests, transfers, loans, and statements.", items: ["Manage linked accounts", "Submit and track requests", "Review account activity"] },
  { name: "Staff", icon: BriefcaseBusiness, description: "Tools for customer onboarding and day-to-day operations review.", items: ["Register customers", "Review deposit and withdrawal queues", "Assist with loan applications"] },
  { name: "Admin", icon: Building2, description: "A broader view of access, accounts, risk, lending, and system activity.", items: ["Manage users and accounts", "Review lending decisions", "Monitor operational activity"] },
];

export default function LandingPage() {
  return (
    <main className="landing-page" id="home">
      <LandingNav />

      <div className="landing-disclosure" role="note">
        <div className="landing-container landing-disclosure-inner">
          <span className="landing-disclosure-mark"><ShieldCheck size={15} /></span>
          <p><strong>Banking management software simulator.</strong> NexaLedger is an educational software project, not a bank or financial service. Use fictional information only.</p>
        </div>
      </div>

      <section className="landing-hero" aria-labelledby="landing-title">
        <div className="landing-container landing-hero-grid">
          <div className="landing-hero-copy">
            <p className="landing-kicker"><span /> NEXALEDGER BANKING MANAGEMENT SYSTEM</p>
            <h1 id="landing-title">Banking operations,<br /><span>clearly connected.</span></h1>
            <p className="landing-hero-description">A role-based system for managing accounts, requests, transfers, lending, and transaction records in one consistent workspace.</p>
            <div className="landing-hero-actions">
              <Link className="landing-button" href="/login">Sign in to the system <ArrowRight size={17} /></Link>
              <Link className="landing-button-secondary" href="/register">Create a customer account <ChevronRight size={17} /></Link>
            </div>
            <div className="landing-hero-meta"><span><Check size={15} /> Role-based workspaces</span><span><Check size={15} /> Connected workflows</span><span><Check size={15} /> PDF and CSV statements</span></div>
          </div>

          <div className="landing-workflow-card" aria-label="Connected banking workflow overview">
            <div className="landing-workflow-heading">
              <div><p className="landing-workflow-eyebrow">SYSTEM OVERVIEW</p><h2>One connected workflow</h2></div>
              <span className="landing-workflow-icon"><Landmark size={19} /></span>
            </div>
            <p className="landing-workflow-copy">Customer activity moves through clear operational steps, with access shaped by each user&apos;s role.</p>
            <div className="landing-flow-list">
              <div className="landing-flow-step"><span className="landing-flow-icon"><WalletCards size={17} /></span><span><strong>Accounts</strong><small>Customer and account records</small></span><span className="landing-flow-index">01</span></div>
              <div className="landing-flow-connector" />
              <div className="landing-flow-step"><span className="landing-flow-icon"><CircleDollarSign size={17} /></span><span><strong>Requests</strong><small>Transfers, deposits, withdrawals</small></span><span className="landing-flow-index">02</span></div>
              <div className="landing-flow-connector" />
              <div className="landing-flow-step"><span className="landing-flow-icon"><ShieldCheck size={17} /></span><span><strong>Review</strong><small>Staff and admin decisions</small></span><span className="landing-flow-index">03</span></div>
              <div className="landing-flow-connector" />
              <div className="landing-flow-step"><span className="landing-flow-icon"><Activity size={17} /></span><span><strong>Records</strong><small>Transactions and statements</small></span><span className="landing-flow-index">04</span></div>
            </div>
            <div className="landing-workflow-foot"><span className="landing-status-dot" /> Internal software simulation <span className="landing-workflow-separator" /> No bank network connected</div>
          </div>
        </div>
        <div className="landing-hero-gridline" aria-hidden="true" />
      </section>

      <section className="landing-capabilities landing-section" id="platform" aria-labelledby="capabilities-title">
        <div className="landing-container">
          <div className="landing-section-heading">
            <div><p className="landing-kicker">BANKING WORKFLOWS</p><h2 id="capabilities-title">The tools teams need<br className="desktop-only" /> to keep work moving.</h2></div>
            <p>Each screen is connected to the application&apos;s account, request, and transaction workflows.</p>
          </div>
          <div className="landing-feature-grid">
            {capabilities.map(({ icon: Icon, title, description }, index) => (
              <article className="landing-feature-card" key={title}>
                <span className={`landing-feature-icon tone-${index % 4}`}><Icon size={20} strokeWidth={1.8} /></span>
                <h3>{title}</h3><p>{description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="landing-roles landing-section" id="workspaces" aria-labelledby="roles-title">
        <div className="landing-container">
          <div className="landing-section-heading">
            <div><p className="landing-kicker">THREE ROLE-BASED WORKSPACES</p><h2 id="roles-title">The right view for<br className="desktop-only" /> every responsibility.</h2></div>
            <p>Authentication and server-side role checks keep each workspace focused on the tasks available to that role.</p>
          </div>
          <div className="landing-role-grid">
            {workspaces.map(({ name, icon: Icon, description, items }) => (
              <article className="landing-role-card" key={name}>
                <div className="landing-role-heading"><span><Icon size={19} /></span><span className="landing-role-label">{name.toUpperCase()} WORKSPACE</span></div>
                <h3>{name}</h3><p className="landing-role-description">{description}</p>
                <ul>{items.map((item) => <li key={item}><Check size={15} />{item}</li>)}</ul>
                <Link className="landing-role-link" href="/login">Sign in <ArrowRight size={15} /></Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="landing-controls" id="controls" aria-labelledby="controls-title">
        <div className="landing-container landing-controls-grid">
          <div><p className="landing-kicker">BUILT FOR CLEAR OPERATIONS</p><h2 id="controls-title">Structured workflows.<br /><span>Visible decisions.</span></h2><p>NexaLedger demonstrates common banking-management software patterns. It is a simulator for learning and evaluation, not a production financial institution.</p><Link className="landing-button-secondary" href="/login">Open the sign-in page <ArrowRight size={16} /></Link></div>
          <div className="landing-controls-list">
            <article><span><LockKeyhole size={18} /></span><div><h3>Authenticated sessions</h3><p>Signed-in access is managed through protected application sessions.</p></div></article>
            <article><span><UsersRound size={18} /></span><div><h3>Role-aware access</h3><p>Customer, Staff, and Admin screens use role checks for access.</p></div></article>
            <article><span><ShieldCheck size={18} /></span><div><h3>Validated operations</h3><p>Banking requests are checked by server-side validation and workflow rules.</p></div></article>
            <article><span><Banknote size={18} /></span><div><h3>Simulation only</h3><p>No real deposits, payments, banking network, or financial services are connected.</p></div></article>
          </div>
        </div>
      </section>

      <footer className="landing-footer">
        <div className="landing-container">
          <div className="landing-footer-main">
            <div className="landing-footer-brand"><Link className="landing-brand" href="/" aria-label="NexaLedger home"><span className="landing-brand-mark"><Landmark size={19} /></span><span>NexaLedger<span className="landing-brand-dot">.</span></span></Link><p>Banking management software simulator for educational use.</p></div>
            <div className="landing-footer-column"><h3>System</h3><a href="#platform">Workflows</a><a href="#workspaces">Workspaces</a><a href="#controls">System controls</a></div>
            <div className="landing-footer-column"><h3>Workflows</h3><Link href="/login">Accounts and transactions</Link><Link href="/login">Deposits and withdrawals</Link><Link href="/login">Transfers and loans</Link><Link href="/login">Statements</Link></div>
            <div className="landing-footer-column"><h3>Access</h3><Link href="/login">Sign in</Link><Link href="/register">Create a customer account</Link></div>
          </div>
          <div className="landing-footer-bottom"><span>© {new Date().getFullYear()} NexaLedger</span><span>Educational software simulator. Not a real bank or financial service.</span></div>
        </div>
      </footer>
    </main>
  );
}
