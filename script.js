
"use strict";

// ======================================
// GHD HEALTHCARE MANAGEMENT SYSTEM
// ======================================

const $ = (selector, root = document) =>
  root.querySelector(selector);

const $$ = (selector, root = document) =>
  [...root.querySelectorAll(selector)];


// ======================================
// SAMPLE CLINIC DATA
// ======================================

const clinics = [
  {
    id: 1,
    name: "AV's Happydent Dental & Orthodontic Care",
    area: "Balkampet",
    address: "7-1-216/5, 1st Floor, Yellamma Temple Road, Balkampet, Hyderabad - 500016",
    phone: "",
    status: "hot",
    lat: 17.4437,
    lng: 78.4502
  },
  {
    id: 2,
    name: "Dr. Kavitha's Dental Clinic",
    area: "Banjara Hills",
    address: "Road No. 12, Banjara Hills, Hyderabad, Telangana",
    phone: "",
    status: "cold",
    lat: 17.4156,
    lng: 78.4347
  },
  {
    id: 3,
    name: "Cognident Psychiatry and Dental Clinic",
    area: "Madhapur",
    address: "5th Floor, Krishna Towers, 100 Feet Road, Madhapur, Hyderabad - 500081",
    phone: "9014576023",
    email: "info.cognident@gmail.com",
    status: "hot",
    lat: 17.4485,
    lng: 78.3915
  },
  {
    id: 4,
    name: "Apex Dental Clinic",
    area: "Kondapur",
    address: "SMR Vinay Iconia, Kondapur, Hyderabad, Telangana",
    phone: "",
    status: "cold",
    lat: 17.4612,
    lng: 78.3657
  },
  {
    id: 5,
    name: "Smile Care Dental Studio",
    area: "Secunderabad",
    address: "Clock Tower Road, Secunderabad, Hyderabad",
    phone: "",
    status: "warm",
    lat: 17.4399,
    lng: 78.4983
  },
  {
    id: 6,
    name: "Pearl Dental Implant Centre",
    area: "Banjara Hills",
    address: "Road No. 3, Banjara Hills, Hyderabad",
    phone: "",
    status: "warm",
    lat: 17.4210,
    lng: 78.4480
  },
  {
    id: 7,
    name: "City Dental Care",
    area: "Abids",
    address: "Abids, Hyderabad, Telangana",
    phone: "",
    status: "not-interested",
    lat: 17.3895,
    lng: 78.4760
  },
  {
    id: 8,
    name: "Bright Smile Multispeciality Clinic",
    area: "Madhapur",
    address: "Hitech City Road, Madhapur, Hyderabad",
    phone: "",
    status: "cold",
    lat: 17.4440,
    lng: 78.3820
  }
];


// ======================================
// APPLICATION STATE
// ======================================

let planned = new Set(
  JSON.parse(localStorage.getItem("ghdPlan") || "[]")
);

let reviews = JSON.parse(
  localStorage.getItem("ghdReviews") || "[]"
);

let selectedDate = new Date();

let calendarMonth = new Date(
  selectedDate.getFullYear(),
  selectedDate.getMonth(),
  1
);

let activePage = "dashboard";

let maps = {};

let toastTimer;


// ======================================
// SAVE LOCAL DATA
// ======================================

function saveData() {

  localStorage.setItem(
    "ghdPlan",
    JSON.stringify([...planned])
  );

  localStorage.setItem(
    "ghdReviews",
    JSON.stringify(reviews)
  );

}


// ======================================
// NOTIFICATION
// ======================================

function showToast(message) {

  const toast = $("#toast");

  toast.textContent = message;

  toast.classList.add("show");

  clearTimeout(toastTimer);

  toastTimer = setTimeout(() => {

    toast.classList.remove("show");

  }, 2500);

}


// ======================================
// STATUS LABEL
// ======================================

function statusName(status) {

  const labels = {
    hot: "Hot",
    warm: "Warm",
    cold: "Cold",
    "not-interested": "Not Interested"
  };

  return labels[status] || status;

}


// ======================================
// DASHBOARD STATISTICS
// ======================================

function renderStats() {

  $("#statClinics").textContent = clinics.length;

  $("#statPlanned").textContent = planned.size;

  $("#statHot").textContent =
    clinics.filter(c => c.status === "hot").length;

  $("#statReviews").textContent = reviews.length;

  $("#planTotal").textContent = planned.size;

}


// ======================================
// CLINIC CARD
// ======================================

function clinicCard(c) {

  const isPlanned = planned.has(c.id);

  return `
    <article class="clinic-card status-${c.status}">

      <div class="clinic-top">

        <div>

          <h3>${c.name}</h3>

          <div class="clinic-area">
            📍 ${c.area}, Hyderabad
          </div>

        </div>

        <span class="status-pill ${c.status}">
          ${statusName(c.status)}
        </span>

      </div>

      <p class="clinic-address">
        ${c.address}
      </p>

      <div class="clinic-meta">

        ${c.phone
          ? `<span>☎ ${c.phone}</span>`
          : ""
        }

        ${c.email
          ? `<span>✉ ${c.email}</span>`
          : ""
        }

      </div>

      <div class="clinic-actions">

        <button class="small-btn primary"
          data-add="${c.id}">

          ${isPlanned
            ? "✓ Added to Plan"
            : "+ Add to Daily Plan"
          }

        </button>

        <button class="small-btn"
          data-map="${c.id}">
          View Map
        </button>

        <button class="small-btn"
          data-directions="${c.id}">
          Directions ↗
        </button>

      </div>

    </article>
  `;

}


// ======================================
// CLINIC ACTIONS
// ======================================

function bindClinicActions(root = document) {

  $$("[data-add]", root).forEach(button => {

    button.onclick = () => {

      const id = Number(button.dataset.add);

      if (planned.has(id)) {

        planned.delete(id);

        showToast("Clinic removed from daily plan");

      } else {

        planned.add(id);

        showToast("Clinic added to daily plan");

      }

      saveData();

      renderAll();

    };

  });


  $$("[data-map]", root).forEach(button => {

    button.onclick = () => {

      const clinic = clinics.find(
        c => c.id === Number(button.dataset.map)
      );

      navigate("find");

      setTimeout(() => {

        maps.clinicMap?.setView(
          [clinic.lat, clinic.lng],
          16
        );

      }, 350);

    };

  });


  $$("[data-directions]", root).forEach(button => {

    button.onclick = () => {

      const clinic = clinics.find(
        c => c.id === Number(button.dataset.directions)
      );

      const url =
        "https://www.google.com/maps/dir/?api=1" +
        `&destination=${clinic.lat},${clinic.lng}`;

      window.open(url, "_blank", "noopener");

    };

  });

}


// ======================================
// CLINIC SEARCH AND FILTER
// ======================================

function renderClinics() {

  const q = ($("#clinicSearch").value || "")
    .trim()
    .toLowerCase();

  const status = $("#statusFilter").value;

  const area = $("#areaFilter").value;

  const found = clinics.filter(c => {

    const searchText = [
      c.name,
      c.area,
      c.address,
      c.phone
    ].join(" ").toLowerCase();

    const searchMatch = searchText.includes(q);

    const statusMatch =
      status === "all" || c.status === status;

    const areaMatch =
      area === "all" || c.area === area;

    return searchMatch && statusMatch && areaMatch;

  });

  $("#clinicList").innerHTML = found.length

    ? found.map(clinicCard).join("")

    : `<div class="empty-state">
        No clinics found.
       </div>`;

  $("#resultCount").textContent =
    `${found.length} Clinics`;

  $("#resultsSub").textContent =
    `Showing ${found.length} matching clinics`;

  bindClinicActions($("#clinicList"));

}


// ======================================
// AREA FILTER OPTIONS
// ======================================

function setupAreaFilter() {

  const select = $("#areaFilter");

  const areas = [
    ...new Set(clinics.map(c => c.area))
  ].sort();

  select.innerHTML = `
    <option value="all">All Areas</option>

    ${areas.map(area => `
      <option value="${area}">${area}</option>
    `).join("")}
  `;

}


// ======================================
// DAILY PLAN
// ======================================

function renderDaily() {

  const list = clinics.filter(
    c => planned.has(c.id)
  );

  $("#dailyList").innerHTML = list.length

    ? list.map(clinicCard).join("")

    : `
      <div class="empty-state">
        Your daily plan is empty.
        Add clinics from Find Clinics.
      </div>
    `;

  bindClinicActions($("#dailyList"));

  renderStats();

}


// ======================================
// REVIEW SYSTEM
// ======================================

function renderReviews() {

  $("#reviewClinic").innerHTML = clinics.map(c => `
    <option value="${c.id}">
      ${c.name}
    </option>
  `).join("");

  $("#reviewList").innerHTML = reviews.length

    ? reviews.slice().reverse().map(r => `

      <article class="review-item">

        <b>${r.name}</b>

        <span class="status-pill ${r.status}">
          ${statusName(r.status)}
        </span>

        <p>${r.text}</p>

        <small>${r.date}</small>

      </article>

    `).join("")

    : `
      <div class="empty-state">
        No reviews saved yet.
      </div>
    `;

}


// ======================================
// HOT CLINICS
// ======================================

function renderHot() {

  const list = clinics.filter(
    c => c.status === "hot"
  );

  $("#hotList").innerHTML = list.length

    ? list.map(clinicCard).join("")

    : `<div class="empty-state">
        No hot clinics available.
       </div>`;

  bindClinicActions($("#hotList"));

}


// ======================================
// NEARBY CLINICS
// ======================================

function renderNearby() {

  $("#nearbyList").innerHTML =
    clinics.map(clinicCard).join("");

  bindClinicActions($("#nearbyList"));

}


// ======================================
// COVERED AREAS
// ======================================

function renderAreas() {

  const areas = [
    ...new Set(clinics.map(c => c.area))
  ];

  $("#areaGrid").innerHTML = areas.map(area => `

    <button class="area-card" data-area="${area}">

      <b>${area}</b>

      <small>
        ${
          clinics.filter(c => c.area === area).length
        } clinics · View clinics →
      </small>

    </button>

  `).join("");


  $$("[data-area]", $("#areaGrid")).forEach(button => {

    button.onclick = () => {

      navigate("find");

      $("#areaFilter").value = button.dataset.area;

      renderClinics();

    };

  });

}


// ======================================
// CALENDAR
// ======================================

function renderCalendar() {

  const year = calendarMonth.getFullYear();

  const month = calendarMonth.getMonth();

  $("#calendarTitle").textContent =
    calendarMonth.toLocaleDateString("en-US", {
      month: "long",
      year: "numeric"
    });

  const firstDay = new Date(
    year,
    month,
    1
  ).getDay();

  const totalDays = new Date(
    year,
    month + 1,
    0
  ).getDate();

  let html = "";

  for (let i = 0; i < firstDay; i++) {

    html += `
      <div class="calendar-day empty"></div>
    `;

  }

  for (let day = 1; day <= totalDays; day++) {

    const date = new Date(year, month, day);

    const selected =
      date.toDateString() ===
      selectedDate.toDateString();

    const today =
      date.toDateString() ===
      new Date().toDateString();

    const count = (day * 7 + year) % 13;

    const color =
      count % 4 === 0
        ? "hot"
        : count % 3 === 0
          ? "warm"
          : "cold";

    html += `

      <button
        class="calendar-day
          ${selected ? "selected" : ""}
          ${today ? "today" : ""}"
        data-day="${day}">

        <strong>${day}</strong>

        <div class="day-dots">

          <i class="${color}-dot"></i>

          <i class="cold-dot"></i>

        </div>

        <small>${count ? "+" + count : ""}</small>

      </button>

    `;

  }

  $("#calendarGrid").innerHTML = html;


  $$("[data-day]", $("#calendarGrid"))
    .forEach(button => {

      button.onclick = () => {

        selectedDate = new Date(
          year,
          month,
          Number(button.dataset.day)
        );

        renderCalendar();

      };

    });


  $("#selectedDateText").textContent =
    "Selected: " +
    selectedDate.toLocaleDateString("en-IN", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric"
    });

  $("#planDate").textContent =
    selectedDate.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short"
    });

}


// ======================================
// MAP SYSTEM
// ======================================

function initMap(id, center, zoom) {

  if (!window.L || maps[id]) return;

  const element = document.getElementById(id);

  if (!element) return;

  const map = L.map(id).setView(
    center,
    zoom
  );

  L.tileLayer(
    "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
    {
      maxZoom: 19,

      attribution:
        '&copy; OpenStreetMap contributors'
    }
  ).addTo(map);


  clinics.forEach(c => {

    const marker = L.marker([
      c.lat,
      c.lng
    ]).addTo(map);

    marker.bindPopup(`

      <strong>${c.name}</strong>

      <p>${c.area}</p>

      <button onclick="window.addClinicFromMap(${c.id})">
        Add to Daily Plan
      </button>

    `);

  });

  maps[id] = map;

}


// ======================================
// INITIALIZE ALL MAPS
// ======================================

function initMaps() {

  initMap(
    "clinicMap",
    [17.435, 78.43],
    11
  );

  initMap(
    "nearbyMap",
    [17.435, 78.43],
    11
  );

  initMap(
    "areasMap",
    [20, 0],
    2
  );

}


// ======================================
// ADD CLINIC FROM MAP
// ======================================

window.addClinicFromMap = function(id) {

  planned.add(Number(id));

  saveData();

  renderAll();

  showToast("Clinic added to daily plan");

};


// ======================================
// WORLD MAP
// ======================================

function worldMap() {

  window.open(
    "https://www.openstreetmap.org/#map=2/20/0",
    "_blank",
    "noopener"
  );

}


// ======================================
// PAGE NAVIGATION
// ======================================

function navigate(page) {

  if (!document.getElementById("page-" + page)) {
    return;
  }

  activePage = page;

  $$(".page").forEach(section => {

    section.classList.remove("active-page");

  });

  $("#page-" + page).classList.add("active-page");


  $$("[data-page]").forEach(button => {

    button.classList.toggle(
      "active",
      button.dataset.page === page
    );

  });


  $$(".drawer-link").forEach(button => {

    button.classList.toggle(
      "active",
      button.dataset.page === page
    );

  });


  closeDrawer();


  if (page === "find") renderClinics();

  if (page === "daily") renderDaily();

  if (page === "reviews") renderReviews();

  if (page === "hot") renderHot();

  if (page === "nearby") renderNearby();

  if (page === "areas") renderAreas();


  setTimeout(() => {

    Object.values(maps).forEach(map => {

      map.invalidateSize();

    });

  }, 250);


  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });

}


// ======================================
// SIDE MENU
// ======================================

function openDrawer() {

  $("#drawer").classList.add("open");

  $("#drawerShade").classList.add("show");

}


function closeDrawer() {

  $("#drawer").classList.remove("open");

  $("#drawerShade").classList.remove("show");

}


// ======================================
// RENDER ALL
// ======================================

function renderAll() {

  renderStats();

  renderCalendar();

  if (activePage === "find") renderClinics();

  if (activePage === "daily") renderDaily();

  if (activePage === "reviews") renderReviews();

  if (activePage === "hot") renderHot();

  if (activePage === "nearby") renderNearby();

  if (activePage === "areas") renderAreas();

}


// ======================================
// LOGIN DEMO
// ======================================

$("#loginForm").addEventListener("submit", event => {

  event.preventDefault();

  const mobile = $("#mobile").value.trim();

  const password = $("#password").value;


  $("#mobileError").textContent = "";

  $("#passwordError").textContent = "";


  if (!/^[6-9]\d{9}$/.test(mobile)) {

    $("#mobileError").textContent =
      "Enter a valid 10-digit Indian mobile number.";

    return;

  }


  if (password.length < 6) {

    $("#passwordError").textContent =
      "Password must contain at least 6 characters.";

    return;

  }


  $("#loginView").classList.add("hidden");

  $("#appView").classList.remove("hidden");


  $("#userLabel").textContent =
    "Staff · " + mobile.slice(-4);

  $("#drawerUser").textContent =
    "GHD Staff · " + mobile.slice(-4);


  $("#todayBadge").textContent =
    new Date().toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });


  setupAreaFilter();

  renderAll();

  renderReviews();

  initMaps();


  setTimeout(() => {

    Object.values(maps).forEach(map => {

      map.invalidateSize();

    });

  }, 300);


  showToast("Welcome to GHD Healthcare");

});


// ======================================
// SHOW / HIDE PASSWORD
// ======================================

$("#togglePassword").onclick = () => {

  const password = $("#password");

  password.type =
    password.type === "password"
      ? "text"
      : "password";

  $("#togglePassword").textContent =
    password.type === "password"
      ? "Show"
      : "Hide";

};


// ======================================
// MOBILE NUMBER INPUT
// ======================================

$("#mobile").addEventListener("input", event => {

  event.target.value =
    event.target.value.replace(/\D/g, "").slice(0, 10);

});


// ======================================
// FORGOT PASSWORD
// ======================================

$("#forgotPassword").onclick = () => {

  $("#authMessage").textContent =
    "Password recovery requires a secure OTP and backend service. Contact your administrator.";

};


// ======================================
// LOGOUT
// ======================================

$("#logoutBtn").onclick = () => {

  $("#appView").classList.add("hidden");

  $("#loginView").classList.remove("hidden");

  $("#password").value = "";

  closeDrawer();

  showToast("Logged out successfully");

};


// ======================================
// MENU CONTROLS
// ======================================

$("#menuToggle").onclick = openDrawer;

$("#closeDrawer").onclick = closeDrawer;

$("#drawerShade").onclick = closeDrawer;


// ======================================
// ALL NAVIGATION BUTTONS
// ======================================

$$("[data-page]").forEach(button => {

  button.addEventListener("click", () => {

    navigate(button.dataset.page);

  });

});


$("#brandHome").onclick = event => {

  event.preventDefault();

  navigate("dashboard");

};


// ======================================
// DASHBOARD SEARCH
// ======================================

$("#dashboardSearch").addEventListener("input", event => {

  navigate("find");

  $("#clinicSearch").value = event.target.value;

  renderClinics();

});


// ======================================
// CLINIC SEARCH
// ======================================

$("#clinicSearch").addEventListener(
  "input",
  renderClinics
);

$("#statusFilter").addEventListener(
  "change",
  renderClinics
);

$("#areaFilter").addEventListener(
  "change",
  renderClinics
);


// ======================================
// CALENDAR CONTROLS
// ======================================

$("#prevMonth").onclick = () => {

  calendarMonth.setMonth(
    calendarMonth.getMonth() - 1
  );

  renderCalendar();

};


$("#nextMonth").onclick = () => {

  calendarMonth.setMonth(
    calendarMonth.getMonth() + 1
  );

  renderCalendar();

};


// ======================================
// CLEAR DAILY PLAN
// ======================================

$("#clearPlan").onclick = () => {

  if (!confirm("Are you sure you want to clear your daily plan?")) {
    return;
  }

  planned.clear();

  saveData();

  renderAll();

  showToast("Daily plan cleared");

};


// ======================================
// SAVE REVIEW
// ======================================

$("#reviewForm").onsubmit = event => {

  event.preventDefault();

  const clinic = clinics.find(
    c => c.id === Number($("#reviewClinic").value)
  );

  if (!clinic) return;


  const status = $("#reviewStatus").value;

  const feedback = $("#reviewText").value.trim();

  if (!feedback) return;


  clinic.status = status;


  reviews.push({

    id: Date.now(),

    name: clinic.name,

    status: status,

    text: feedback,

    date: new Date().toLocaleString("en-IN")

  });


  saveData();

  $("#reviewText").value = "";

  renderReviews();

  renderAll();

  showToast("Review saved successfully");

};


// ======================================
// WORLD MAP BUTTONS
// ======================================

$("#worldMapBtn").onclick = worldMap;

$("#nearbyWorldMap").onclick = worldMap;

$("#areasWorldMap").onclick = worldMap;


// ======================================
// SHOW ALL CLINICS
// ======================================

$("#showAllAreas").onclick = () => {

  navigate("find");

  $("#areaFilter").value = "all";

  renderClinics();

};


// ======================================
// CURRENT LOCATION
// ======================================

$("#locateMe").onclick = () => {

  if (!navigator.geolocation) {

    showToast("Location not supported");

    return;

  }


  navigator.geolocation.getCurrentPosition(

    position => {

      const point = [
        position.coords.latitude,
        position.coords.longitude
      ];


      const map = maps.nearbyMap;

      if (!map) return;


      map.setView(point, 14);


      L.marker(point)
        .addTo(map)
        .bindPopup("Your Current Location")
        .openPopup();


      showToast("Current location found");

    },


    () => {

      showToast(
        "Please allow location access in browser settings."
      );

    },

    {
      enableHighAccuracy: true,
      timeout: 10000
    }

  );

};


// ======================================
// INITIALIZE
// ======================================

setupAreaFilter();

renderCalendar();

renderStats();




function navigate(page) {

  const target = document.getElementById("page-" + page);

  if (!target) {
    console.error("Page not found:", page);
    return;
  }

  activePage = page;

  document.querySelectorAll(".page").forEach(section => {
    section.classList.remove("active-page");
  });

  target.classList.add("active-page");

  document.querySelectorAll("[data-page]").forEach(button => {
    button.classList.toggle(
      "active",
      button.dataset.page === page
    );
  });

  closeDrawer();

  if (page === "records") renderClinics();

  if (page === "appointments") {
    renderAppointments();
  }

  if (page === "dashboard") renderAll();

  if (page === "world") {
    initWorldMap();
  }

  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });

}

function initWorldMap() {

  if (!window.L) return;

  const container = document.getElementById("worldMapContainer");

  if (!container || container.dataset.loaded) return;

  container.dataset.loaded = "true";

  const map = L.map("worldMapContainer")
    .setView([20, 0], 2);

  L.tileLayer(
    "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
    {
      maxZoom: 19,
      attribution: "&copy; OpenStreetMap"
    }
  ).addTo(map);

  window.ghdWorldMap = map;

  setTimeout(() => map.invalidateSize(), 200);

}
