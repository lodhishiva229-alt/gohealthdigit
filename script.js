
const DB = {
  clinics: "ghd_clinics",
  appointments: "ghd_appointments",
  staff: "ghd_staff",
  tasks: "ghd_tasks",
  leads: "ghd_leads",
  patients: "ghd_patients",
  expenses: "ghd_expenses",
  reviews: "ghd_reviews",
  features: "ghd_features",
  settings: "ghd_settings",
  activity: "ghd_activity"
};

const defaults = {
  theme: "light",
  color: "#2563eb",
  compact: false,
  lock: false,
  password: "",
  name: "Admin",
  mobile: "",
  notifications: true,
  language: "English"
};

let settings = load(DB.settings, defaults);
let currentPage = "dashboard";

function load(key, fallback = []) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

function save(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function rows(key) {
  return load(key, []);
}

const modules = [
  ["clinics","Clinic Management","hospital","Manage clinic records"],
  ["doctors","Doctor Management","user-doctor","Doctor details"],
  ["patients","Patient Management","hospital-user","Patient records"],
  ["appointments","Appointments","calendar-check","Manage appointments"],
  ["staff","Staff Management","users","Manage staff"],
  ["visits","Daily Visit Planner","route","Plan daily visits"],
  ["reviews","Clinic Reviews","star","Clinic feedback"],
  ["map","World Map","map-location-dot","Clinic locations"],
  ["leads","Lead Management","bullseye","Manage leads"],
  ["tasks","Tasks & Reminders","list-check","Manage tasks"],
  ["expenses","Expenses","wallet","Manage expenses"],
  ["documents","Documents","folder-open","Document manager"],
  ["reports","Reports & Analytics","chart-line","Business reports"],
  ["activity","Activity Log","clock-rotate-left","System activity"],
  ["backup","Backup & Restore","database","Manage backups"],
  ["notifications","Notifications","bell","Your notifications"]
];

let enabled = load(DB.features, modules.map(m => m[0]));
if (!localStorage.getItem(DB.features)) save(DB.features, enabled);

function logActivity(action) {
  const history = rows(DB.activity);
  history.unshift({ action, date: new Date().toLocaleString() });
  save(DB.activity, history.slice(0, 300));
}

function toast(message) {
  const el = document.getElementById("toast");
  el.textContent = message;
  el.classList.add("show");
  setTimeout(() => el.classList.remove("show"), 2500);
}

function applySettings() {
  document.body.classList.toggle("dark", settings.theme === "dark");
  document.body.classList.toggle("compact", settings.compact);
  document.documentElement.style.setProperty("--primary", settings.color);
  document.documentElement.style.setProperty(
    "--primary-light", settings.color + "20"
  );
}

function login() {
  const mobile = document.getElementById("loginMobile").value.trim();
  const password = document.getElementById("loginPassword").value;

  if (!/^[0-9]{10}$/.test(mobile)) {
    alert("Please enter a valid 10 digit mobile number");
    return;
  }
  if (!password) {
    alert("Please enter password");
    return;
  }

  if (settings.password && password !== settings.password) {
    alert("Incorrect password");
    return;
  }

  settings.mobile = mobile;
  settings.name = settings.name || "Admin";
  save(DB.settings, settings);
  openApp();
}

function openApp() {
  document.getElementById("loginScreen").classList.add("hidden");
  document.getElementById("app").classList.remove("hidden");
  document.getElementById("staffName").textContent = settings.name;
  applySettings();
  renderNav();
  navigate("dashboard");
}

function logout() {
  document.getElementById("app").classList.add("hidden");
  document.getElementById("loginScreen").classList.remove("hidden");
  document.getElementById("loginPassword").value = "";
}

function toggleSidebar() {
  const side = document.getElementById("sidebar");
  if (window.innerWidth <= 700) {
    side.classList.toggle("open");
  } else {
    settings.compact = !settings.compact;
    save(DB.settings, settings);
    applySettings();
  }
}

function toggleTheme() {
  settings.theme = settings.theme === "dark" ? "light" : "dark";
  save(DB.settings, settings);
  applySettings();
  toast("Theme updated");
}

function renderNav() {
  document.querySelectorAll(".nav-item[data-page]").forEach(btn => {
    const page = btn.dataset.page;
    btn.classList.toggle(
      "hidden",
      page !== "dashboard" && page !== "settings" && !enabled.includes(page)
    );
  });
}

function navigate(page) {
  currentPage = page;
  const module = modules.find(m => m[0] === page);
  const title = page === "dashboard" ? "Dashboard" :
    page === "settings" ? "Settings" :
    page === "notifications" ? "Notifications" :
    (module ? module[1] : page);

  document.getElementById("pageTitle").textContent = title;
  document.querySelectorAll(".nav-item").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.page === page);
  });

  if (window.innerWidth <= 700) {
    document.getElementById("sidebar").classList.remove("open");
  }

  if (page === "dashboard") renderDashboard();
  else if (page === "settings") renderSettings();
  else if (page === "backup") renderBackup();
  else if (page === "reports") renderReports();
  else if (page === "activity") renderActivity();
  else if (page === "notifications") renderNotifications();
  else renderModule(page);
}

document.getElementById("navigation").addEventListener("click", e => {
  const btn = e.target.closest("[data-page]");
  if (btn) navigate(btn.dataset.page);
});

function renderDashboard() {
  const total = key => rows(key).length;

  document.getElementById("content").innerHTML = `
    <div class="welcome">
      <div>
        <h1>Welcome back, ${escapeHTML(settings.name)} 👋</h1>
        <p>Here is your healthcare business overview.</p>
      </div>
      <button class="primary-btn" onclick="navigate('clinics')">
        <i class="fa-solid fa-plus"></i> Add New Clinic
      </button>
    </div>

    <div class="stats-grid">
      ${stat("Total Clinics",total(DB.clinics),"hospital")}
      ${stat("Appointments",total(DB.appointments),"calendar-check")}
      ${stat("Staff Members",total(DB.staff),"users")}
      ${stat("Tasks",total(DB.tasks),"list-check")}
    </div>

    <div class="section-heading">
      <h3>Quick Access</h3>
      <span class="badge">Your Workspace</span>
    </div>
    <div class="feature-grid">
      ${modules.filter(m => enabled.includes(m[0])).map(m => `
        <button class="feature-card" onclick="navigate('${m[0]}')">
          <i class="fa-solid fa-${m[2]}"></i>
          <b>${m[1]}</b><small>${m[3]}</small>
        </button>
      `).join("")}
    </div>

    <div class="section-heading">
      <h3>Dashboard Customization</h3>
      <button class="secondary-btn" onclick="navigate('settings')">Open Settings</button>
    </div>
    <div class="panel">
      <p>Manage your website appearance, password, features and data from Settings.</p>
      <button class="primary-btn" onclick="navigate('settings')">Customize Dashboard</button>
    </div>
  `;
}

function stat(name, value, icon) {
  return `<div class="stat-card">
    <div class="stat-top"><span class="stat-icon"><i class="fa-solid fa-${icon}"></i></span></div>
    <h2>${value}</h2><p>${name}</p>
  </div>`;
}

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&":"&amp;", "<":"&lt;", ">":"&gt;",
    '"':"&quot;", "'":"&#39;"
  })[char]);
}

function renderModule(page) {
  const module = modules.find(m => m[0] === page);
  if (!module) return;

  const dataKey = {
    clinics:DB.clinics, appointments:DB.appointments,
    staff:DB.staff, tasks:DB.tasks, leads:DB.leads,
    patients:DB.patients, expenses:DB.expenses, reviews:DB.reviews
  }[page];

  if (page === "map") {
    document.getElementById("content").innerHTML = `
      <div class="panel">
        <h3>World Map</h3>
        <p>Search for a clinic address to open its location on Google Maps.</p>
        <div class="field">
          <label>Search location</label>
          <input id="mapSearch" placeholder="Enter city or clinic address">
        </div>
        <button class="primary-btn" onclick="openMap()">Open in Google Maps</button>
      </div>
      <div class="panel"><h3>Saved Clinic Locations</h3>
      ${rows(DB.clinics).map(c => `<p>${escapeHTML(c.name)} – ${escapeHTML(c.address)}</p>`).join("") || "No clinics saved yet."}
      </div>`;
    return;
  }

  if (page === "visits") {
    document.getElementById("content").innerHTML = `
      <div class="panel"><h3>Daily Visit Planner</h3>
        <div class="field"><label>Visit Date</label><input id="visitDate" type="date"></div>
        <div class="field"><label>Visit Notes</label><textarea id="visitNote" placeholder="Enter today's visit plan"></textarea></div>
        <button class="primary-btn" onclick="saveVisit()">Save Visit Plan</button>
      </div>
      <div class="panel"><h3>Visit Plans</h3>${renderTable(rows(DB.tasks),["date","name","notes"])}</div>`;
    return;
  }

  if (!dataKey) return;

  const fields = {
    clinics:["Clinic Name","Doctor Name","Phone","Address","City","District"],
    appointments:["Clinic Name","Doctor Name","Phone","Date","Time","Notes"],
    staff:["Staff Name","Phone","Role","Area","Email"],
    tasks:["Task Name","Date","Priority","Notes"],
    leads:["Lead Name","Phone","Clinic","Status","Next Follow-up"],
    patients:["Patient Name","Phone","Age","City","Notes"],
    expenses:["Expense Name","Amount","Date","Category","Notes"],
    reviews:["Clinic Name","Rating","Review","Date"]
  }[page];

  document.getElementById("content").innerHTML = `
    <div class="welcome">
      <div><h1>${module[1]}</h1><p>${module[3]}</p></div>
      <button class="primary-btn" onclick="openAddForm('${page}')">
        <i class="fa-solid fa-plus"></i> Add New
      </button>
    </div>
    <div class="panel">
      <div class="field"><label>Search Records</label>
        <input class="search-input" id="recordSearch" placeholder="Search..." oninput="filterTable()">
      </div>
      <div class="table-wrap">
        <table id="recordsTable">
          <thead><tr>${fields.map(f=>`<th>${f}</th>`).join("")}<th>Action</th></tr></thead>
          <tbody>${renderRecords(dataKey,fields)}</tbody>
        </table>
      </div>
    </div>
  `;
}

function renderRecords(key, fields) {
  const data = rows(key);
  if (!data.length) return `<tr><td colspan="${fields.length+1}" class="empty">No records found. Click Add New.</td></tr>`;

  return data.map((item,index) => `
    <tr>
      ${fields.map(f=>`<td>${escapeHTML(item[f] || "-")}</td>`).join("")}
      <td><button class="danger-btn" onclick="deleteRecord('${key}',${index})">Delete</button></td>
    </tr>
  `).join("");
}

function renderTable(data, fields) {
  if (!data.length) return `<p class="empty">No records yet.</p>`;
  return `<div class="table-wrap"><table>
    <thead><tr>${fields.map(f=>`<th>${f}</th>`).join("")}</tr></thead>
    <tbody>${data.map(row=>`<tr>${fields.map(f=>`<td>${escapeHTML(row[f] || "-")}</td>`).join("")}</tr>`).join("")}</tbody>
  </table></div>`;
}

function openAddForm(page) {
  const fieldNames = {
    clinics:["Clinic Name","Doctor Name","Phone","Address","City","District"],
    appointments:["Clinic Name","Doctor Name","Phone","Date","Time","Notes"],
    staff:["Staff Name","Phone","Role","Area","Email"],
    tasks:["Task Name","Date","Priority","Notes"],
    leads:["Lead Name","Phone","Clinic","Status","Next Follow-up"],
    patients:["Patient Name","Phone","Age","City","Notes"],
    expenses:["Expense Name","Amount","Date","Category","Notes"],
    reviews:["Clinic Name","Rating","Review","Date"]
  }[page];

  document.getElementById("modalContent").innerHTML = `
    <h2>Add New ${page}</h2>
    <form id="recordForm">
      ${fieldNames.map((f,i)=>`
        <div class="field">
          <label>${f}</label>
          <input name="${f}" placeholder="Enter ${f}" ${i===0?"required":""}>
        </div>`).join("")}
      <button class="primary-btn full" type="submit">Save Record</button>
    </form>
  `;
  document.getElementById("modal").classList.remove("hidden");

  document.getElementById("recordForm").onsubmit = e => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.target).entries());
    const key = {
      clinics:DB.clinics,appointments:DB.appointments,staff:DB.staff,
      tasks:DB.tasks,leads:DB.leads,patients:DB.patients,
      expenses:DB.expenses,reviews:DB.reviews
    }[page];
    const list = rows(key);
    list.push(data);
    save(key,list);
    logActivity("Added new " + page + " record");
    closeModal();
    navigate(page);
    toast("Record saved successfully");
  };
}

function deleteRecord(key,index) {
  if (!confirm("Are you sure you want to delete this record?")) return;
  const list = rows(key);
  list.splice(index,1);
  save(key,list);
  logActivity("Deleted a record");
  navigate(currentPage);
  toast("Record deleted");
}

function filterTable() {
  const query = document.getElementById("recordSearch").value.toLowerCase();
  document.querySelectorAll("#recordsTable tbody tr").forEach(row => {
    row.style.display = row.textContent.toLowerCase().includes(query) ? "" : "none";
  });
}

function closeModal() {
  document.getElementById("modal").classList.add("hidden");
}

function openMap() {
  const q = document.getElementById("mapSearch").value.trim();
  if (!q) return toast("Enter a location first");
  window.open("https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(q),"_blank");
}

function saveVisit() {
  const date = document.getElementById("visitDate").value;
  const notes = document.getElementById("visitNote").value;
  if (!date || !notes) return toast("Enter date and visit notes");
  const list = rows(DB.tasks);
  list.push({name:"Daily Visit",date,notes});
  save(DB.tasks,list);
  logActivity("Saved daily visit plan");
  toast("Visit plan saved");
  navigate("visits");
}

function renderSettings() {
  const colors = ["#2563eb","#0d9488","#7c3aed","#16a34a","#ea580c","#db2777"];
  document.getElementById("content").innerHTML = `
    <div class="welcome"><div><h1>Website Settings</h1><p>Customize your GHD Healthcare experience.</p></div></div>

    <div class="panel">
      <h3><i class="fa-solid fa-palette"></i> Appearance & Theme</h3>
      <div class="switch-row"><div><b>Dark Mode</b><small>Switch between light and dark appearance</small></div>
        <label class="switch"><input type="checkbox" ${settings.theme==="dark"?"checked":""} onchange="changeSetting('theme',this.checked?'dark':'light')"><span class="slider"></span></label>
      </div>
      <div class="switch-row"><div><b>Compact Sidebar</b><small>Make the sidebar smaller</small></div>
        <label class="switch"><input type="checkbox" ${settings.compact?"checked":""} onchange="changeSetting('compact',this.checked)"><span class="slider"></span></label>
      </div>
      <p><b>Choose Website Color</b></p>
      <div class="color-options">
        ${colors.map(c=>`<button class="color-dot ${settings.color===c?"selected":""}" style="background:${c}" onclick="changeSetting('color','${c}')"></button>`).join("")}
      </div>
    </div>

    <div class="panel">
      <h3><i class="fa-solid fa-user-gear"></i> Profile Settings</h3>
      <div class="field"><label>Admin Name</label><input id="settingName" value="${escapeHTML(settings.name)}"></div>
      <div class="field"><label>Mobile Number</label><input id="settingMobile" value="${escapeHTML(settings.mobile)}"></div>
      <button class="primary-btn" onclick="saveProfile()">Save Profile</button>
    </div>

    <div class="panel">
      <h3><i class="fa-solid fa-lock"></i> Security & Website Lock</h3>
      <div class="field"><label>Change Demo Password</label><input type="password" id="newPassword" placeholder="Enter new password"></div>
      <button class="primary-btn" onclick="changePassword()">Change Password</button>
      <div class="switch-row"><div><b>Website Lock</b><small>Lock the app when you log out</small></div>
        <label class="switch"><input type="checkbox" ${settings.lock?"checked":""} onchange="changeSetting('lock',this.checked)"><span class="slider"></span></label>
      </div>
    </div>

    <div class="panel">
      <h3><i class="fa-solid fa-bell"></i> Notifications</h3>
      <div class="switch-row"><div><b>Notifications</b><small>Enable website notification preferences</small></div>
        <label class="switch"><input type="checkbox" ${settings.notifications?"checked":""} onchange="changeSetting('notifications',this.checked)"><span class="slider"></span></label>
      </div>
    </div>

    <div class="panel">
      <h3><i class="fa-solid fa-sliders"></i> Dashboard Menu Manager</h3>
      <p>Turn features ON or OFF. Dashboard and Settings will always remain available.</p>
      ${modules.map(m=>`
        <div class="switch-row">
          <div><b>${m[1]}</b><small>${m[3]}</small></div>
          <label class="switch">
            <input type="checkbox" ${enabled.includes(m[0])?"checked":""} onchange="toggleFeature('${m[0]}',this.checked)">
            <span class="slider"></span>
          </label>
        </div>`).join("")}
    </div>

    <div class="panel">
      <h3><i class="fa-solid fa-language"></i> Language</h3>
      <div class="field"><label>Website Language Preference</label>
        <select id="languageSelect">
          <option ${settings.language==="English"?"selected":""}>English</option>
          <option ${settings.language==="Hindi"?"selected":""}>Hindi</option>
        </select>
      </div>
      <button class="primary-btn" onclick="changeSetting('language',document.getElementById('languageSelect').value)">Save Language Preference</button>
    </div>

    <div class="panel">
      <h3><i class="fa-solid fa-circle-info"></i> System Information</h3>
      <p>GHD Healthcare CRM · Version 2.0</p>
      <p>Data storage: This browser's local storage</p>
      <button class="danger-btn" onclick="resetApp()">Reset All Website Data</button>
    </div>
  `;
}

function changeSetting(key,value) {
  settings[key] = value;
  save(DB.settings,settings);
  applySettings();
  if (key === "language") toast("Language preference saved");
  else toast("Setting updated");
  if (currentPage === "settings") renderSettings();
}

function toggleFeature(key,checked) {
  enabled = checked ? [...enabled,key] : enabled.filter(x=>x!==key);
  save(DB.features,enabled);
  renderNav();
  logActivity("Changed feature setting: " + key);
  toast("Feature setting updated");
}

function saveProfile() {
  settings.name = document.getElementById("settingName").value.trim() || "Admin";
  settings.mobile = document.getElementById("settingMobile").value.trim();
  save(DB.settings,settings);
  document.getElementById("staffName").textContent = settings.name;
  toast("Profile updated");
}

function changePassword() {
  const pass = document.getElementById("newPassword").value;
  if (pass.length < 6) return toast("Password must have at least 6 characters");
  settings.password = pass;
  save(DB.settings,settings);
  logActivity("Changed demo password");
  toast("Demo password changed");
  document.getElementById("newPassword").value = "";
}

function renderBackup() {
  document.getElementById("content").innerHTML = `
    <div class="panel">
      <h3>Backup & Restore</h3>
      <p>Download a JSON backup of your CRM records.</p>
      <button class="primary-btn" onclick="exportBackup()">Download Backup</button>
      <hr>
      <div class="field"><label>Restore Backup JSON</label><input type="file" id="backupFile" accept=".json"></div>
      <button class="secondary-btn" onclick="importBackup()">Restore Backup</button>
    </div>
    <div class="panel">
      <h3>Export Clinic Data</h3>
      <button class="primary-btn" onclick="exportCSV()">Download Clinics CSV</button>
    </div>`;
}

function exportBackup() {
  const backup = {};
  Object.values(DB).forEach(key => backup[key] = localStorage.getItem(key));
  downloadFile("ghd-healthcare-backup.json",JSON.stringify(backup,null,2),"application/json");
}

function importBackup() {
  const file = document.getElementById("backupFile").files[0];
  if (!file) return toast("Choose a backup file");
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const data = JSON.parse(reader.result);
      if (!data || typeof data !== "object" || Array.isArray(data)) throw Error();
      if (!confirm("Restore backup? Current records may be replaced.")) return;
      Object.values(DB).forEach(key => {
        if (typeof data[key] === "string") localStorage.setItem(key,data[key]);
      });
      toast("Backup restored. Reloading...");
      setTimeout(()=>location.reload(),1000);
    } catch {
      toast("Invalid backup file");
    }
  };
  reader.readAsText(file);
}

function downloadFile(name,data,type) {
  const blob = new Blob([data],{type});
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

function exportCSV() {
  const data = rows(DB.clinics);
  if (!data.length) return toast("No clinic data to export");
  const keys = Object.keys(data[0]);
  const csv = [keys.join(","),...data.map(row=>keys.map(k=>`"${String(row[k]??"").replace(/"/g,'""')}"`).join(","))].join("\n");
  downloadFile("ghd-clinics.csv",csv,"text/csv;charset=utf-8");
}

function renderReports() {
  const clinicCount = rows(DB.clinics).length;
  const apptCount = rows(DB.appointments).length;
  const staffCount = rows(DB.staff).length;
  document.getElementById("content").innerHTML = `
    <div class="welcome"><div><h1>Reports & Analytics</h1><p>Your CRM summary</p></div></div>
    <div class="stats-grid">
      ${stat("Clinics",clinicCount,"hospital")}
      ${stat("Appointments",apptCount,"calendar-check")}
      ${stat("Staff",staffCount,"users")}
      ${stat("Tasks",rows(DB.tasks).length,"list-check")}
    </div>
    <div class="panel">
      <h3>Export Reports</h3>
      <button class="primary-btn" onclick="exportCSV()">Export Clinic CSV</button>
      <button class="secondary-btn" onclick="exportBackup()">Full JSON Backup</button>
    </div>`;
}

function renderActivity() {
  document.getElementById("content").innerHTML = `
    <div class="panel"><h3>Activity History</h3>
    ${renderTable(rows(DB.activity),["action","date"])}
    </div>`;
}

function renderNotifications() {
  document.getElementById("content").innerHTML = `
    <div class="panel"><h3>Notifications</h3>
    <p>${settings.notifications ? "Notifications preference is ON." : "Notifications preference is OFF."}</p>
    <p>Appointment and follow-up reminders can be added in the next connected version.</p>
    <button class="secondary-btn" onclick="navigate('settings')">Notification Settings</button>
    </div>`;
}

function resetApp() {
  if (!confirm("This will permanently remove this browser's GHD CRM data. Continue?")) return;
  Object.values(DB).forEach(key=>localStorage.removeItem(key));
  localStorage.removeItem("ghd_logged_in");
  toast("Local data cleared");
  setTimeout(()=>location.reload(),700);
}

applySettings();
document.getElementById("loginScreen").classList.remove("hidden");
document.getElementById("app").classList.add("hidden");
