import Link from "next/link";
import {
  Activity,
  ArrowLeftRight,
  ArrowRight,
  BarChart3,
  BriefcaseBusiness,
  Building2,
  Check,
  Compass,
  FileSpreadsheet,
  HandCoins,
  Landmark,
  Layers,
  LockKeyhole,
  ShieldCheck,
  UserCheck,
  Users,
  WalletCards,
} from "lucide-react";
import LandingNav from "@/components/LandingNav";
import HeroSceneLoader from "@/components/landing/HeroSceneLoader";
import ScrollReveal from "@/components/landing/ScrollReveal";
import "@/components/landing/landing.css";

const highlights = [
  {
    icon: WalletCards,
    title: "Account Management",
    subtitle: "Structured customer & account records",
  },
  {
    icon: ArrowLeftRight,
    title: "Transaction Workflows",
    subtitle: "Deposits, withdrawals & transfers",
  },
  {
    icon: HandCoins,
    title: "Loan Management",
    subtitle: "Applications, review & repayments",
  },
  {
    icon: BarChart3,
    title: "Reporting & Analytics",
    subtitle: "Statements & activity dashboards",
  },
] as const;

const features = [
  {
    icon: WalletCards,
    title: "Account Management",
    description:
      "Manage customer accounts and organize account-related information.",
  },
  {
    icon: ArrowLeftRight,
    title: "Transaction Management",
    description:
      "Handle deposits, withdrawals, transfers and transaction review workflows.",
  },
  {
    icon: HandCoins,
    title: "Loan Management",
    description:
      "Organize loan applications, review processes and repayment schedules.",
  },
  {
    icon: Users,
    title: "User & Role Management",
    description:
      "Support different operational roles with dedicated workspaces.",
  },
  {
    icon: FileSpreadsheet,
    title: "Statements & Reports",
    description:
      "View transaction records and generate structured reports.",
  },
  {
    icon: BarChart3,
    title: "Analytics Dashboard",
    description:
      "Understand operational activity through organized dashboard visualizations.",
  },
] as const;

const steps = [
  {
    number: "01",
    icon: LockKeyhole,
    title: "Access Your Workspace",
    description:
      "Sign in through the existing authentication system and access your assigned workspace.",
  },
  {
    number: "02",
    icon: Layers,
    title: "Manage Banking Activities",
    description:
      "Work with the account, transaction, loan and operational tools available to your role.",
  },
  {
    number: "03",
    icon: Compass,
    title: "Review and Understand",
    description:
      "Explore records, statements and dashboard insights.",
  },
] as const;

const roles = [
  {
    name: "ADMIN",
    title: "Admin",
    icon: Building2,
    description:
      "Manage users, oversee operations and configure administrative workflows.",
    items: [
      "User management & customer verification",
      "Risk oversight & suspicious transaction review",
      "Account, deposit, withdrawal & loan decisions",
    ],
  },
  {
    name: "STAFF",
    title: "Staff",
    icon: BriefcaseBusiness,
    description:
      "Review operational activities and handle assigned banking workflows.",
    items: [
      "Customer registration & onboarding checks",
      "Deposit and withdrawal review queues",
      "Loan assistance & transaction records",
    ],
  },
  {
    name: "CUSTOMER",
    title: "Customer",
    icon: UserCheck,
    description:
      "Access personal account information and available banking services.",
    items: [
      "Linked accounts, balances & transaction history",
      "Transfers, deposits & withdrawal requests",
      "Loan tracking & PDF/CSV statement exports",
    ],
  },
] as const;

export default function LandingPage() {
  return (
    <div className="nl-landing" id="home">
      <LandingNav />

      <main>
        {/* Hero Section */}
        <section className="nl-hero" aria-labelledby="nl-hero-heading">
          <div className="nl-hero-bg-grid" aria-hidden="true" />
          <div className="nl-hero-ambient nl-hero-ambient-blue" aria-hidden="true" />
          <div className="nl-hero-ambient nl-hero-ambient-cyan" aria-hidden="true" />

          <div className="nl-container nl-hero-grid">
            <div className="nl-hero-copy">
              <div className="nl-hero-badge nl-enter-1">
                <span className="nl-hero-badge-dot" aria-hidden="true" />
                NEXT-GENERATION BANKING MANAGEMENT
              </div>

              <h1 id="nl-hero-heading" className="nl-hero-title nl-enter-2">
                Banking Management,
                <br />
                <span className="nl-hero-title-accent">Reimagined.</span>
              </h1>

              <p className="nl-hero-description nl-enter-3">
                One powerful platform to manage accounts, transactions, loans
                and banking operations with clarity, control and confidence.
              </p>

              <div className="nl-hero-actions nl-enter-4">
                <a className="nl-btn-primary" href="#features">
                  Explore Platform <ArrowRight size={16} aria-hidden="true" />
                </a>
                <Link className="nl-btn-secondary" href="/login">
                  Sign In
                </Link>
              </div>

              <p className="nl-hero-supporting nl-enter-5">
                Built for learning, managing and understanding modern banking
                workflows.
              </p>
            </div>

            <div className="nl-hero-visual">
              <HeroSceneLoader />
            </div>
          </div>
        </section>

        {/* Product Highlights */}
        <section className="nl-highlights" aria-label="Platform highlights">
          <div className="nl-container nl-highlights-grid">
            {highlights.map(({ icon: Icon, title, subtitle }) => (
              <div className="nl-highlight-card" key={title}>
                <span className="nl-highlight-icon" aria-hidden="true">
                  <Icon size={19} strokeWidth={1.85} />
                </span>
                <div>
                  <h2>{title}</h2>
                  <p>{subtitle}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Features Section */}
        <section
          className="nl-section"
          id="features"
          aria-labelledby="nl-features-title"
        >
          <div className="nl-container">
            <ScrollReveal>
              <div className="nl-section-head">
                <span className="nl-kicker">PLATFORM CAPABILITIES</span>
                <h2 id="nl-features-title" className="nl-section-title">
                  Everything You Need to Manage Banking Operations
                </h2>
                <p className="nl-section-desc">
                  A unified platform designed to organize essential banking
                  workflows in one place.
                </p>
              </div>
            </ScrollReveal>

            <div className="nl-features-grid">
              {features.map(({ icon: Icon, title, description }, index) => (
                <ScrollReveal key={title} delayMs={index * 60}>
                  <article className="nl-feature-card">
                    <span className="nl-feature-icon" aria-hidden="true">
                      <Icon size={22} strokeWidth={1.85} />
                    </span>
                    <h3>{title}</h3>
                    <p>{description}</p>
                  </article>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </section>

        {/* How It Works Section */}
        <section
          className="nl-section nl-section-alt"
          id="how-it-works"
          aria-labelledby="nl-how-title"
        >
          <div className="nl-container">
            <ScrollReveal>
              <div className="nl-section-head is-centered">
                <span className="nl-kicker">WORKFLOW PROCESS</span>
                <h2 id="nl-how-title" className="nl-section-title">
                  Simple Workflows. Better Control.
                </h2>
              </div>
            </ScrollReveal>

            <div className="nl-steps-wrap">
              <div className="nl-steps-line" aria-hidden="true" />
              {steps.map(({ number, icon: Icon, title, description }, index) => (
                <ScrollReveal key={number} delayMs={index * 80}>
                  <article className="nl-step-card">
                    <div className="nl-step-top">
                      <span className="nl-step-number">{number}</span>
                      <span className="nl-step-icon" aria-hidden="true">
                        <Icon size={20} strokeWidth={1.85} />
                      </span>
                    </div>
                    <h3>{title}</h3>
                    <p>{description}</p>
                  </article>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </section>

        {/* User Roles Section */}
        <section
          className="nl-section"
          id="roles"
          aria-labelledby="nl-roles-title"
        >
          <div className="nl-container">
            <ScrollReveal>
              <div className="nl-section-head">
                <span className="nl-kicker">ROLE-BASED WORKSPACES</span>
                <h2 id="nl-roles-title" className="nl-section-title">
                  One Platform. Dedicated Workspaces.
                </h2>
              </div>
            </ScrollReveal>

            <div className="nl-roles-grid">
              {roles.map(({ name, title, icon: Icon, description, items }, index) => (
                <ScrollReveal key={name} delayMs={index * 80}>
                  <article className="nl-role-card">
                    <div className="nl-role-head">
                      <span className="nl-role-icon" aria-hidden="true">
                        <Icon size={20} strokeWidth={1.85} />
                      </span>
                      <span className="nl-role-badge">{name}</span>
                    </div>
                    <h3>{title}</h3>
                    <p className="nl-role-desc">{description}</p>
                    <ul className="nl-role-list">
                      {items.map((item) => (
                        <li key={item}>
                          <Check size={15} aria-hidden="true" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </article>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </section>

        {/* About / Product Information Section */}
        <section
          className="nl-section nl-about"
          id="about"
          aria-labelledby="nl-about-title"
        >
          <div className="nl-container nl-about-grid">
            <ScrollReveal>
              <div className="nl-about-copy">
                <span className="nl-kicker">ABOUT NEXALEDGER</span>
                <h2 id="nl-about-title" className="nl-section-title">
                  Designed to Make Banking Workflows Easier to Understand.
                </h2>
                <p className="nl-section-desc">
                  NexaLedger is an educational banking management simulator built
                  to demonstrate how modern banking software organizes accounts,
                  transactions, loan workflows and operational responsibilities.
                </p>
                <div className="nl-about-note">
                  <ShieldCheck size={17} aria-hidden="true" />
                  <span>
                    Educational software simulator — not a real financial
                    institution or licensed bank.
                  </span>
                </div>
              </div>
            </ScrollReveal>

            <ScrollReveal delayMs={100}>
              <div className="nl-about-panel">
                <article className="nl-about-item">
                  <span className="nl-about-item-icon" aria-hidden="true">
                    <LockKeyhole size={18} />
                  </span>
                  <div>
                    <h3>Authenticated Sessions &amp; Role Checks</h3>
                    <p>
                      Protected sign-in and server-side role checks keep Customer,
                      Staff, and Admin workspaces cleanly separated.
                    </p>
                  </div>
                </article>
                <article className="nl-about-item">
                  <span className="nl-about-item-icon" aria-hidden="true">
                    <Activity size={18} />
                  </span>
                  <div>
                    <h3>Structured Operation Flows</h3>
                    <p>
                      Deposits, withdrawals, transfers, and loan requests follow
                      clear validation rules and visible status transitions.
                    </p>
                  </div>
                </article>
                <article className="nl-about-item">
                  <span className="nl-about-item-icon" aria-hidden="true">
                    <FileSpreadsheet size={18} />
                  </span>
                  <div>
                    <h3>Statements &amp; Operational Insights</h3>
                    <p>
                      Review dated ledger history, explore dashboard charts, and
                      export structured statements in PDF or CSV format.
                    </p>
                  </div>
                </article>
              </div>
            </ScrollReveal>
          </div>
        </section>

        {/* Call to Action Section */}
        <section className="nl-cta-section" aria-labelledby="nl-cta-title">
          <div className="nl-container">
            <ScrollReveal>
              <div className="nl-cta-card">
                <div className="nl-cta-copy">
                  <span className="nl-kicker">READY TO EXPLORE</span>
                  <h2 id="nl-cta-title">
                    Explore a Smarter Way to Manage Banking Workflows.
                  </h2>
                  <p>
                    Experience an organized banking management environment
                    designed for learning and practical workflow exploration.
                  </p>
                </div>

                <div className="nl-cta-actions">
                  <Link className="nl-btn-primary" href="/register">
                    Get Started <ArrowRight size={16} aria-hidden="true" />
                  </Link>
                  <Link className="nl-btn-secondary" href="/login">
                    Sign In
                  </Link>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="nl-footer">
        <div className="nl-container">
          <div className="nl-footer-top">
            <div className="nl-footer-brand">
              <Link
                className="nl-brand"
                href="/"
                aria-label="NexaLedger home"
              >
                <span className="nl-brand-mark" aria-hidden="true">
                  <Landmark size={18} strokeWidth={2.2} />
                </span>
                <span className="nl-brand-name">
                  NexaLedger<span className="nl-brand-dot">.</span>
                </span>
              </Link>
              <p>
                Educational banking management simulator demonstrating modern
                account, transaction, loan, and reporting workflows.
              </p>
            </div>

            <div className="nl-footer-col">
              <h3>Navigation</h3>
              <div className="nl-footer-links">
                <a href="#home">Home</a>
                <a href="#features">Features</a>
                <a href="#how-it-works">How It Works</a>
                <a href="#about">About</a>
              </div>
            </div>

            <div className="nl-footer-col">
              <h3>Access</h3>
              <div className="nl-footer-links">
                <Link href="/login">Sign In</Link>
                <Link href="/register">Get Started</Link>
              </div>
            </div>
          </div>

          <div className="nl-footer-disclaimer" role="note">
            NexaLedger is an educational banking management simulator. It is not
            a real bank or financial institution. Do not enter real banking
            credentials or sensitive financial information.
          </div>

          <div className="nl-footer-bottom">
            <span>© {new Date().getFullYear()} NexaLedger. All rights reserved.</span>
            <span>Educational Banking Management Simulator</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
