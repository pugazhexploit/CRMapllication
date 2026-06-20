"use client";

import {
  Activity,
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  BarChart3,
  Bell,
  BriefcaseBusiness,
  Building2,
  CalendarClock,
  CalendarDays,
  CalendarRange,
  CircleX,
  Clock,
  ContactRound,
  Database,
  Download,
  Eye,
  FileBarChart,
  FileCheck2,
  FileDown,
  Files,
  GitBranch,
  IndianRupee,
  Kanban,
  KeyRound,
  LayoutDashboard,
  LockKeyhole,
  Menu,
  Moon,
  PanelLeft,
  Phone,
  PhoneCall,
  Plus,
  Radar,
  RefreshCw,
  Search,
  Settings,
  Sheet,
  ShieldCheck,
  Shuffle,
  Smartphone,
  Sparkles,
  Sun,
  Trophy,
  UserRound,
  Users,
  Wallet,
  X
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { CSSProperties, FormEvent, ReactNode, useCallback, useEffect, useMemo, useState } from "react";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";

type Role = "admin" | "agent";
type Page = "landing" | "agent-login" | "agency-login" | "dashboard";
type View = "dashboard" | "leads" | "customers" | "agents" | "pipeline" | "documents" | "reports" | "tools" | "settings";
type LeadStatus = "New" | "Contacted" | "Documents Pending" | "Verification" | "Processing" | "Approved" | "Rejected" | "Disbursed";
type Priority = "High" | "Medium" | "Low";
type ProfileRow = {
  role: Role;
  active: boolean;
};

type Agent = {
  id: string;
  name: string;
  branch: string;
  state: string;
  score: number;
  closed: number;
  conversion: number;
  commission: number;
  capacity: number;
  activity: string;
};

type Lead = {
  id: string;
  customer: string;
  mobile: string;
  email: string;
  address: string;
  loanType: string;
  loanPurpose?: string;
  amount: number;
  income: number;
  employment: string;
  dob?: string;
  gender?: string;
  pan?: string;
  aadhaar?: string;
  city?: string;
  state?: string;
  pinCode?: string;
  branch?: string;
  preferredBank?: string;
  cibil?: number;
  existingEmi?: number;
  applicationDate?: string;
  status: LeadStatus;
  agent: string;
  priority: Priority;
  dueDate: string;
  remarks: string;
  documents: Record<string, boolean>;
  timeline: string[];
};

const statuses: LeadStatus[] = [
  "New",
  "Contacted",
  "Documents Pending",
  "Verification",
  "Processing",
  "Approved",
  "Rejected",
  "Disbursed"
];

const loanTypes = [
  "Personal Loan",
  "Home Loan",
  "Business Loan",
  "Vehicle Loan",
  "Education Loan",
  "Gold Loan",
  "Loan Against Property",
  "Two Wheeler Loan",
  "MSME Loan",
  "Credit Card Balance Transfer"
];

const indianStates = [
  "Tamil Nadu",
  "Karnataka",
  "Telangana",
  "Maharashtra",
  "Delhi NCR",
  "Kerala",
  "Gujarat",
  "Rajasthan",
  "West Bengal",
  "Uttar Pradesh"
];

const preferredBanks = [
  "HDFC Bank",
  "ICICI Bank",
  "State Bank of India",
  "Axis Bank",
  "Kotak Mahindra Bank",
  "Bank of Baroda",
  "Canara Bank",
  "Indian Bank",
  "IDFC FIRST Bank",
  "Bajaj Finance"
];

const requiredDocuments = ["Aadhaar", "PAN", "Salary Slip", "Bank Statement", "ITR/Form 16", "Address Proof"];

const agents: Agent[] = [
  { id: "AG-001", name: "Vignesh Vicky", branch: "Chennai Central", state: "Tamil Nadu", score: 92, closed: 43, conversion: 71, commission: 250000, capacity: 82, activity: "Closed Home Loan for Anita Verma" },
  { id: "AG-002", name: "Suresh Kumar", branch: "Coimbatore North", state: "Tamil Nadu", score: 78, closed: 28, conversion: 58, commission: 142000, capacity: 64, activity: "Uploaded PAN for Vikram Singh" },
  { id: "AG-003", name: "Megha Gupta", branch: "Bengaluru North", state: "Karnataka", score: 86, closed: 35, conversion: 66, commission: 186500, capacity: 74, activity: "Moved Rahul Sharma to Verification" },
  { id: "AG-004", name: "Arun Das", branch: "Hyderabad West", state: "Telangana", score: 69, closed: 18, conversion: 44, commission: 89000, capacity: 48, activity: "Scheduled follow-up for Karan Mehta" },
  { id: "AG-005", name: "Farhan Khan", branch: "Mumbai Andheri", state: "Maharashtra", score: 83, closed: 31, conversion: 63, commission: 171000, capacity: 69, activity: "Collected GST returns for MSME loan" },
  { id: "AG-006", name: "Pooja Rao", branch: "Delhi NCR", state: "Delhi NCR", score: 88, closed: 39, conversion: 68, commission: 214500, capacity: 77, activity: "Converted LAP lead to bank processing" },
  { id: "AG-007", name: "Harish Nair", branch: "Kochi Marine Drive", state: "Kerala", score: 74, closed: 22, conversion: 52, commission: 118000, capacity: 56, activity: "Scheduled gold loan valuation" },
  { id: "AG-008", name: "Ritika Shah", branch: "Ahmedabad East", state: "Gujarat", score: 81, closed: 29, conversion: 61, commission: 164000, capacity: 71, activity: "Filed balance transfer case" }
];

const seedLeads: Lead[] = [
  {
    id: "LF-1024",
    customer: "Rahul Sharma",
    mobile: "+91 98765 43210",
    email: "rahul.sharma@example.com",
    address: "Chennai, Tamil Nadu",
    loanType: "Personal Loan",
    amount: 500000,
    income: 68000,
    employment: "Salaried",
    status: "New",
    agent: "Megha Gupta",
    priority: "High",
    dueDate: "2026-06-24",
    remarks: "Needs quick document pickup.",
    documents: { Aadhaar: true, PAN: true, "Salary Slip": false, "Bank Statement": false },
    timeline: ["Lead submitted", "Assigned to Megha Gupta", "Welcome WhatsApp sent"]
  },
  {
    id: "LF-1025",
    customer: "Anita Verma",
    mobile: "+91 87654 32109",
    email: "anita.verma@example.com",
    address: "Bengaluru, Karnataka",
    loanType: "Home Loan",
    amount: 4500000,
    income: 145000,
    employment: "Salaried",
    status: "Processing",
    agent: "Vignesh Vicky",
    priority: "High",
    dueDate: "2026-06-28",
    remarks: "Bank valuation in progress.",
    documents: { Aadhaar: true, PAN: true, "Salary Slip": true, "Bank Statement": true },
    timeline: ["Documents collected", "Verification complete", "Bank processing started"]
  },
  {
    id: "LF-1026",
    customer: "Karan Mehta",
    mobile: "+91 91234 56780",
    email: "karan.mehta@example.com",
    address: "Hyderabad, Telangana",
    loanType: "Business Loan",
    amount: 1200000,
    income: 210000,
    employment: "Business Owner",
    status: "Disbursed",
    agent: "Arun Das",
    priority: "Medium",
    dueDate: "2026-06-18",
    remarks: "Repeat customer.",
    documents: { Aadhaar: true, PAN: true, "Salary Slip": false, "Bank Statement": true },
    timeline: ["Loan approved", "Agreement signed", "Amount disbursed"]
  },
  {
    id: "LF-1027",
    customer: "Nisha Iyer",
    mobile: "+91 99887 76655",
    email: "nisha.iyer@example.com",
    address: "Coimbatore, Tamil Nadu",
    loanType: "Education Loan",
    amount: 850000,
    income: 92000,
    employment: "Salaried",
    status: "Documents Pending",
    agent: "Suresh Kumar",
    priority: "Medium",
    dueDate: "2026-06-25",
    remarks: "Awaiting university admission letter.",
    documents: { Aadhaar: true, PAN: false, "Salary Slip": true, "Bank Statement": false },
    timeline: ["Lead contacted", "Document checklist shared"]
  },
  {
    id: "LF-1028",
    customer: "Vikram Singh",
    mobile: "+91 90000 11223",
    email: "vikram.singh@example.com",
    address: "Delhi, NCR",
    loanType: "Vehicle Loan",
    amount: 900000,
    income: 98000,
    employment: "Self Employed",
    status: "Verification",
    agent: "Suresh Kumar",
    priority: "Low",
    dueDate: "2026-06-27",
    remarks: "Vehicle quotation received.",
    documents: { Aadhaar: true, PAN: true, "Salary Slip": false, "Bank Statement": true },
    timeline: ["Lead assigned", "PAN uploaded", "Field verification scheduled"]
  },
  {
    id: "LF-1029",
    customer: "Priya Nair",
    mobile: "+91 95555 22211",
    email: "priya.nair@example.com",
    address: "Kochi, Kerala",
    loanType: "Personal Loan",
    amount: 350000,
    income: 54000,
    employment: "Salaried",
    status: "Rejected",
    agent: "Megha Gupta",
    priority: "Low",
    dueDate: "2026-06-20",
    remarks: "Credit score below bank policy.",
    documents: { Aadhaar: true, PAN: true, "Salary Slip": true, "Bank Statement": true },
    timeline: ["Verification complete", "Bank rejected case", "Customer informed"]
  },
  {
    id: "LF-1030",
    customer: "Amit Patel",
    mobile: "+91 94444 77788",
    email: "amit.patel@example.com",
    address: "Ahmedabad, Gujarat",
    loanType: "Business Loan",
    amount: 2500000,
    income: 340000,
    employment: "Business Owner",
    status: "Approved",
    agent: "Vignesh Vicky",
    priority: "High",
    dueDate: "2026-06-22",
    remarks: "Approval letter issued.",
    documents: { Aadhaar: true, PAN: true, "Salary Slip": false, "Bank Statement": true },
    timeline: ["Bank processing complete", "Loan approved", "Disbursal pending"]
  },
  {
    id: "LF-1031",
    customer: "Sneha Reddy",
    mobile: "+91 93333 55566",
    email: "sneha.reddy@example.com",
    address: "Bengaluru, Karnataka",
    loanType: "Home Loan",
    amount: 6200000,
    income: 180000,
    employment: "Salaried",
    status: "Contacted",
    agent: "Arun Das",
    priority: "Medium",
    dueDate: "2026-06-30",
    remarks: "Property documents expected.",
    documents: { Aadhaar: true, PAN: false, "Salary Slip": false, "Bank Statement": false },
    timeline: ["Lead submitted", "Intro call completed"]
  }
];

const iconMap = {
  dashboard: LayoutDashboard,
  leads: Users,
  customers: ContactRound,
  agents: BriefcaseBusiness,
  pipeline: Kanban,
  documents: Files,
  reports: FileBarChart,
  tools: Sparkles,
  settings: Settings
};

function formatMoney(value: number) {
  return `INR ${Math.round(value || 0).toLocaleString("en-IN")}`;
}

function statusClass(status: string) {
  return status.toLowerCase().replace(/\s+/g, "-").replace("documents-pending", "documents");
}

function getLeadAgent(lead: Lead) {
  return agents.find((agent) => agent.name === lead.agent) || agents[0];
}

function getLeadMeta(lead: Lead) {
  const agent = getLeadAgent(lead);
  return {
    city: lead.city || lead.address.split(",")[0] || "Chennai",
    state: lead.state || agent.state,
    branch: lead.branch || agent.branch,
    preferredBank: lead.preferredBank || preferredBanks[Math.abs(lead.id.charCodeAt(lead.id.length - 1)) % preferredBanks.length],
    cibil: lead.cibil || 720 + (Math.abs(lead.id.charCodeAt(lead.id.length - 1)) % 80),
    pan: lead.pan || "ABCDE1234F",
    aadhaar: lead.aadhaar || "XXXX XXXX 1234",
    pinCode: lead.pinCode || "600001",
    loanPurpose: lead.loanPurpose || `${lead.loanType} requirement`,
    applicationDate: lead.applicationDate || "2026-06-19",
    existingEmi: lead.existingEmi || 0
  };
}

function Brand() {
  return (
    <span className="brand">
      <span className="brand-mark">LF</span>
      <span>
        Loan<span>Flow</span>
      </span>
    </span>
  );
}

function IconButton({
  children,
  label,
  onClick
}: {
  children: ReactNode;
  label: string;
  onClick?: () => void;
}) {
  return (
    <button className="icon-button" type="button" aria-label={label} onClick={onClick}>
      {children}
    </button>
  );
}

export default function LoanFlowApp() {
  const [page, setPage] = useState<Page>("landing");
  const [role, setRole] = useState<Role>("agent");
  const [view, setView] = useState<View>("dashboard");
  const [leads, setLeads] = useState<Lead[]>(seedLeads);
  const [leadSearch, setLeadSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [loanFilter, setLoanFilter] = useState("All");
  const [selectedLeadId, setSelectedLeadId] = useState(seedLeads[0].id);
  const [leadModalOpen, setLeadModalOpen] = useState(false);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [theme, setTheme] = useState("light");
  const [toast, setToast] = useState("");
  const [selectedReport, setSelectedReport] = useState("Monthly Report");
  const [draggedLeadId, setDraggedLeadId] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [authPhone, setAuthPhone] = useState("");
  const [authOtp, setAuthOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [authError, setAuthError] = useState("");
  const [emi, setEmi] = useState({ amount: 500000, rate: 10.5, tenure: 60 });
  const [commission, setCommission] = useState({ amount: 1200000, rate: 1.75 });

  useEffect(() => {
    const storedLeads = localStorage.getItem("loanflow-next-leads");
    const storedTheme = localStorage.getItem("loanflow-next-theme");
    if (storedLeads) {
      setLeads(JSON.parse(storedLeads) as Lead[]);
    }
    if (storedTheme) {
      setTheme(storedTheme);
    }

    const client = supabase;
    if (client) {
      // Check current active session and restore session
      client.auth.getSession().then(({ data: { session } }) => {
        if (session?.user) {
          client
            .from("profiles")
            .select("role, active")
            .eq("id", session.user.id)
            .single<ProfileRow>()
            .then(({ data: profile, error }) => {
              if (!error && profile && profile.active) {
                showDashboard(profile.role);
              }
            });
        }
      });

      // Handle auth state changes
      const { data: { subscription } } = client.auth.onAuthStateChange((_event, session) => {
        if (!session) {
          setPage("landing");
          setRole("agent");
          localStorage.removeItem("loanflow-next-role");
        }
      });

      return () => {
        subscription.unsubscribe();
      };
    } else {
      const storedRole = localStorage.getItem("loanflow-next-role") as Role | null;
      if (storedRole) {
        setRole(storedRole);
      }
    }
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("loanflow-next-theme", theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem("loanflow-next-leads", JSON.stringify(leads));
  }, [leads]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const roleLeads = useMemo(() => {
    if (role === "admin") return leads;
    return leads.filter((lead) => ["Megha Gupta", "Vignesh Vicky", "Suresh Kumar", "Pooja Rao"].includes(lead.agent));
  }, [leads, role]);

  const filteredLeads = useMemo(() => {
    const query = leadSearch.toLowerCase();
    return roleLeads.filter((lead) => {
      const meta = getLeadMeta(lead);
      const searchable = `${lead.id} ${lead.customer} ${lead.mobile} ${lead.loanType} ${lead.agent} ${meta.branch} ${meta.state} ${meta.preferredBank} ${meta.pan}`.toLowerCase();
      return searchable.includes(query)
        && (statusFilter === "All" || lead.status === statusFilter)
        && (loanFilter === "All" || lead.loanType === loanFilter);
    });
  }, [leadSearch, loanFilter, roleLeads, statusFilter]);

  const selectedLead = roleLeads.find((lead) => lead.id === selectedLeadId) || roleLeads[0];
  const approvedLeads = roleLeads.filter((lead) => lead.status === "Approved" || lead.status === "Disbursed");
  const rejectedLeads = roleLeads.filter((lead) => lead.status === "Rejected");
  const pendingLeads = roleLeads.filter((lead) => ["New", "Contacted", "Documents Pending", "Verification", "Processing"].includes(lead.status));
  const revenue = approvedLeads.reduce((sum, lead) => sum + lead.amount * 0.018, 0);
  const emiMonthly = calculateEmi(emi.amount, emi.rate, emi.tenure);
  const commissionValue = commission.amount * commission.rate / 100;

  const allowedViews: View[] = role === "admin"
    ? ["dashboard", "leads", "agents", "customers", "pipeline", "documents", "reports", "tools", "settings"]
    : ["dashboard", "leads", "pipeline", "customers", "documents", "reports", "settings"];

  function showDashboard(nextRole: Role) {
    setRole(nextRole);
    localStorage.setItem("loanflow-next-role", nextRole);
    setView("dashboard");
    setPage("dashboard");
    setToast(`${nextRole === "admin" ? "Agency admin" : "Agent"} session started`);
  }

  const resetAuthState = useCallback(() => {
    setAuthPhone("");
    setAuthOtp("");
    setOtpSent(false);
    setAuthError("");
    setAuthLoading(false);
  }, []);

  async function sendOtp(phone: string, expectedRole: Role) {
    setAuthError("");

    if (!supabase) {
      setAuthError("Supabase is not configured. Please define NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in your .env.local file.");
      return;
    }

    if (!phone || phone.length < 10) {
      setAuthError("Please enter a valid phone number.");
      return;
    }

    const formattedPhone = phone.startsWith("+") ? phone : `+91${phone.replace(/\D/g, "")}`;

    setAuthLoading(true);

    try {
      const { error } = await supabase.auth.signInWithOtp({ phone: formattedPhone });

      if (error) {
        setAuthError(error.message || "Failed to send OTP. Please try again.");
        return;
      }

      setOtpSent(true);
      setAuthPhone(formattedPhone);
      setToast("OTP sent to your phone number!");
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Failed to send OTP.";
      setAuthError(msg);
    } finally {
      setAuthLoading(false);
    }
  }

  async function verifyOtp(phone: string, token: string, expectedRole: Role) {
    setAuthError("");

    if (!supabase) {
      setAuthError("Supabase is not configured. Please define NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in your .env.local file.");
      return;
    }

    if (!token || token.length < 6) {
      setAuthError("Please enter the 6-digit OTP.");
      return;
    }

    setAuthLoading(true);

    try {
      const { data: authData, error: verifyError } = await supabase.auth.verifyOtp({
        phone,
        token,
        type: "sms"
      });

      if (verifyError || !authData.user) {
        setAuthError(verifyError?.message || "OTP verification failed. Please check the code and try again.");
        return;
      }

      // Check profile exists and has correct role
      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("role, active")
        .eq("id", authData.user.id)
        .single<ProfileRow>();

      if (profileError || !profile) {
        await supabase.auth.signOut();
        setAuthError("No profile found for this phone number. Contact your administrator.");
        return;
      }

      if (!profile.active) {
        await supabase.auth.signOut();
        setAuthError("Your account has been deactivated. Contact your administrator.");
        return;
      }

      if (profile.role !== expectedRole) {
        await supabase.auth.signOut();
        setAuthError(
          `Access denied. This phone number is registered as '${profile.role}' but you are trying to login as '${expectedRole}'.`
        );
        return;
      }

      resetAuthState();
      showDashboard(profile.role);
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Verification failed.";
      setAuthError(msg);
    } finally {
      setAuthLoading(false);
    }
  }

  function navigateTo(nextView: View) {
    if (!allowedViews.includes(nextView)) {
      setView("dashboard");
      return;
    }
    setView(nextView);
    setSidebarOpen(false);
  }

  function updateLeadStatus(leadId: string, nextStatus: LeadStatus) {
    setLeads((current) => current.map((lead) => {
      if (lead.id !== leadId) return lead;
      return { ...lead, status: nextStatus, timeline: [`Status updated to ${nextStatus}`, ...lead.timeline] };
    }));
    setToast(`Lead ${leadId} moved to ${nextStatus}`);
  }

  function advanceLead(leadId: string) {
    const lead = leads.find((item) => item.id === leadId);
    if (!lead) return;
    const index = statuses.indexOf(lead.status);
    updateLeadStatus(leadId, statuses[Math.min(index + 1, statuses.length - 1)]);
  }

  function createLead(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const nextId = `LF-${1024 + leads.length}`;
    const newLead: Lead = {
      id: nextId,
      customer: String(data.get("customer") || "New Customer"),
      mobile: String(data.get("mobile") || ""),
      email: String(data.get("email") || "pending@example.com"),
      address: String(data.get("address") || "Not captured"),
      loanType: String(data.get("loanType") || "Personal Loan"),
      loanPurpose: String(data.get("loanPurpose") || "Fresh loan requirement"),
      amount: Number(data.get("amount") || 0),
      income: Number(data.get("income") || 0),
      employment: String(data.get("employment") || "Salaried"),
      dob: String(data.get("dob") || ""),
      gender: String(data.get("gender") || ""),
      pan: String(data.get("pan") || ""),
      aadhaar: String(data.get("aadhaar") || ""),
      city: String(data.get("city") || ""),
      state: String(data.get("state") || ""),
      pinCode: String(data.get("pinCode") || ""),
      branch: String(data.get("branch") || ""),
      preferredBank: String(data.get("preferredBank") || ""),
      cibil: Number(data.get("cibil") || 0),
      existingEmi: Number(data.get("existingEmi") || 0),
      applicationDate: String(data.get("applicationDate") || new Date().toISOString().slice(0, 10)),
      status: "New",
      agent: String(data.get("agent") || agents[0].name),
      priority: String(data.get("priority") || "Medium") as Priority,
      dueDate: String(data.get("dueDate") || new Date().toISOString().slice(0, 10)),
      remarks: String(data.get("remarks") || "No remarks"),
      documents: { Aadhaar: false, PAN: false, "Salary Slip": false, "Bank Statement": false, "ITR/Form 16": false, "Address Proof": false },
      timeline: ["Lead submitted", `Assigned to ${String(data.get("agent") || agents[0].name)}`]
    };
    setLeads((current) => [newLead, ...current]);
    setSelectedLeadId(nextId);
    setLeadModalOpen(false);
    form.reset();
    setToast(`Lead ${nextId} created`);
  }

  function viewCustomer(leadId: string) {
    setSelectedLeadId(leadId);
    navigateTo("customers");
  }

  if (page === "agent-login" || page === "agency-login") {
    const loginRole: Role = page === "agent-login" ? "agent" : "admin";
    return (
      <>
        <div className="ambient" />
        <AuthPage
          type={loginRole}
          onBack={() => { resetAuthState(); setPage("landing"); }}
          onSendOtp={(phone) => sendOtp(phone, loginRole)}
          onVerifyOtp={(phone, token) => verifyOtp(phone, token, loginRole)}
          onResendOtp={(phone) => { setOtpSent(false); setAuthOtp(""); sendOtp(phone, loginRole); }}
          phone={authPhone}
          otp={authOtp}
          otpSent={otpSent}
          authError={authError}
          onPhoneChange={setAuthPhone}
          onOtpChange={setAuthOtp}
          theme={theme}
          onTheme={() => setTheme((current) => current === "dark" ? "light" : "dark")}
          loading={authLoading}
        />
        <Toast message={toast} />
      </>
    );
  }

  if (page === "dashboard") {
    return (
      <>
        <div className="ambient" />
        <section className="app-shell page-active">
          <Sidebar
            role={role}
            view={view}
            allowedViews={allowedViews}
            open={sidebarOpen}
            onNavigate={navigateTo}
            onTheme={() => setTheme((current) => current === "dark" ? "light" : "dark")}
            theme={theme}
            onLogout={() => {
              void supabase?.auth.signOut();
              setPage("landing");
              setRole("agent");
              localStorage.removeItem("loanflow-next-role");
            }}
          />
          <main className="workspace">
            <header className="workspace-header">
              <div>
                <IconButton label="Toggle sidebar" onClick={() => setSidebarOpen((current) => !current)}>
                  <PanelLeft />
                </IconButton>
                <div>
                  <span className="eyebrow">{role === "admin" ? "Agency Admin Workspace" : "Agent Workspace"}</span>
                  <h1>{getViewTitle(view, role)}</h1>
                </div>
              </div>
              <div className="header-actions">
                <button className="ghost-button" type="button" onClick={() => setNotificationOpen(true)}>
                  <Bell />
                  Notifications
                  <span className="dot" />
                </button>
                <button className="primary-button" type="button" onClick={() => setLeadModalOpen(true)}>
                  <Plus />
                  New Lead
                </button>
              </div>
            </header>

            {view === "dashboard" && (
              <DashboardView
                role={role}
                leads={roleLeads}
                approved={approvedLeads.length}
                rejected={rejectedLeads.length}
                pending={pendingLeads.length}
                revenue={revenue}
              />
            )}

            {view === "leads" && (
              <LeadsView
                leads={filteredLeads}
                leadSearch={leadSearch}
                statusFilter={statusFilter}
                loanFilter={loanFilter}
                onSearch={setLeadSearch}
                onStatusFilter={setStatusFilter}
                onLoanFilter={setLoanFilter}
                onCreate={() => setLeadModalOpen(true)}
                onViewCustomer={viewCustomer}
                onAdvance={advanceLead}
              />
            )}

            {view === "customers" && (
              <CustomersView
                leads={roleLeads}
                selectedLead={selectedLead}
                selectedLeadId={selectedLead?.id || ""}
                onSelect={setSelectedLeadId}
              />
            )}

            {view === "agents" && <AgentsView />}

            {view === "pipeline" && (
              <PipelineView
                leads={roleLeads}
                draggedLeadId={draggedLeadId}
                onDragStart={setDraggedLeadId}
                onDrop={(status) => {
                  if (draggedLeadId) {
                    updateLeadStatus(draggedLeadId, status);
                  }
                  setDraggedLeadId(null);
                }}
              />
            )}

            {view === "documents" && <DocumentsView leads={roleLeads} />}

            {view === "reports" && (
              <ReportsView
                leads={roleLeads}
                selectedReport={selectedReport}
                onSelectReport={setSelectedReport}
                onExport={(type) => setToast(`${selectedReport} export queued as ${type}`)}
              />
            )}

            {view === "tools" && (
              <ToolsView
                leads={leads}
                emi={emi}
                commission={commission}
                emiMonthly={emiMonthly}
                commissionValue={commissionValue}
                onEmiChange={setEmi}
                onCommissionChange={setCommission}
              />
            )}

            {view === "settings" && <SettingsView role={role} />}
          </main>
        </section>

        <LeadModal open={leadModalOpen} onClose={() => setLeadModalOpen(false)} onCreate={createLead} />
        <NotificationsModal open={notificationOpen} onClose={() => setNotificationOpen(false)} />
        <Toast message={toast} />
      </>
    );
  }

  return (
    <>
      <div className="ambient" />
      <section className="page page-active">
        <nav className="top-nav">
          <button className="brand-button" type="button" onClick={() => setPage("landing")}>
            <Brand />
          </button>
          <button
            className="icon-button mobile-menu-toggle"
            type="button"
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((current) => !current)}
          >
            {mobileMenuOpen ? <X /> : <Menu />}
          </button>
          <div className={`nav-links ${mobileMenuOpen ? "open" : ""}`}>
            <a href="#features">Features</a>
            <a href="#workflow">Workflow</a>
            <a href="#testimonials">Customers</a>
            <div className="nav-actions">
              <button className="ghost-button nav-login" type="button" onClick={() => setPage("agent-login")}>
                <UserRound />
                Agent
              </button>
              <button className="primary-button nav-login" type="button" onClick={() => setPage("agency-login")}>
                <Building2 />
                Agency
              </button>
            </div>
          </div>
        </nav>

        <header className="hero section-grid">
          <div className="hero-copy">
            <span className="eyebrow">Loan Agency Management System</span>
            <h1>Manage Loan Leads Smarter & Faster</h1>
            <p>Run lead intake, agent assignment, document collection, loan tracking, reports, and commissions from one polished fintech CRM.</p>
            <div className="button-row">
              <button className="primary-button hero-cta" type="button" onClick={() => setPage("agent-login")}>
                <UserRound />
                Agent Portal
                <ArrowRight />
              </button>
              <button className="secondary-button hero-cta" type="button" onClick={() => setPage("agency-login")}>
                <Building2 />
                Agency Admin
              </button>
            </div>
            <div className="hero-badges" aria-label="Platform highlights">
              <span><ShieldCheck /> Encrypted auth</span>
              <span><Kanban /> Live pipeline</span>
              <span><FileCheck2 /> Document tracking</span>
            </div>
          </div>
          <HeroVisual />
        </header>

        <LandingSections />
      </section>
    </>
  );
}

function AuthPage({
  type,
  onBack,
  onSendOtp,
  onVerifyOtp,
  onResendOtp,
  phone,
  otp,
  otpSent,
  authError,
  onPhoneChange,
  onOtpChange,
  theme,
  onTheme,
  loading
}: {
  type: Role;
  onBack: () => void;
  onSendOtp: (phone: string) => void;
  onVerifyOtp: (phone: string, token: string) => void;
  onResendOtp: (phone: string) => void;
  phone: string;
  otp: string;
  otpSent: boolean;
  authError: string;
  onPhoneChange: (value: string) => void;
  onOtpChange: (value: string) => void;
  theme: string;
  onTheme: () => void;
  loading: boolean;
}) {
  return (
    <section className="auth-page page-active">
      <div className={`auth-visual ${type === "admin" ? "admin-auth" : ""}`}>
        <span className="eyebrow">{type === "admin" ? "Agency Admin" : "Agent Portal"}</span>
        <h2>{type === "admin" ? "Control teams, permissions, reports, and revenue." : "Focus on follow-ups, documents, and closures."}</h2>
        {type === "admin" ? (
          <div className="security-stack">
            <div><ShieldCheck /><span>Phone OTP Auth</span></div>
            <div><KeyRound /><span>JWT Sessions</span></div>
            <div><LockKeyhole /><span>RBAC</span></div>
            <div><Clock /><span>15 min session timeout</span></div>
          </div>
        ) : (
          <div className="mini-pipeline">
            <span>Assigned</span><span>KYC</span><span>CIBIL</span><span>Close</span>
          </div>
        )}
      </div>
      <div className="auth-card">
        <IconButton label="Back to home" onClick={onBack}><ArrowLeft /></IconButton>
        <h2>{type === "admin" ? "Agency Login" : "Agent Login"}</h2>
        <p>{type === "admin" ? "Secure admin access with phone OTP verification." : "Access assigned leads, follow-ups, documents, and commission reports."}</p>
        <div className="secure-strip">
          <span><Smartphone /> Phone OTP</span>
          <span><LockKeyhole /> RBAC protected</span>
          <button className="theme-chip" type="button" onClick={onTheme}>
            {theme === "dark" ? <Sun /> : <Moon />}
            {theme === "dark" ? "Light" : "Dark"}
          </button>
        </div>

        {!isSupabaseConfigured && (
          <div className="auth-warning">
            <CircleX />
            <span>
              Supabase is not configured. Please define <code>NEXT_PUBLIC_SUPABASE_URL</code> and <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> in <code>.env.local</code>.
            </span>
          </div>
        )}

        {authError && (
          <div className="auth-error">
            <CircleX />
            <span>{authError}</span>
          </div>
        )}

        {!otpSent ? (
          /* Step 1: Phone number input */
          <>
            <label>
              {type === "admin" ? "Admin Phone Number" : "Phone Number"}
              <div className="phone-input-group">
                <span className="phone-prefix">+91</span>
                <input
                  type="tel"
                  placeholder="98765 43210"
                  value={phone.replace(/^\+91/, "")}
                  onChange={(e) => onPhoneChange(e.target.value.replace(/\D/g, "").slice(0, 10))}
                  maxLength={10}
                  required
                  autoFocus
                  disabled={!isSupabaseConfigured}
                />
              </div>
            </label>
            <button
              className="primary-button full-button"
              type="button"
              disabled={loading || !isSupabaseConfigured || phone.replace(/\D/g, "").length < 10}
              onClick={() => onSendOtp(phone)}
            >
              {loading ? (
                <><span className="spinner" /> Sending OTP...</>
              ) : (
                <><Phone /> Send OTP</>
              )}
            </button>
          </>
        ) : (
          /* Step 2: OTP verification */
          <>
            <div className="otp-sent-info">
              <Phone />
              <span>OTP sent to <b>+91 {phone.replace(/^\+91/, "").replace(/(\d{5})(\d{5})/, "$1 $2")}</b></span>
            </div>
            <label>
              Enter 6-digit OTP
              <input
                type="text"
                inputMode="numeric"
                placeholder="000000"
                value={otp}
                onChange={(e) => onOtpChange(e.target.value.replace(/\D/g, "").slice(0, 6))}
                maxLength={6}
                required
                autoFocus
                className="otp-input"
              />
            </label>
            <button
              className="primary-button full-button"
              type="button"
              disabled={loading || otp.length < 6}
              onClick={() => onVerifyOtp(phone.startsWith("+") ? phone : `+91${phone}`, otp)}
            >
              {loading ? (
                <><span className="spinner" /> Verifying...</>
              ) : (
                <><ShieldCheck /> Verify & Login</>
              )}
            </button>
            <div className="form-row">
              <button className="ghost-button" type="button" onClick={() => onResendOtp(phone)}>
                <RefreshCw /> Resend OTP
              </button>
              <button className="ghost-button" type="button" onClick={onBack}>
                Change Number
              </button>
            </div>
          </>
        )}
      </div>
    </section>
  );
}

function HeroVisual() {
  return (
    <div className="hero-visual" aria-label="LoanFlow dashboard preview">
      <div className="preview-toolbar">
        <span /><span /><span />
        <strong>Live Pipeline</strong>
      </div>
      <div className="preview-metrics">
        <article><small>Total Leads</small><strong>1,482</strong><span>+18.4%</span></article>
        <article><small>Revenue</small><strong>INR 12.5L</strong><span>+9.8%</span></article>
      </div>
      <div className="preview-chart">
        {[36, 64, 52, 82, 68, 92].map((height) => <span key={height} style={{ height: `${height}%` }} />)}
      </div>
      <div className="preview-list">
        <div><b>Rahul Sharma</b><small>Personal Loan</small><em>New</em></div>
        <div><b>Anita Verma</b><small>Home Loan</small><em>Processing</em></div>
        <div><b>Karan Mehta</b><small>Business Loan</small><em>Approved</em></div>
      </div>
    </div>
  );
}

function LandingSections() {
  const features: Array<[LucideIcon, string, string]> = [
    [Users, "Lead Management", "Create, qualify, assign, filter, and track leads through the full loan journey."],
    [Radar, "Agent Tracking", "Monitor conversion, score, commission, and activity timelines by agent."],
    [PhoneCall, "Customer Follow-up", "Plan callbacks, reminders, WhatsApp touchpoints, and customer milestones."],
    [GitBranch, "Loan Status Monitoring", "Move leads from new to disbursed with visual status boards."],
    [BarChart3, "Analytics Dashboard", "Track leads per month, approval rate, distribution, and growth trends."],
    [Download, "Reports Export", "Generate daily, weekly, monthly, agent performance, and revenue reports."]
  ];

  return (
    <main>
      <section id="features" className="content-section">
        <div className="section-heading">
          <span className="eyebrow">Everything Connected</span>
          <h2>Built for modern loan teams</h2>
          <p>Clean, fast modules for every stage of loan distribution and follow-up.</p>
        </div>
        <div className="feature-grid">
          {features.map(([Icon, title, copy]) => (
            <article className="glass-card" key={title}>
              <Icon />
              <h3>{title}</h3>
              <p>{copy}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="workflow" className="content-section">
        <div className="section-heading">
          <span className="eyebrow">Loan Lifecycle</span>
          <h2>From lead to disbursal</h2>
        </div>
        <div className="workflow">
          {["Lead Submitted", "Assigned to Agent", "Document Collection", "Verification", "Bank Processing", "Approved / Rejected", "Disbursed"].map((step, index) => (
            <article key={step}><span>{String(index + 1).padStart(2, "0")}</span><b>{step}</b></article>
          ))}
        </div>
      </section>

      <section className="stats-band">
        <article><strong>5,000+</strong><span>Total Loans Processed</span></article>
        <article><strong>150+</strong><span>Active Agents</span></article>
        <article><strong>INR 12Cr+</strong><span>Monthly Revenue</span></article>
        <article><strong>98%</strong><span>Success Rate</span></article>
      </section>

      <section id="testimonials" className="content-section">
        <div className="section-heading">
          <span className="eyebrow">Trusted Operations</span>
          <h2>Made for high-volume agencies</h2>
        </div>
        <div className="testimonial-grid">
          {[
            ["LoanFlow gave our agents a clear follow-up rhythm and reduced missed documentation by half.", "Priya Menon", "Branch Manager"],
            ["The pipeline view makes every pending approval visible. Our admin team finally has one truth.", "Arun Krishnan", "Agency Owner"],
            ["Commission tracking and reports helped us reward top performers without manual spreadsheets.", "Neha Jain", "Operations Lead"]
          ].map(([quote, name, title]) => (
            <article className="testimonial" key={name}>
              <p>&quot;{quote}&quot;</p>
              <b>{name}</b>
              <span>{title}</span>
            </article>
          ))}
        </div>
      </section>

      <footer className="site-footer">
        <div>
          <Brand />
          <p>Premium loan agency CRM for admins, agents, and customer follow-ups.</p>
        </div>
        <div>
          <a href="#features">About</a>
          <a href="mailto:contact@loanflow.example">Contact</a>
          <a href="#privacy">Privacy Policy</a>
        </div>
      </footer>
    </main>
  );
}

function Sidebar({
  role,
  view,
  allowedViews,
  open,
  theme,
  onNavigate,
  onTheme,
  onLogout
}: {
  role: Role;
  view: View;
  allowedViews: View[];
  open: boolean;
  theme: string;
  onNavigate: (view: View) => void;
  onTheme: () => void;
  onLogout: () => void;
}) {
  const labels: Record<View, string> = role === "admin"
    ? {
        dashboard: "Dashboard",
        leads: "Lead Management",
        agents: "Agent Management",
        customers: "Customer Management",
        pipeline: "Loan Tracking",
        documents: "Documents",
        reports: "Reports",
        tools: "Premium Tools",
        settings: "Settings"
      }
    : {
        dashboard: "Dashboard",
        leads: "My Leads",
        agents: "Agent Management",
        customers: "Follow-ups",
        pipeline: "Assigned Leads",
        documents: "Documents",
        reports: "Reports",
        tools: "Premium Tools",
        settings: "Profile"
      };

  return (
    <aside className={`sidebar ${open ? "sidebar-open" : ""}`}>
      <Brand />
      <nav className="sidebar-menu">
        {allowedViews.map((menuView) => {
          const Icon = iconMap[menuView];
          return (
            <button key={menuView} type="button" className={view === menuView ? "active" : ""} onClick={() => onNavigate(menuView)}>
              <Icon />
              {labels[menuView]}
            </button>
          );
        })}
      </nav>
      <div className="sidebar-footer">
        <button className="theme-toggle" type="button" onClick={onTheme}>
          {theme === "dark" ? <Sun /> : <Moon />}
          <span>{theme === "dark" ? "Light Mode" : "Dark Mode"}</span>
        </button>
        <button className="danger-button" type="button" onClick={onLogout}><CircleX />Logout</button>
      </div>
    </aside>
  );
}

function DashboardView({ role, leads, approved, rejected, pending, revenue }: { role: Role; leads: Lead[]; approved: number; rejected: number; pending: number; revenue: number }) {
  const metrics: Array<[LucideIcon, string, ReactNode, string]> = role === "admin"
    ? [
        [Users, "Total Leads", leads.length, "+18% monthly growth"],
        [BriefcaseBusiness, "Active Agents", agents.length, "32 branches online"],
        [IndianRupee, "Total Revenue", formatMoney(revenue), "+9.8% this month"],
        [Clock, "Pending Approvals", pending, "Needs review"],
        [BarChart3, "Monthly Growth", "18.4%", "Lead velocity"]
      ]
    : [
        [Users, "Assigned Leads", leads.length, "+6 this week"],
        [Clock, "Pending Leads", pending, "Follow-up queue"],
        [BadgeCheck, "Approved Loans", approved, "Strong month"],
        [CircleX, "Rejected Loans", rejected, "Review reasons"],
        [Wallet, "Commission Earned", formatMoney(revenue * 0.42), "This cycle"]
      ];

  return (
    <section className="app-view active-view">
      <div className="metric-grid">
        {metrics.map(([Icon, label, value, trend]) => (
          <article className="metric-card" key={String(label)}>
            <Icon />
            <span>{label}</span>
            <strong>{value}</strong>
            <small>{trend}</small>
          </article>
        ))}
      </div>
      <div className="dashboard-grid">
        <article className="panel">
          <div className="panel-header">
            <h2>Leads per Month</h2>
            <IconButton label="Refresh"><RefreshCw /></IconButton>
          </div>
          <BarChart />
        </article>
        <article className="panel">
          <div className="panel-header">
            <h2>Approval Rate</h2>
            <span className="status-pill approved">72%</span>
          </div>
          <div className="donut-row">
            <div className="donut" style={{ "--value": 72 } as CSSProperties} />
            <div>
              <b>Strong approval trend</b>
              <p>Personal and business loans are driving this month&apos;s disbursal growth.</p>
            </div>
          </div>
        </article>
        <article className="panel wide-panel">
          <div className="panel-header">
            <h2>Recent Activity</h2>
            <span className="status-pill processing">{isSupabaseConfigured ? "Supabase connected" : "Demo data"}</span>
          </div>
          <ActivityList leads={leads.slice(0, 5)} />
        </article>
      </div>
    </section>
  );
}

function BarChart() {
  const values = [42, 58, 51, 76, 88, 104, 94, 128];
  const labels = ["Nov", "Dec", "Jan", "Feb", "Mar", "Apr", "May", "Jun"];
  const max = Math.max(...values);
  return (
    <div className="bar-chart">
      {values.map((value, index) => (
        <div key={labels[index]}>
          <span style={{ height: `${Math.max(16, (value / max) * 100)}%` }} />
          <small>{labels[index]}</small>
        </div>
      ))}
    </div>
  );
}

function ActivityList({ leads }: { leads: Lead[] }) {
  return (
    <div className="activity-list">
      {leads.map((lead) => (
        <article className="activity-item" key={lead.id}>
          <i><Activity /></i>
          <div><b>{lead.customer}</b><span>{lead.loanType} moved to {lead.status}</span></div>
          <span>{lead.agent}</span>
        </article>
      ))}
    </div>
  );
}

function LeadsView({
  leads,
  leadSearch,
  statusFilter,
  loanFilter,
  onSearch,
  onStatusFilter,
  onLoanFilter,
  onCreate,
  onViewCustomer,
  onAdvance
}: {
  leads: Lead[];
  leadSearch: string;
  statusFilter: string;
  loanFilter: string;
  onSearch: (value: string) => void;
  onStatusFilter: (value: string) => void;
  onLoanFilter: (value: string) => void;
  onCreate: () => void;
  onViewCustomer: (leadId: string) => void;
  onAdvance: (leadId: string) => void;
}) {
  return (
    <section className="app-view active-view">
      <div className="module-header">
        <div>
          <h2>Lead Management</h2>
          <p>Create, assign, search, and filter every lead in your agency pipeline.</p>
        </div>
        <button className="primary-button" type="button" onClick={onCreate}><Plus />Create Lead</button>
      </div>
      <div className="filter-bar">
        <label className="search-field">
          <Search />
          <input type="search" value={leadSearch} placeholder="Search leads by customer, mobile, or ID" onChange={(event) => onSearch(event.target.value)} />
        </label>
        <select value={statusFilter} onChange={(event) => onStatusFilter(event.target.value)}>
          <option value="All">All Statuses</option>
          {statuses.map((status) => <option key={status}>{status}</option>)}
        </select>
        <select value={loanFilter} onChange={(event) => onLoanFilter(event.target.value)}>
          <option value="All">All Loan Types</option>
          {["Personal Loan", "Home Loan", "Business Loan", "Vehicle Loan", "Education Loan"].map((type) => <option key={type}>{type}</option>)}
        </select>
      </div>
      <div className="table-shell">
        <table>
          <thead>
            <tr><th>Lead ID</th><th>Customer Name</th><th>Mobile</th><th>Loan Type</th><th>Amount</th><th>Bank / CIBIL</th><th>Status</th><th>Agent / Branch</th><th>Action</th></tr>
          </thead>
          <tbody>
            {leads.map((lead) => {
              const meta = getLeadMeta(lead);
              return (
                <tr key={lead.id}>
                  <td>{lead.id}</td>
                  <td><b>{lead.customer}</b><br /><small>PAN {meta.pan}</small></td>
                  <td>{lead.mobile}<br /><small>{meta.city}, {meta.state}</small></td>
                  <td>{lead.loanType}<br /><small>{meta.loanPurpose}</small></td>
                  <td>{formatMoney(lead.amount)}</td>
                  <td>{meta.preferredBank}<br /><small>CIBIL {meta.cibil}</small></td>
                  <td><span className={`status-pill ${statusClass(lead.status)}`}>{lead.status}</span></td>
                  <td>{lead.agent}<br /><small>{meta.branch}</small></td>
                  <td>
                    <div className="row-actions">
                      <IconButton label="View customer" onClick={() => onViewCustomer(lead.id)}><Eye /></IconButton>
                      <IconButton label="Advance lead" onClick={() => onAdvance(lead.id)}><ArrowRight /></IconButton>
                    </div>
                  </td>
                </tr>
              );
            })}
            {!leads.length && <tr><td colSpan={9}>No leads found.</td></tr>}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function CustomersView({ leads, selectedLead, selectedLeadId, onSelect }: { leads: Lead[]; selectedLead?: Lead; selectedLeadId: string; onSelect: (leadId: string) => void }) {
  if (!selectedLead) {
    return <section className="app-view active-view"><article className="panel">No customer selected.</article></section>;
  }
  const initials = selectedLead.customer.split(" ").map((name) => name[0]).join("").slice(0, 2);
  return (
    <section className="app-view active-view">
      <div className="module-header">
        <div><h2>Customer Profile</h2><p>Personal information, loan history, documents, and follow-up timeline.</p></div>
        <select value={selectedLeadId} onChange={(event) => onSelect(event.target.value)}>
          {leads.map((lead) => <option key={lead.id} value={lead.id}>{lead.customer} - {lead.id}</option>)}
        </select>
      </div>
      <div className="customer-layout">
        <article className="panel profile-card">
          <div className="profile-avatar">{initials}</div>
          <div><h2>{selectedLead.customer}</h2><p>{selectedLead.loanType} - {formatMoney(selectedLead.amount)}</p></div>
          <div className="detail-list">
            <span>Mobile <b>{selectedLead.mobile}</b></span>
            <span>Email <b>{selectedLead.email}</b></span>
            <span>Address <b>{selectedLead.address}</b></span>
            <span>Monthly Income <b>{formatMoney(selectedLead.income)}</b></span>
            <span>Employment <b>{selectedLead.employment}</b></span>
            <span>Status <b>{selectedLead.status}</b></span>
          </div>
        </article>
        <div className="profile-card">
          <article className="panel">
            <div className="panel-header"><h2>Uploaded Documents</h2><span className={`status-pill ${statusClass(selectedLead.status)}`}>{selectedLead.status}</span></div>
            <div className="document-list">
              {Object.entries(selectedLead.documents).map(([doc, done]) => (
                <article key={doc}><span>{doc}</span><span className={`status-pill ${done ? "approved" : "documents"}`}>{done ? "Uploaded" : "Pending"}</span></article>
              ))}
            </div>
          </article>
          <article className="panel">
            <div className="panel-header"><h2>Follow-up Timeline</h2><span>{selectedLead.dueDate}</span></div>
            <div className="timeline">
              {selectedLead.timeline.map((item, index) => <article key={`${item}-${index}`}><b>{item}</b><span>{selectedLead.agent}</span></article>)}
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}

function AgentsView() {
  return (
    <section className="app-view active-view">
      <div className="module-header">
        <div><h2>Agent Tracking</h2><p>Performance score, closures, conversion, commission, and activity timeline.</p></div>
      </div>
      <div className="agent-grid">
        {agents.map((agent) => (
          <article className="panel agent-card" key={agent.id}>
            <div className="score-ring">{agent.score}</div>
            <div><h3>{agent.name}</h3><p>{agent.closed} leads closed</p></div>
            <div className="detail-list">
              <span>Conversion <b>{agent.conversion}%</b></span>
              <span>Commission <b>{formatMoney(agent.commission)}</b></span>
            </div>
            <div className="progress"><span style={{ width: `${agent.score}%` }} /></div>
          </article>
        ))}
      </div>
      <article className="panel">
        <div className="panel-header"><h2>Top Performing Agents</h2><span className="status-pill processing">Leaderboard</span></div>
        <div className="leaderboard">
          {[...agents].sort((a, b) => b.score - a.score).map((agent, index) => (
            <article key={agent.id}><b>#{index + 1} {agent.name}</b><span>{agent.activity}</span><span className="status-pill approved">{agent.score}</span></article>
          ))}
        </div>
      </article>
    </section>
  );
}

function PipelineView({ leads, draggedLeadId, onDragStart, onDrop }: { leads: Lead[]; draggedLeadId: string | null; onDragStart: (leadId: string) => void; onDrop: (status: LeadStatus) => void }) {
  return (
    <section className="app-view active-view">
      <div className="module-header">
        <div><h2>Loan Pipeline Board</h2><p>Drag cards across statuses to update the pipeline.</p></div>
      </div>
      <div className="kanban-board">
        {statuses.map((status) => {
          const columnLeads = leads.filter((lead) => lead.status === status);
          return (
            <section className="kanban-column" key={status}>
              <header><h3>{status}</h3><span className={`status-pill ${statusClass(status)}`}>{columnLeads.length}</span></header>
              <div
                className="kanban-drop"
                onDragOver={(event) => event.preventDefault()}
                onDrop={() => onDrop(status)}
              >
                {columnLeads.map((lead) => (
                  <article
                    className="kanban-card"
                    draggable
                    data-active={draggedLeadId === lead.id}
                    key={lead.id}
                    onDragStart={() => onDragStart(lead.id)}
                  >
                    <b>{lead.customer}</b>
                    <small>{lead.loanType} - {formatMoney(lead.amount)}</small>
                    <footer><span>{lead.agent}</span><span>{lead.priority}</span></footer>
                  </article>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </section>
  );
}

function DocumentsView({ leads }: { leads: Lead[] }) {
  const docs = ["Aadhaar", "PAN", "Salary Slip", "Bank Statement"];
  return (
    <section className="app-view active-view">
      <div className="module-header"><div><h2>Documents</h2><p>Aadhaar, PAN, salary slips, bank statements, and verification state.</p></div></div>
      <div className="document-grid">
        {docs.map((doc) => {
          const uploaded = leads.filter((lead) => lead.documents[doc]).length;
          const width = leads.length ? (uploaded / leads.length) * 100 : 0;
          return (
            <article className="panel document-card" key={doc}>
              <FileCheck2 />
              <h3>{doc}</h3>
              <p>{uploaded} uploaded, {Math.max(0, leads.length - uploaded)} pending</p>
              <div className="progress"><span style={{ width: `${width}%` }} /></div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

function ReportsView({ leads, selectedReport, onSelectReport, onExport }: { leads: Lead[]; selectedReport: string; onSelectReport: (report: string) => void; onExport: (type: string) => void }) {
  const approved = leads.filter((lead) => ["Approved", "Disbursed"].includes(lead.status)).length;
  const revenue = leads.reduce((sum, lead) => sum + (["Approved", "Disbursed"].includes(lead.status) ? lead.amount * 0.018 : 0), 0);
  const rows = [
    ["Total Leads", leads.length, Math.max(0, leads.length - 3), "+18%"],
    ["Approved Loans", approved, Math.max(0, approved - 2), "+12%"],
    ["Pending Documents", leads.filter((lead) => lead.status === "Documents Pending").length, 4, "-22%"],
    ["Revenue", formatMoney(revenue), formatMoney(revenue * 0.86), "+14%"]
  ];
  const reports: Array<[LucideIcon, string, string]> = [
    [CalendarDays, "Daily Report", "Lead movement and follow-ups due today."],
    [CalendarRange, "Weekly Report", "Closures, pending docs, and approval movement."],
    [CalendarClock, "Monthly Report", "Disbursal revenue, growth, and branch summary."],
    [Trophy, "Agent Performance Report", "Agent score, conversion, and commission payout."],
    [IndianRupee, "Revenue Report", "Commission, bank payouts, and monthly revenue."]
  ];
  return (
    <section className="app-view active-view">
      <div className="module-header">
        <div><h2>Reports</h2><p>Generate reports and export operational data.</p></div>
        <div className="button-row">
          <button className="secondary-button" type="button" onClick={() => onExport("PDF")}><FileDown />PDF</button>
          <button className="secondary-button" type="button" onClick={() => onExport("Excel")}><Sheet />Excel</button>
          <button className="secondary-button" type="button" onClick={() => onExport("CSV")}><Database />CSV</button>
        </div>
      </div>
      <div className="report-grid">
        {reports.map(([Icon, title, copy]) => (
          <article className="panel report-card" key={title} onClick={() => onSelectReport(title)}>
            <Icon />
            <h3>{title}</h3>
            <p>{copy}</p>
          </article>
        ))}
      </div>
      <article className="panel">
        <div className="panel-header"><h2>{selectedReport}</h2><span className="status-pill approved">Ready</span></div>
        <div className="table-shell embedded">
          <table>
            <thead><tr><th>Metric</th><th>Current</th><th>Previous</th><th>Change</th></tr></thead>
            <tbody>{rows.map(([metric, current, previous, change]) => <tr key={String(metric)}><td>{metric}</td><td>{current}</td><td>{previous}</td><td>{change}</td></tr>)}</tbody>
          </table>
        </div>
      </article>
    </section>
  );
}

function ToolsView({
  leads,
  emi,
  commission,
  emiMonthly,
  commissionValue,
  onEmiChange,
  onCommissionChange
}: {
  leads: Lead[];
  emi: { amount: number; rate: number; tenure: number };
  commission: { amount: number; rate: number };
  emiMonthly: number;
  commissionValue: number;
  onEmiChange: (value: { amount: number; rate: number; tenure: number }) => void;
  onCommissionChange: (value: { amount: number; rate: number }) => void;
}) {
  return (
    <section className="app-view active-view">
      <div className="module-header"><div><h2>Premium Tools</h2><p>Auto assignment, EMI calculator, commission calculator, and audit logs.</p></div></div>
      <div className="tools-grid">
        <article className="panel">
          <div className="panel-header"><h2>Lead Auto Assignment</h2><span className="status-pill approved">Enabled</span></div>
          <div className="assignment-list">
            {leads.filter((lead) => ["New", "Contacted"].includes(lead.status)).slice(0, 4).map((lead, index) => (
              <article className="assignment-item" key={lead.id}>
                <i><Shuffle /></i>
                <div><b>{lead.customer}</b><span>{lead.loanType} matched to {agents[index % agents.length].name}</span></div>
                <span>{lead.priority}</span>
              </article>
            ))}
          </div>
        </article>
        <article className="panel">
          <div className="panel-header"><h2>Loan EMI Calculator</h2></div>
          <div className="calculator">
            <label>Loan Amount<input type="number" value={emi.amount} onChange={(event) => onEmiChange({ ...emi, amount: Number(event.target.value) })} /></label>
            <label>Interest Rate (%)<input type="number" value={emi.rate} step="0.1" onChange={(event) => onEmiChange({ ...emi, rate: Number(event.target.value) })} /></label>
            <label>Tenure (Months)<input type="number" value={emi.tenure} onChange={(event) => onEmiChange({ ...emi, tenure: Number(event.target.value) })} /></label>
            <output>{formatMoney(emiMonthly)} / month</output>
          </div>
        </article>
        <article className="panel">
          <div className="panel-header"><h2>Commission Calculator</h2></div>
          <div className="calculator">
            <label>Disbursed Amount<input type="number" value={commission.amount} onChange={(event) => onCommissionChange({ ...commission, amount: Number(event.target.value) })} /></label>
            <label>Commission Rate (%)<input type="number" value={commission.rate} step="0.05" onChange={(event) => onCommissionChange({ ...commission, rate: Number(event.target.value) })} /></label>
            <output>{formatMoney(commissionValue)}</output>
          </div>
        </article>
        <article className="panel">
          <div className="panel-header"><h2>Audit Logs</h2><span className="status-pill processing">Live</span></div>
          <div className="activity-list">
            {["Admin enabled 2FA", "New lead assigned automatically", "Bank statement uploaded", "Commission rule updated"].map((item) => (
              <article className="activity-item" key={item}><i><ShieldCheck /></i><div><b>{item}</b><span>Audit tracking</span></div><span>Today</span></article>
            ))}
          </div>
        </article>
      </div>
    </section>
  );
}

function SettingsView({ role }: { role: Role }) {
  return (
    <section className="app-view active-view">
      <div className="module-header"><div><h2>{role === "admin" ? "Settings" : "Profile"}</h2><p>Agency profile, branch management, roles, permissions, and security.</p></div></div>
      <div className="settings-grid">
        <article className="panel">
          <h2>Agency Settings</h2>
          <label>Agency Name<input defaultValue="LoanFlow Financial Services" /></label>
          <label>Primary Branch<input defaultValue="Chennai Central" /></label>
          <label>Support Email<input defaultValue="support@loanflow.example" /></label>
        </article>
        <article className="panel">
          <h2>Branch Management</h2>
          <div className="check-list">
            <label><input type="checkbox" defaultChecked /> Chennai Central</label>
            <label><input type="checkbox" defaultChecked /> Bengaluru North</label>
            <label><input type="checkbox" /> Hyderabad West</label>
          </div>
        </article>
        <article className="panel">
          <h2>User Roles</h2>
          <div className="permission-list">
            <span>Admin <b>Full Access</b></span>
            <span>Manager <b>Reports + Agents</b></span>
            <span>Agent <b>Assigned Leads</b></span>
          </div>
        </article>
        <article className="panel">
          <h2>System Settings</h2>
          <div className="check-list">
            <label><input type="checkbox" defaultChecked /> Email Notifications</label>
            <label><input type="checkbox" defaultChecked /> SMS Notifications</label>
            <label><input type="checkbox" defaultChecked /> Two Factor Authentication</label>
            <label><input type="checkbox" defaultChecked /> Session Timeout</label>
          </div>
        </article>
      </div>
    </section>
  );
}

function LeadModal({ open, onClose, onCreate }: { open: boolean; onClose: () => void; onCreate: (event: FormEvent<HTMLFormElement>) => void }) {
  return (
    <div className={`modal ${open ? "modal-open" : ""}`} aria-hidden={!open}>
      <div className="modal-card">
        <div className="modal-header">
          <h2>Create Lead</h2>
          <IconButton label="Close" onClick={onClose}><X /></IconButton>
        </div>
        <form onSubmit={onCreate}>
          <div className="form-grid">
            <label>Customer Name<input name="customer" required placeholder="Customer name" /></label>
            <label>Mobile Number<input name="mobile" required placeholder="+91 98765 43210" /></label>
            <label>Email<input name="email" type="email" placeholder="customer@example.com" /></label>
            <label>Address<input name="address" placeholder="City, State" /></label>
            <label>Loan Type<select name="loanType"><option>Personal Loan</option><option>Home Loan</option><option>Business Loan</option><option>Vehicle Loan</option><option>Education Loan</option></select></label>
            <label>Loan Amount<input name="amount" type="number" min="10000" required placeholder="500000" /></label>
            <label>Monthly Income<input name="income" type="number" min="0" placeholder="65000" /></label>
            <label>Employment Type<select name="employment"><option>Salaried</option><option>Self Employed</option><option>Business Owner</option><option>Student</option></select></label>
            <label>Select Agent<select name="agent">{agents.map((agent) => <option key={agent.id}>{agent.name}</option>)}</select></label>
            <label>Priority Level<select name="priority"><option>High</option><option>Medium</option><option>Low</option></select></label>
            <label>Due Date<input name="dueDate" type="date" /></label>
            <label>Remarks<textarea name="remarks" rows={3} placeholder="Customer notes" /></label>
          </div>
          <div className="modal-actions">
            <button className="ghost-button" type="button" onClick={onClose}>Cancel</button>
            <button className="primary-button" type="submit">Save Lead</button>
          </div>
        </form>
      </div>
    </div>
  );
}

function NotificationsModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const notifications: Array<[LucideIcon, string, string]> = [
    [Users, "New Lead Assigned", "Rahul Sharma assigned to Megha Gupta"],
    [Clock, "Follow-up Reminder", "Nisha Iyer due tomorrow"],
    [Files, "Document Uploaded", "Aadhaar received for Vikram Singh"],
    [BadgeCheck, "Loan Approved", "Amit Patel business loan approved"],
    [CircleX, "Loan Rejected", "Priya Nair rejected by bank policy"]
  ];

  return (
    <div className={`modal ${open ? "modal-open" : ""}`} aria-hidden={!open}>
      <div className="modal-card slim-modal">
        <div className="modal-header">
          <h2>Notification Center</h2>
          <IconButton label="Close" onClick={onClose}><X /></IconButton>
        </div>
        <div className="notification-list">
          {notifications.map(([Icon, title, text]) => (
            <article className="notification-item" key={title}>
              <i><Icon /></i>
              <div><b>{title}</b><span>{text}</span></div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}

function Toast({ message }: { message: string }) {
  return <div className={`toast ${message ? "show" : ""}`} role="status">{message}</div>;
}

function getViewTitle(view: View, role: Role) {
  const titles: Record<View, string> = {
    dashboard: role === "admin" ? "Agency Admin Dashboard" : "Agent Dashboard",
    leads: role === "admin" ? "Lead Management" : "My Leads",
    customers: role === "admin" ? "Customer Management" : "Follow-ups",
    agents: "Agent Tracking System",
    pipeline: "Loan Pipeline Board",
    documents: "Documents",
    reports: "Reports Module",
    tools: "Premium Features",
    settings: role === "admin" ? "Settings" : "Profile"
  };
  return titles[view];
}

function calculateEmi(principal: number, annualRate: number, tenure: number) {
  const monthlyRate = annualRate / 12 / 100;
  if (!tenure) return 0;
  return monthlyRate
    ? principal * monthlyRate * Math.pow(1 + monthlyRate, tenure) / (Math.pow(1 + monthlyRate, tenure) - 1)
    : principal / tenure;
}
