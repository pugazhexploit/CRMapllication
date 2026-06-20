const STATUSES = [
    "New",
    "Contacted",
    "Documents Pending",
    "Verification",
    "Processing",
    "Approved",
    "Rejected",
    "Disbursed"
];

const STORAGE_KEYS = {
    role: "loanflow-role",
    theme: "loanflow-theme",
    leads: "loanflow-leads"
};

const agents = [
    { id: "AG-001", name: "Vignesh Vicky", score: 92, closed: 43, conversion: 71, commission: 250000, activity: "Closed Home Loan for Anita Verma" },
    { id: "AG-002", name: "Suresh Kumar", score: 78, closed: 28, conversion: 58, commission: 142000, activity: "Uploaded PAN for Vikram Singh" },
    { id: "AG-003", name: "Megha Gupta", score: 86, closed: 35, conversion: 66, commission: 186500, activity: "Moved Rahul Sharma to Verification" },
    { id: "AG-004", name: "Arun Das", score: 69, closed: 18, conversion: 44, commission: 89000, activity: "Scheduled follow-up for Karan Mehta" }
];

const seedLeads = [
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

let currentRole = localStorage.getItem(STORAGE_KEYS.role) || "agent";
let currentView = "dashboard";
let selectedReport = "Monthly Report";
let draggedLeadId = null;

function getLeads() {
    const stored = localStorage.getItem(STORAGE_KEYS.leads);
    if (!stored) {
        localStorage.setItem(STORAGE_KEYS.leads, JSON.stringify(seedLeads));
        return [...seedLeads];
    }

    try {
        return JSON.parse(stored);
    } catch {
        localStorage.setItem(STORAGE_KEYS.leads, JSON.stringify(seedLeads));
        return [...seedLeads];
    }
}

function setLeads(leads) {
    localStorage.setItem(STORAGE_KEYS.leads, JSON.stringify(leads));
}

function formatMoney(value) {
    return `INR ${Number(value || 0).toLocaleString("en-IN")}`;
}

function statusClass(status) {
    return status.toLowerCase().replace(/\s+/g, "-").replace("documents-pending", "documents");
}

function showPage(pageId) {
    document.querySelectorAll(".page").forEach((page) => page.classList.remove("page-active"));
    const target = document.getElementById(pageId);
    if (target) {
        target.classList.add("page-active");
    }

    if (pageId === "dashboard-app") {
        buildApp();
    }

    window.scrollTo({ top: 0, behavior: "smooth" });
    refreshIcons();
}

function toggleMobileMenu() {
    document.getElementById("landing-nav")?.classList.toggle("open");
}

function loginUser(event, role) {
    event.preventDefault();
    const form = event.currentTarget;
    const error = form.querySelector("[data-form-error]");
    const invalid = [...form.elements].some((element) => element.required && !element.value.trim());

    if (invalid) {
        error.textContent = "Please complete all required fields.";
        return;
    }

    currentRole = role;
    localStorage.setItem(STORAGE_KEYS.role, role);
    error.textContent = "";
    showPage("dashboard-app");
    showToast(`${role === "admin" ? "Agency admin" : "Agent"} session started`);
}

function logoutUser() {
    localStorage.removeItem(STORAGE_KEYS.role);
    currentRole = "agent";
    showPage("landing-page");
}

function buildApp() {
    const allowedViews = currentRole === "admin"
        ? ["dashboard", "leads", "agents", "customers", "pipeline", "documents", "reports", "tools", "settings"]
        : ["dashboard", "leads", "pipeline", "customers", "documents", "reports", "settings"];

    if (!allowedViews.includes(currentView)) {
        currentView = "dashboard";
    }

    buildSidebar();
    navigateTo(currentView || "dashboard");
    populateLeadAgentSelect();
    renderCustomerSelect();
    renderNotifications();
    calculateEmi();
    calculateCommission();
}

function buildSidebar() {
    const agentMenu = [
        ["dashboard", "Dashboard", "layout-dashboard"],
        ["leads", "My Leads", "users"],
        ["pipeline", "Assigned Leads", "kanban"],
        ["customers", "Follow-ups", "phone-call"],
        ["documents", "Documents", "files"],
        ["reports", "Reports", "file-bar-chart"],
        ["settings", "Profile", "circle-user-round"]
    ];

    const adminMenu = [
        ["dashboard", "Dashboard", "layout-dashboard"],
        ["leads", "Lead Management", "users"],
        ["agents", "Agent Management", "briefcase-business"],
        ["customers", "Customer Management", "contact-round"],
        ["pipeline", "Loan Tracking", "kanban"],
        ["documents", "Documents", "files"],
        ["reports", "Reports", "file-bar-chart"],
        ["tools", "Premium Tools", "sparkles"],
        ["settings", "Settings", "settings"]
    ];

    const menu = currentRole === "admin" ? adminMenu : agentMenu;
    const sidebar = document.getElementById("sidebar-menu");
    sidebar.innerHTML = menu.map(([view, label, icon]) => `
        <button type="button" data-view="${view}" onclick="navigateTo('${view}')">
            <i data-lucide="${icon}"></i>
            ${label}
        </button>
    `).join("");

    document.getElementById("role-eyebrow").textContent = currentRole === "admin" ? "Agency Admin Workspace" : "Agent Workspace";
}

function navigateTo(view) {
    currentView = view;
    document.querySelectorAll(".app-view").forEach((section) => section.classList.remove("active-view"));
    document.getElementById(`view-${view}`)?.classList.add("active-view");
    document.querySelectorAll(".sidebar-menu button").forEach((button) => {
        button.classList.toggle("active", button.dataset.view === view);
    });

    const titles = {
        dashboard: currentRole === "admin" ? "Agency Admin Dashboard" : "Agent Dashboard",
        leads: currentRole === "admin" ? "Lead Management" : "My Leads",
        customers: currentRole === "admin" ? "Customer Management" : "Follow-ups",
        agents: "Agent Tracking System",
        pipeline: "Loan Pipeline Board",
        documents: "Documents",
        reports: "Reports Module",
        tools: "Premium Features",
        settings: currentRole === "admin" ? "Settings" : "Profile"
    };

    document.getElementById("workspace-title").textContent = titles[view] || "Dashboard";
    document.querySelector(".sidebar")?.classList.remove("sidebar-open");

    renderCurrentView();
    refreshIcons();
}

function renderCurrentView() {
    renderMetrics();
    renderLeadsChart();
    renderActivity();
    renderLeadTable();
    renderCustomerProfile();
    renderAgents();
    renderKanban();
    renderDocuments();
    renderReports();
    renderAssignments();
}

function roleLeads() {
    const leads = getLeads();
    if (currentRole === "admin") return leads;
    return leads.filter((lead) => lead.agent === "Megha Gupta" || lead.agent === "Vignesh Vicky");
}

function renderMetrics() {
    const leads = roleLeads();
    const approved = leads.filter((lead) => lead.status === "Approved" || lead.status === "Disbursed");
    const rejected = leads.filter((lead) => lead.status === "Rejected");
    const pending = leads.filter((lead) => ["New", "Contacted", "Documents Pending", "Verification", "Processing"].includes(lead.status));
    const revenue = approved.reduce((sum, lead) => sum + lead.amount * 0.018, 0);

    const adminMetrics = [
        ["Total Leads", leads.length, "+18% monthly growth", "users"],
        ["Active Agents", agents.length, "32 branches online", "briefcase-business"],
        ["Total Revenue", formatMoney(revenue), "+9.8% this month", "indian-rupee"],
        ["Pending Approvals", pending.length, "Needs review", "clock"],
        ["Monthly Growth", "18.4%", "Lead velocity", "trending-up"]
    ];

    const agentMetrics = [
        ["Assigned Leads", leads.length, "+6 this week", "users"],
        ["Pending Leads", pending.length, "Follow-up queue", "clock"],
        ["Approved Loans", approved.length, "Strong month", "badge-check"],
        ["Rejected Loans", rejected.length, "Review reasons", "circle-x"],
        ["Commission Earned", formatMoney(revenue * 0.42), "This cycle", "wallet"]
    ];

    const metrics = currentRole === "admin" ? adminMetrics : agentMetrics;
    document.getElementById("metric-grid").innerHTML = metrics.map(([label, value, trend, icon]) => `
        <article class="metric-card">
            <i data-lucide="${icon}"></i>
            <span>${label}</span>
            <strong>${value}</strong>
            <small>${trend}</small>
        </article>
    `).join("");
}

function renderLeadsChart() {
    const values = [42, 58, 51, 76, 88, 104, 94, 128];
    const labels = ["Nov", "Dec", "Jan", "Feb", "Mar", "Apr", "May", "Jun"];
    const max = Math.max(...values);
    document.getElementById("leads-chart").innerHTML = values.map((value, index) => `
        <div>
            <span style="height:${Math.max(16, (value / max) * 100)}%"></span>
            <small>${labels[index]}</small>
        </div>
    `).join("");
}

function renderActivity() {
    const leads = roleLeads().slice(0, 5);
    document.getElementById("activity-list").innerHTML = leads.map((lead) => `
        <article class="activity-item">
            <i data-lucide="activity"></i>
            <div>
                <b>${lead.customer}</b>
                <span>${lead.loanType} moved to ${lead.status}</span>
            </div>
            <span>${lead.agent}</span>
        </article>
    `).join("");

    const auditItems = [
        ["shield-check", "Admin enabled 2FA", "Today 09:30"],
        ["user-plus", "New lead assigned automatically", "Today 10:15"],
        ["file-up", "Bank statement uploaded", "Today 11:00"],
        ["settings", "Commission rule updated", "Yesterday"]
    ];

    const auditList = document.getElementById("audit-list");
    if (auditList) {
        auditList.innerHTML = auditItems.map(([icon, title, time]) => `
            <article class="activity-item">
                <i data-lucide="${icon}"></i>
                <div><b>${title}</b><span>Audit tracking</span></div>
                <span>${time}</span>
            </article>
        `).join("");
    }
}

function renderLeadTable() {
    const body = document.getElementById("lead-table-body");
    if (!body) return;

    const query = (document.getElementById("lead-search")?.value || "").toLowerCase();
    const status = document.getElementById("status-filter")?.value || "All";
    const loanType = document.getElementById("loan-filter")?.value || "All";

    const filtered = roleLeads().filter((lead) => {
        const searchable = `${lead.id} ${lead.customer} ${lead.mobile} ${lead.loanType} ${lead.agent}`.toLowerCase();
        return searchable.includes(query)
            && (status === "All" || lead.status === status)
            && (loanType === "All" || lead.loanType === loanType);
    });

    body.innerHTML = filtered.map((lead) => `
        <tr>
            <td>${lead.id}</td>
            <td><b>${lead.customer}</b><br><small>${lead.email}</small></td>
            <td>${lead.mobile}</td>
            <td>${lead.loanType}</td>
            <td>${formatMoney(lead.amount)}</td>
            <td><span class="status-pill ${statusClass(lead.status)}">${lead.status}</span></td>
            <td>${lead.agent}</td>
            <td>
                <div class="row-actions">
                    <button class="icon-button" type="button" onclick="setCustomer('${lead.id}')" aria-label="View customer"><i data-lucide="eye"></i></button>
                    <button class="icon-button" type="button" onclick="advanceLead('${lead.id}')" aria-label="Advance lead"><i data-lucide="arrow-right"></i></button>
                </div>
            </td>
        </tr>
    `).join("") || `<tr><td colspan="8">No leads found.</td></tr>`;

    refreshIcons();
}

function renderCustomerSelect() {
    const select = document.getElementById("customer-select");
    if (!select) return;
    select.innerHTML = roleLeads().map((lead) => `<option value="${lead.id}">${lead.customer} - ${lead.id}</option>`).join("");
}

function setCustomer(leadId) {
    const select = document.getElementById("customer-select");
    if (select) select.value = leadId;
    navigateTo("customers");
}

function renderCustomerProfile() {
    const container = document.getElementById("customer-profile");
    const select = document.getElementById("customer-select");
    if (!container || !select) return;

    const leads = roleLeads();
    if (!select.value && leads[0]) select.value = leads[0].id;
    const lead = leads.find((item) => item.id === select.value) || leads[0];
    if (!lead) {
        container.innerHTML = `<article class="panel">No customer selected.</article>`;
        return;
    }

    const initials = lead.customer.split(" ").map((name) => name[0]).join("").slice(0, 2);
    container.innerHTML = `
        <article class="panel profile-card">
            <div class="profile-avatar">${initials}</div>
            <div>
                <h2>${lead.customer}</h2>
                <p>${lead.loanType} - ${formatMoney(lead.amount)}</p>
            </div>
            <div class="detail-list">
                <span>Mobile <b>${lead.mobile}</b></span>
                <span>Email <b>${lead.email}</b></span>
                <span>Address <b>${lead.address}</b></span>
                <span>Monthly Income <b>${formatMoney(lead.income)}</b></span>
                <span>Employment <b>${lead.employment}</b></span>
                <span>Status <b>${lead.status}</b></span>
            </div>
        </article>
        <div class="profile-card">
            <article class="panel">
                <div class="panel-header"><h2>Uploaded Documents</h2><span class="status-pill ${statusClass(lead.status)}">${lead.status}</span></div>
                <div class="document-list">
                    ${Object.entries(lead.documents).map(([doc, done]) => `
                        <article>
                            <span>${doc}</span>
                            <span class="status-pill ${done ? "approved" : "documents"}">${done ? "Uploaded" : "Pending"}</span>
                        </article>
                    `).join("")}
                </div>
            </article>
            <article class="panel">
                <div class="panel-header"><h2>Follow-up Timeline</h2><span>${lead.dueDate}</span></div>
                <div class="timeline">
                    ${lead.timeline.map((item) => `<article><b>${item}</b><span>${lead.agent}</span></article>`).join("")}
                </div>
            </article>
        </div>
    `;
}

function renderAgents() {
    const grid = document.getElementById("agent-grid");
    const leaderboard = document.getElementById("leaderboard");
    if (!grid || !leaderboard) return;

    grid.innerHTML = agents.map((agent) => `
        <article class="panel agent-card">
            <div class="score-ring">${agent.score}</div>
            <div>
                <h3>${agent.name}</h3>
                <p>${agent.closed} leads closed</p>
            </div>
            <div class="detail-list">
                <span>Conversion <b>${agent.conversion}%</b></span>
                <span>Commission <b>${formatMoney(agent.commission)}</b></span>
            </div>
            <div class="progress"><span style="width:${agent.score}%"></span></div>
        </article>
    `).join("");

    leaderboard.innerHTML = [...agents]
        .sort((a, b) => b.score - a.score)
        .map((agent, index) => `
            <article>
                <b>#${index + 1} ${agent.name}</b>
                <span>${agent.activity}</span>
                <span class="status-pill approved">${agent.score}</span>
            </article>
        `).join("");
}

function renderKanban() {
    const board = document.getElementById("kanban-board");
    if (!board) return;
    const leads = roleLeads();

    board.innerHTML = STATUSES.map((status) => {
        const columnLeads = leads.filter((lead) => lead.status === status);
        return `
            <section class="kanban-column" data-status="${status}">
                <header>
                    <h3>${status}</h3>
                    <span class="status-pill ${statusClass(status)}">${columnLeads.length}</span>
                </header>
                <div class="kanban-drop" data-status="${status}">
                    ${columnLeads.map((lead) => `
                        <article class="kanban-card" draggable="true" data-lead-id="${lead.id}">
                            <b>${lead.customer}</b>
                            <small>${lead.loanType} - ${formatMoney(lead.amount)}</small>
                            <footer><span>${lead.agent}</span><span>${lead.priority}</span></footer>
                        </article>
                    `).join("")}
                </div>
            </section>
        `;
    }).join("");

    bindKanbanEvents();
}

function bindKanbanEvents() {
    document.querySelectorAll(".kanban-card").forEach((card) => {
        card.addEventListener("dragstart", () => {
            draggedLeadId = card.dataset.leadId;
        });
    });

    document.querySelectorAll(".kanban-drop").forEach((drop) => {
        drop.addEventListener("dragover", (event) => {
            event.preventDefault();
            drop.classList.add("drop-active");
        });

        drop.addEventListener("dragleave", () => drop.classList.remove("drop-active"));
        drop.addEventListener("drop", () => {
            drop.classList.remove("drop-active");
            if (!draggedLeadId) return;
            updateLeadStatus(draggedLeadId, drop.dataset.status);
            draggedLeadId = null;
        });
    });
}

function updateLeadStatus(leadId, nextStatus) {
    const leads = getLeads().map((lead) => {
        if (lead.id !== leadId) return lead;
        return {
            ...lead,
            status: nextStatus,
            timeline: [`Status updated to ${nextStatus}`, ...lead.timeline]
        };
    });

    setLeads(leads);
    renderCurrentView();
    showToast(`Lead ${leadId} moved to ${nextStatus}`);
}

function advanceLead(leadId) {
    const leads = getLeads();
    const lead = leads.find((item) => item.id === leadId);
    if (!lead) return;

    const index = STATUSES.indexOf(lead.status);
    const nextStatus = STATUSES[Math.min(index + 1, STATUSES.length - 1)];
    updateLeadStatus(leadId, nextStatus);
}

function renderDocuments() {
    const grid = document.getElementById("document-grid");
    if (!grid) return;

    const docs = ["Aadhaar", "PAN", "Salary Slip", "Bank Statement"];
    const leads = roleLeads();
    grid.innerHTML = docs.map((doc) => {
        const uploaded = leads.filter((lead) => lead.documents[doc]).length;
        const pending = Math.max(0, leads.length - uploaded);
        return `
            <article class="panel document-card">
                <i data-lucide="file-check-2"></i>
                <h3>${doc}</h3>
                <p>${uploaded} uploaded, ${pending} pending</p>
                <div class="progress"><span style="width:${leads.length ? (uploaded / leads.length) * 100 : 0}%"></span></div>
            </article>
        `;
    }).join("");
}

function renderReports() {
    const table = document.getElementById("report-table");
    if (!table) return;

    const leads = roleLeads();
    const approved = leads.filter((lead) => ["Approved", "Disbursed"].includes(lead.status)).length;
    const revenue = leads.reduce((sum, lead) => sum + (["Approved", "Disbursed"].includes(lead.status) ? lead.amount * 0.018 : 0), 0);
    const rows = [
        ["Total Leads", leads.length, Math.max(0, leads.length - 3), "+18%"],
        ["Approved Loans", approved, Math.max(0, approved - 2), "+12%"],
        ["Pending Documents", leads.filter((lead) => lead.status === "Documents Pending").length, 4, "-22%"],
        ["Revenue", formatMoney(revenue), formatMoney(revenue * 0.86), "+14%"]
    ];

    document.getElementById("selected-report-title").textContent = selectedReport;
    table.innerHTML = rows.map(([metric, current, previous, change]) => `
        <tr><td>${metric}</td><td>${current}</td><td>${previous}</td><td>${change}</td></tr>
    `).join("");
}

function selectReport(reportName) {
    selectedReport = reportName;
    renderReports();
    showToast(`${reportName} selected`);
}

function exportReport(type) {
    const status = document.getElementById("export-status");
    status.textContent = `${type} queued`;
    showToast(`${selectedReport} export queued as ${type}`);
    setTimeout(() => {
        status.textContent = "Ready";
    }, 1600);
}

function renderAssignments() {
    const list = document.getElementById("assignment-list");
    if (!list) return;

    const leads = getLeads().filter((lead) => ["New", "Contacted"].includes(lead.status)).slice(0, 4);
    list.innerHTML = leads.map((lead, index) => {
        const agent = agents[index % agents.length];
        return `
            <article class="assignment-item">
                <i data-lucide="shuffle"></i>
                <div><b>${lead.customer}</b><span>${lead.loanType} matched to ${agent.name}</span></div>
                <span>${lead.priority}</span>
            </article>
        `;
    }).join("");
}

function renderNotifications() {
    const list = document.getElementById("notification-list");
    if (!list) return;
    const notifications = [
        ["user-plus", "New Lead Assigned", "Rahul Sharma assigned to Megha Gupta"],
        ["clock", "Follow-up Reminder", "Nisha Iyer due tomorrow"],
        ["file-up", "Document Uploaded", "Aadhaar received for Vikram Singh"],
        ["badge-check", "Loan Approved", "Amit Patel business loan approved"],
        ["circle-x", "Loan Rejected", "Priya Nair rejected by bank policy"]
    ];

    list.innerHTML = notifications.map(([icon, title, text]) => `
        <article class="notification-item">
            <i data-lucide="${icon}"></i>
            <div><b>${title}</b><span>${text}</span></div>
        </article>
    `).join("");
}

function populateLeadAgentSelect() {
    const select = document.getElementById("lead-agent-select");
    if (!select) return;
    select.innerHTML = agents.map((agent) => `<option>${agent.name}</option>`).join("");
}

function createLead(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    const leads = getLeads();
    const nextId = `LF-${1024 + leads.length}`;

    const lead = {
        id: nextId,
        customer: data.customer,
        mobile: data.mobile,
        email: data.email || "pending@example.com",
        address: data.address || "Not captured",
        loanType: data.loanType,
        amount: Number(data.amount),
        income: Number(data.income || 0),
        employment: data.employment,
        status: "New",
        agent: data.agent,
        priority: data.priority,
        dueDate: data.dueDate || new Date().toISOString().slice(0, 10),
        remarks: data.remarks || "No remarks",
        documents: { Aadhaar: false, PAN: false, "Salary Slip": false, "Bank Statement": false },
        timeline: ["Lead submitted", `Assigned to ${data.agent}`]
    };

    leads.unshift(lead);
    setLeads(leads);
    form.reset();
    populateLeadAgentSelect();
    closeModal("lead-modal");
    renderCustomerSelect();
    renderCurrentView();
    showToast(`Lead ${nextId} created`);
}

function openModal(id) {
    const modal = document.getElementById(id);
    if (!modal) return;
    modal.classList.add("modal-open");
    modal.setAttribute("aria-hidden", "false");
    refreshIcons();
}

function closeModal(id) {
    const modal = document.getElementById(id);
    if (!modal) return;
    modal.classList.remove("modal-open");
    modal.setAttribute("aria-hidden", "true");
}

function calculateEmi() {
    const principal = Number(document.getElementById("emi-principal")?.value || 0);
    const annualRate = Number(document.getElementById("emi-rate")?.value || 0);
    const tenure = Number(document.getElementById("emi-tenure")?.value || 1);
    const monthlyRate = annualRate / 12 / 100;
    const emi = monthlyRate
        ? principal * monthlyRate * Math.pow(1 + monthlyRate, tenure) / (Math.pow(1 + monthlyRate, tenure) - 1)
        : principal / tenure;
    const output = document.getElementById("emi-output");
    if (output) output.textContent = `${formatMoney(Math.round(emi))} / month`;
}

function calculateCommission() {
    const amount = Number(document.getElementById("commission-amount")?.value || 0);
    const rate = Number(document.getElementById("commission-rate")?.value || 0);
    const output = document.getElementById("commission-output");
    if (output) output.textContent = formatMoney(Math.round(amount * rate / 100));
}

function toggleTheme() {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    localStorage.setItem(STORAGE_KEYS.theme, next);
}

function toggleSidebar() {
    document.querySelector(".sidebar")?.classList.toggle("sidebar-open");
}

function showToast(message) {
    const toast = document.getElementById("toast");
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(showToast.timer);
    showToast.timer = setTimeout(() => toast.classList.remove("show"), 2600);
}

function refreshIcons() {
    if (window.lucide) {
        window.lucide.createIcons();
    }
}

document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
        document.querySelectorAll(".modal-open").forEach((modal) => closeModal(modal.id));
        document.querySelector(".sidebar")?.classList.remove("sidebar-open");
    }
});

document.addEventListener("DOMContentLoaded", () => {
    const savedTheme = localStorage.getItem(STORAGE_KEYS.theme);
    if (savedTheme) {
        document.documentElement.dataset.theme = savedTheme;
    }

    if (!localStorage.getItem(STORAGE_KEYS.leads)) {
        setLeads(seedLeads);
    }

    populateLeadAgentSelect();
    renderNotifications();
    refreshIcons();
});
