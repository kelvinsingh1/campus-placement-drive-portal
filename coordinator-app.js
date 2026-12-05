/**
 * Campus Placement Management Portal - Placement Coordinator Controller
 * Manages Placement Analytics, Drive Authoring/Publishing, Candidate Review, Student Directory, and Master Calendar.
 */

window.CoordinatorApp = {
  currentCoordinator: null,
  activeView: 'dashboard',
  calendarDate: new Date(2026, 11, 1),

  init() {
    // 1. Authenticate user as Coordinator
    if (!window.AuthManager.requireAuth('coordinator', '../')) {
      return;
    }

    const sessionUser = window.AuthManager.getCurrentUser();
    this.currentCoordinator = window.StorageEngine.getCoordinatorById(sessionUser.id) || {
      id: sessionUser.id,
      name: sessionUser.name,
      designation: sessionUser.designation || "Placement Officer",
      department: "Career Services"
    };

    // 2. Setup user info in sidebar & topbar
    this.renderUserInfo();

    // 3. Setup tab event listeners
    this.bindTabEvents();

    // 4. Initial view render
    const initialView = window.location.hash.replace('#view-coord-', '').replace('#', '') || 'dashboard';
    this.switchView(initialView);
  },

  renderUserInfo() {
    const nameEl = document.getElementById("coordSidebarName");
    const roleEl = document.getElementById("coordSidebarRole");
    const avatarEl = document.getElementById("coordSidebarAvatar");
    const topNameEl = document.getElementById("coordTopbarName");

    if (nameEl) nameEl.textContent = this.currentCoordinator.name;
    if (roleEl) roleEl.textContent = this.currentCoordinator.designation;
    if (topNameEl) topNameEl.textContent = this.currentCoordinator.name.split(" ")[0] || "Officer";
    if (avatarEl) {
      const initials = this.currentCoordinator.name.split(" ").map(n => n[0]).join("").toUpperCase();
      avatarEl.textContent = initials.substring(0, 2);
    }
  },

  bindTabEvents() {
    document.querySelectorAll('#coordNavTab a[data-bs-toggle="tab"]').forEach(tabLink => {
      tabLink.addEventListener('shown.bs.tab', (e) => {
        const view = e.target.getAttribute('href').replace('#view-coord-', '');
        this.switchView(view);
      });
    });
  },

  switchView(view) {
    this.activeView = view;
    this.updateCounters();

    switch (view) {
      case 'dashboard':
        this.renderDashboard();
        break;
      case 'drives':
        this.renderDrives();
        break;
      case 'create':
        this.renderCreateDriveForm();
        break;
      case 'applications':
        this.renderApplications();
        break;
      case 'students':
        this.renderStudentDirectory();
        break;
      case 'calendar':
        this.renderCalendar();
        break;
      default:
        this.renderDashboard();
    }
  },

  updateCounters() {
    const drives = window.StorageEngine.getDrives();
    const apps = window.StorageEngine.getApplications();
    const students = window.StorageEngine.getStudents();

    const drivesBadge = document.getElementById("coordNavBadgeDrives");
    if (drivesBadge) drivesBadge.textContent = drives.length;

    const appsBadge = document.getElementById("coordNavBadgeApps");
    if (appsBadge) {
      const newAppsCount = apps.filter(a => a.currentStatus === 'Applied' || a.currentStatus === 'Under Review').length;
      appsBadge.textContent = `${newAppsCount} Pending`;
    }

    const studentsBadge = document.getElementById("coordNavBadgeStudents");
    if (studentsBadge) studentsBadge.textContent = students.length;
  },

  /* ==========================================================================
     1. COORDINATOR DASHBOARD
     ========================================================================== */
  renderDashboard() {
    const students = window.StorageEngine.getStudents();
    const drives = window.StorageEngine.getDrives();
    const apps = window.StorageEngine.getApplications();

    // 4 Key Metrics
    const totalStudentsEl = document.getElementById("coordMetricTotalStudents");
    if (totalStudentsEl) totalStudentsEl.textContent = students.length;

    const activeDrivesEl = document.getElementById("coordMetricActiveDrives");
    if (activeDrivesEl) {
      const activeCount = drives.filter(d => d.status === 'Published').length;
      activeDrivesEl.textContent = activeCount;
    }

    const totalAppsEl = document.getElementById("coordMetricTotalApps");
    if (totalAppsEl) totalAppsEl.textContent = apps.length;

    const shortlistedEl = document.getElementById("coordMetricShortlisted");
    if (shortlistedEl) {
      const count = apps.filter(a => ["Shortlisted", "Assessment", "Interviewing", "Selected"].includes(a.currentStatus)).length;
      shortlistedEl.textContent = count;
    }

    // Funnel Stage Counts
    const funnelStages = {
      applied: apps.filter(a => a.currentStatus === "Applied").length,
      underReview: apps.filter(a => a.currentStatus === "Under Review").length,
      shortlisted: apps.filter(a => a.currentStatus === "Shortlisted").length,
      assessment: apps.filter(a => a.currentStatus === "Assessment").length,
      interviewing: apps.filter(a => a.currentStatus === "Interviewing").length,
      selected: apps.filter(a => a.currentStatus === "Selected").length
    };

    const fApplied = document.getElementById("funnelApplied");
    if (fApplied) fApplied.textContent = funnelStages.applied;
    const fReview = document.getElementById("funnelUnderReview");
    if (fReview) fReview.textContent = funnelStages.underReview;
    const fShortlisted = document.getElementById("funnelShortlisted");
    if (fShortlisted) fShortlisted.textContent = funnelStages.shortlisted;
    const fAssess = document.getElementById("funnelAssessment");
    if (fAssess) fAssess.textContent = funnelStages.assessment;
    const fInterview = document.getElementById("funnelInterviewing");
    if (fInterview) fInterview.textContent = funnelStages.interviewing;
    const fSelected = document.getElementById("funnelSelected");
    if (fSelected) fSelected.textContent = funnelStages.selected;

    // Recent Candidate Submissions Awaiting Status Updates
    const queueTbody = document.getElementById("coordDashboardReviewQueue");
    if (queueTbody) {
      if (apps.length === 0) {
        queueTbody.innerHTML = `<tr><td colspan="5" class="text-center py-4 text-secondary small">No submitted applications yet.</td></tr>`;
      } else {
        queueTbody.innerHTML = apps.slice(0, 5).map(app => {
          const student = window.StorageEngine.getStudentById(app.studentId);
          const drive = window.StorageEngine.getDriveById(app.driveId);
          return `
            <tr>
              <td>
                <div class="fw-bold text-main">${student ? student.name : 'Unknown Student'}</div>
                <div class="text-secondary small">${student ? student.studentId : ''}</div>
              </td>
              <td>
                <div class="fw-medium text-main">${drive ? drive.companyName : 'Unknown'}</div>
                <div class="text-secondary small">${drive ? drive.ctc : ''}</div>
              </td>
              <td>
                <span class="badge bg-success-subtle text-success">${student ? student.cgpa : 'N/A'} CGPA</span>
                <span class="text-secondary small">&bull; ${student ? student.branch : ''}</span>
              </td>
              <td>${window.AppUtils.getStatusBadgeHTML(app.currentStatus)}</td>
              <td>
                <button class="btn btn-saas-secondary btn-sm" onclick="CoordinatorApp.openReviewModal('${app.id}')">
                  <i class="bi bi-pencil-square"></i> Update Status
                </button>
              </td>
            </tr>
          `;
        }).join("");
      }
    }

    // Deadlines Widget
    const deadlinesList = document.getElementById("coordDashboardDeadlines");
    if (deadlinesList) {
      const openDrives = drives.filter(d => d.status === 'Published').slice(0, 3);
      if (openDrives.length === 0) {
        deadlinesList.innerHTML = `<div class="text-secondary small p-3 text-center">No active deadlines.</div>`;
      } else {
        deadlinesList.innerHTML = openDrives.map(d => {
          const driveApps = apps.filter(a => a.driveId === d.id);
          return `
            <div class="p-3 rounded bg-white border mb-2 shadow-xs">
              <div class="d-flex justify-content-between align-items-center mb-1">
                <span class="fw-bold text-main small">${d.companyName}</span>
                <span class="badge bg-danger">Closes ${window.AppUtils.formatDate(d.deadline)}</span>
              </div>
              <div class="text-secondary small">${driveApps.length} applicants registered &bull; ${d.jobTitle}</div>
            </div>
          `;
        }).join("");
      }
    }
  },

  /* ==========================================================================
     2. MANAGE DRIVES
     ========================================================================== */
  renderDrives() {
    const tbody = document.getElementById("coordDrivesTableBody");
    if (!tbody) return;

    const drives = window.StorageEngine.getDrives();
    const searchVal = (document.getElementById("coordDriveSearch")?.value || "").toLowerCase().trim();
    const statusVal = document.getElementById("coordDriveStatusFilter")?.value || "ALL";

    let filtered = drives.filter(d => {
      const matchesSearch = !searchVal || 
        d.companyName.toLowerCase().includes(searchVal) || 
        d.jobTitle.toLowerCase().includes(searchVal);
      const matchesStatus = statusVal === "ALL" || d.status === statusVal;
      return matchesSearch && matchesStatus;
    });

    if (filtered.length === 0) {
      tbody.innerHTML = `<tr><td colspan="6" class="text-center py-5 text-secondary small">No recruitment drives found.</td></tr>`;
      return;
    }

    tbody.innerHTML = filtered.map(d => `
      <tr>
        <td>
          <div class="fw-bold text-main">${d.companyName}</div>
          <div class="text-secondary small"><a href="${d.website}" target="_blank" class="text-accent">${d.website}</a></div>
        </td>
        <td>
          <div class="fw-semibold text-main">${d.jobTitle}</div>
          <span class="badge bg-success-subtle text-success">${d.ctc}</span>
        </td>
        <td>
          <div>Min CGPA: <strong>${d.minCgpa}</strong></div>
          <div class="text-secondary small">${(d.allowedBranches || []).join(", ")} (${d.graduationYear})</div>
        </td>
        <td>${window.AppUtils.formatDate(d.deadline)}</td>
        <td>
          <span class="badge ${d.status === 'Published' ? 'bg-success-subtle text-success border border-success-subtle' : d.status === 'Draft' ? 'bg-secondary-subtle text-secondary border' : 'bg-danger-subtle text-danger border'}">
            ${d.status}
          </span>
        </td>
        <td>
          <div class="btn-group">
            ${d.status === 'Draft' ? `
              <button class="btn btn-saas-primary btn-sm" onclick="CoordinatorApp.publishDrive('${d.id}')" title="Publish Drive">
                Publish
              </button>
            ` : d.status === 'Published' ? `
              <button class="btn btn-saas-secondary btn-sm text-danger" onclick="CoordinatorApp.closeDrive('${d.id}')" title="Close Drive">
                <i class="bi bi-lock"></i> Close
              </button>
            ` : `
              <button class="btn btn-saas-secondary btn-sm" onclick="CoordinatorApp.archiveDrive('${d.id}')" title="Archive">
                <i class="bi bi-archive"></i> Archive
              </button>
            `}
            <button class="btn btn-saas-secondary btn-sm" onclick="CoordinatorApp.loadDriveToEdit('${d.id}')" title="Edit">
              <i class="bi bi-pencil"></i>
            </button>
          </div>
        </td>
      </tr>
    `).join("");
  },

  publishDrive(driveId) {
    if (confirm("Publish this drive? All eligible students will immediately see it in their portal.")) {
      window.StorageEngine.updateDriveStatus(driveId, "Published");
      window.AppUtils.showToast("Drive Published", "The recruitment drive is now live and accepting applications.", "success");
      this.renderDrives();
      this.updateCounters();
    }
  },

  closeDrive(driveId) {
    if (confirm("Close applications for this drive? No further student submissions will be allowed.")) {
      window.StorageEngine.updateDriveStatus(driveId, "Closed");
      window.AppUtils.showToast("Drive Closed", "Application registrations have been closed.", "warning");
      this.renderDrives();
      this.updateCounters();
    }
  },

  archiveDrive(driveId) {
    window.StorageEngine.updateDriveStatus(driveId, "Archived");
    window.AppUtils.showToast("Drive Archived", "Drive moved to historical archives.", "info");
    this.renderDrives();
  },

  /* ==========================================================================
     3. CREATE / EDIT PLACEMENT DRIVE
     ========================================================================== */
  renderCreateDriveForm() {
    // Reset form inputs for new drive creation
    document.getElementById("createDriveId").value = "";
    document.getElementById("createCompanyName").value = "";
    document.getElementById("createCompanyLogo").value = "";
    document.getElementById("createWebsite").value = "";
    document.getElementById("createJobTitle").value = "";
    document.getElementById("createCtc").value = "";
    document.getElementById("createLocation").value = "";
    document.getElementById("createDeadline").value = "";
    document.getElementById("createDescription").value = "";
    document.getElementById("createMinCgpa").value = "7.00";
    document.getElementById("createGradYear").value = "2026";
    document.getElementById("createSelectionProcess").value = "Online Aptitude & Coding Test\nTechnical Interview\nHR Discussion";
    document.getElementById("createTestDate").value = "";
    document.getElementById("createInterviewDate").value = "";

    // Checkboxes
    document.getElementById("branchCSE").checked = true;
    document.getElementById("branchIT").checked = true;
    document.getElementById("branchECE").checked = false;
    document.getElementById("branchME").checked = false;
  },

  loadDriveToEdit(driveId) {
    const drive = window.StorageEngine.getDriveById(driveId);
    if (!drive) return;

    // Switch to create/edit tab
    const createTabLink = document.getElementById("tab-coord-create");
    if (createTabLink) {
      const tab = new bootstrap.Tab(createTabLink);
      tab.show();
    }

    // Populate inputs
    document.getElementById("createDriveId").value = drive.id;
    document.getElementById("createCompanyName").value = drive.companyName || "";
    document.getElementById("createCompanyLogo").value = drive.companyLogo || "";
    document.getElementById("createWebsite").value = drive.website || "";
    document.getElementById("createJobTitle").value = drive.jobTitle || "";
    document.getElementById("createCtc").value = drive.ctc || "";
    document.getElementById("createLocation").value = drive.location || "";
    document.getElementById("createDeadline").value = drive.deadline ? drive.deadline.substring(0, 16) : "";
    document.getElementById("createDescription").value = drive.description || "";
    document.getElementById("createMinCgpa").value = drive.minCgpa || "7.00";
    document.getElementById("createGradYear").value = drive.graduationYear || "2026";
    document.getElementById("createSelectionProcess").value = (drive.selectionProcess || []).join("\n");
    document.getElementById("createTestDate").value = drive.importantDates?.assessmentDate || "";
    document.getElementById("createInterviewDate").value = drive.importantDates?.interviewDate || "";

    const branches = drive.allowedBranches || [];
    document.getElementById("branchCSE").checked = branches.includes("Computer Science & Engineering");
    document.getElementById("branchIT").checked = branches.includes("Information Technology");
    document.getElementById("branchECE").checked = branches.includes("Electronics & Communication");
    document.getElementById("branchME").checked = branches.includes("Mechanical Engineering");

    window.AppUtils.showToast("Drive Loaded", `Editing: ${drive.companyName}`, "info");
  },

  submitDriveForm(status = "Published") {
    const id = document.getElementById("createDriveId").value.trim();
    const companyName = document.getElementById("createCompanyName").value.trim();
    const companyLogo = document.getElementById("createCompanyLogo").value.trim();
    const website = document.getElementById("createWebsite").value.trim();
    const jobTitle = document.getElementById("createJobTitle").value.trim();
    const ctc = document.getElementById("createCtc").value.trim();
    const employmentType = document.getElementById("createEmpType")?.value || "Full-Time";
    const location = document.getElementById("createLocation").value.trim();
    const deadline = document.getElementById("createDeadline").value.trim();
    const description = document.getElementById("createDescription").value.trim();
    const minCgpaRaw = parseFloat(document.getElementById("createMinCgpa").value);
    const graduationYear = parseInt(document.getElementById("createGradYear").value, 10);
    const selectionText = document.getElementById("createSelectionProcess").value.trim();
    const testDate = document.getElementById("createTestDate").value.trim();
    const interviewDate = document.getElementById("createInterviewDate").value.trim();

    // Collect allowed branches
    const allowedBranches = [];
    if (document.getElementById("branchCSE").checked) allowedBranches.push("Computer Science & Engineering");
    if (document.getElementById("branchIT").checked) allowedBranches.push("Information Technology");
    if (document.getElementById("branchECE").checked) allowedBranches.push("Electronics & Communication");
    if (document.getElementById("branchME").checked) allowedBranches.push("Mechanical Engineering");

    // Validation
    if (!companyName || !jobTitle || !ctc || !deadline) {
      alert("Please fill in required fields: Company Name, Job Title, CTC, and Deadline.");
      return;
    }

    if (isNaN(minCgpaRaw) || minCgpaRaw < 0 || minCgpaRaw > 10) {
      alert("Minimum CGPA must be a valid number between 0.00 and 10.00");
      return;
    }

    if (allowedBranches.length === 0) {
      alert("Please select at least one eligible engineering branch.");
      return;
    }

    // Numeric parse of CTC for sorting e.g. "₹ 18.5 LPA" -> 1850000
    let ctcNumeric = 1000000;
    const match = ctc.match(/[\d.]+/);
    if (match) {
      ctcNumeric = parseFloat(match[0]) * (ctc.toLowerCase().includes("lpa") ? 100000 : 1);
    }

    const driveData = {
      companyName,
      companyLogo: companyLogo || "https://images.unsplash.com/photo-1549923746-c502d488b3ea?w=100&h=100&fit=crop",
      website: website || "https://company.example.com",
      jobTitle,
      description,
      location: location || "Campus Placement / Multiple Locations",
      ctc,
      ctcNumeric,
      employmentType,
      minCgpa: Number(minCgpaRaw.toFixed(2)),
      allowedBranches,
      graduationYear,
      deadline: deadline.includes("T") ? deadline : `${deadline}T23:59:59`,
      status,
      selectionProcess: selectionText.split("\n").filter(s => s.trim().length > 0),
      importantDates: {
        assessmentDate: testDate,
        interviewDate: interviewDate
      }
    };

    if (id) {
      driveData.id = id;
    }

    // Persist to localStorage
    const saved = window.StorageEngine.saveDrive(driveData);

    window.AppUtils.showToast("Drive Saved", `${companyName} (${status}) saved successfully!`, "success");

    // Switch back to drives view
    const drivesTab = document.getElementById("tab-coord-drives");
    if (drivesTab) {
      const tab = new bootstrap.Tab(drivesTab);
      tab.show();
    }
  },

  /* ==========================================================================
     4. APPLICATION MANAGEMENT
     ========================================================================== */
  renderApplications() {
    const tbody = document.getElementById("coordApplicationsTableBody");
    if (!tbody) return;

    const apps = window.StorageEngine.getApplications();
    const drives = window.StorageEngine.getDrives();
    const students = window.StorageEngine.getStudents();

    const searchVal = (document.getElementById("coordAppSearch")?.value || "").toLowerCase().trim();
    const companyVal = document.getElementById("coordAppCompanyFilter")?.value || "ALL";
    const statusVal = document.getElementById("coordAppStatusFilter")?.value || "ALL";

    // Populate company filter dropdown if empty
    const compFilter = document.getElementById("coordAppCompanyFilter");
    if (compFilter && compFilter.children.length <= 1) {
      drives.forEach(d => {
        const opt = document.createElement("option");
        opt.value = d.id;
        opt.textContent = d.companyName;
        compFilter.appendChild(opt);
      });
    }

    let filtered = apps.filter(app => {
      const student = window.StorageEngine.getStudentById(app.studentId);
      const drive = window.StorageEngine.getDriveById(app.driveId);

      const matchesSearch = !searchVal || 
        (student && student.name.toLowerCase().includes(searchVal)) ||
        (student && student.studentId.toLowerCase().includes(searchVal)) ||
        (drive && drive.companyName.toLowerCase().includes(searchVal));

      const matchesCompany = companyVal === "ALL" || app.driveId === companyVal;
      const matchesStatus = statusVal === "ALL" || app.currentStatus === statusVal;

      return matchesSearch && matchesCompany && matchesStatus;
    });

    if (filtered.length === 0) {
      tbody.innerHTML = `<tr><td colspan="6" class="text-center py-5 text-secondary small">No candidate applications found matching criteria.</td></tr>`;
      return;
    }

    tbody.innerHTML = filtered.map(app => {
      const student = window.StorageEngine.getStudentById(app.studentId);
      const drive = window.StorageEngine.getDriveById(app.driveId);
      const lastHistory = app.timeline && app.timeline.length > 0 ? app.timeline[app.timeline.length - 1] : null;

      return `
        <tr>
          <td>
            <div class="fw-bold text-main">${student ? student.name : 'Unknown Student'}</div>
            <div class="text-secondary small">${student ? student.studentId : ''}</div>
          </td>
          <td>
            <div class="fw-semibold text-main">${drive ? drive.companyName : 'Unknown'}</div>
            <div class="text-secondary small">${drive ? drive.jobTitle : ''}</div>
          </td>
          <td>
            <div class="fw-medium text-main">${student ? student.branch : ''}</div>
            <span class="badge bg-success-subtle text-success">${student ? student.cgpa : 'N/A'} CGPA</span>
          </td>
          <td>${window.AppUtils.getStatusBadgeHTML(app.currentStatus)}</td>
          <td>
            <div class="text-secondary small">${lastHistory ? window.AppUtils.formatDate(lastHistory.timestamp) : ''}</div>
            <div class="text-muted small text-truncate" style="max-width: 180px;" title="${lastHistory ? lastHistory.remarks : ''}">
              ${lastHistory ? lastHistory.remarks : 'Applied'}
            </div>
          </td>
          <td>
            <button class="btn btn-saas-primary btn-sm" onclick="CoordinatorApp.openReviewModal('${app.id}')">
              Review & Update
            </button>
          </td>
        </tr>
      `;
    }).join("");
  },

  openReviewModal(applicationId) {
    const app = window.StorageEngine.getApplicationById(applicationId);
    if (!app) return;

    const student = window.StorageEngine.getStudentById(app.studentId);
    const drive = window.StorageEngine.getDriveById(app.driveId);

    document.getElementById("modalReviewAppId").value = app.id;
    document.getElementById("modalReviewCandidateName").textContent = student ? student.name : "Candidate";
    document.getElementById("modalReviewCompanyName").textContent = drive ? drive.companyName : "Drive";
    document.getElementById("modalReviewAcademicInfo").textContent = student ? `${student.cgpa} CGPA • ${student.branch} (${student.graduationYear})` : "";
    document.getElementById("modalReviewStatusSelect").value = app.currentStatus;
    document.getElementById("modalReviewRemarks").value = "";

    // Show previous audit trail summary in modal
    const historySummary = document.getElementById("modalReviewHistoryList");
    if (historySummary) {
      historySummary.innerHTML = (app.timeline || []).map(step => `
        <div class="p-2 rounded bg-light border mb-2 small">
          <div class="d-flex justify-content-between mb-1">
            <strong>${step.status}</strong>
            <span class="text-muted">${window.AppUtils.formatDate(step.timestamp, true)}</span>
          </div>
          <div class="text-secondary">"${step.remarks}"</div>
          <div class="text-muted" style="font-size: 0.7rem;">Updated by: ${step.updatedBy}</div>
        </div>
      `).join("");
    }

    const modal = new bootstrap.Modal(document.getElementById("reviewApplicantModal"));
    modal.show();
  },

  saveApplicationStatus() {
    const appId = document.getElementById("modalReviewAppId").value;
    const newStatus = document.getElementById("modalReviewStatusSelect").value;
    const remarks = document.getElementById("modalReviewRemarks").value.trim();

    if (!remarks) {
      alert("Please provide coordinator feedback/remarks for this status transition.");
      return;
    }

    try {
      window.StorageEngine.updateApplicationStatus(
        appId,
        newStatus,
        remarks,
        this.currentCoordinator.name
      );

      window.AppUtils.showToast("Status Updated", `Candidate transitioned to ${newStatus}. Notification sent.`, "success");

      // Close modal
      const modalEl = document.getElementById("reviewApplicantModal");
      const modal = bootstrap.Modal.getInstance(modalEl);
      if (modal) modal.hide();

      // Refresh views
      this.renderApplications();
      this.renderDashboard();
      this.updateCounters();
    } catch (err) {
      alert("Error: " + err.message);
    }
  },

  /* ==========================================================================
     5. STUDENT DIRECTORY
     ========================================================================== */
  renderStudentDirectory() {
    const tbody = document.getElementById("coordStudentDirectoryTableBody");
    if (!tbody) return;

    const students = window.StorageEngine.getStudents();
    const apps = window.StorageEngine.getApplications();

    const searchVal = (document.getElementById("coordStudentSearch")?.value || "").toLowerCase().trim();
    const branchVal = document.getElementById("coordStudentBranchFilter")?.value || "ALL";

    let filtered = students.filter(s => {
      const matchesSearch = !searchVal || 
        s.name.toLowerCase().includes(searchVal) ||
        s.studentId.toLowerCase().includes(searchVal) ||
        s.email.toLowerCase().includes(searchVal);

      const matchesBranch = branchVal === "ALL" || s.branch === branchVal;
      return matchesSearch && matchesBranch;
    });

    if (filtered.length === 0) {
      tbody.innerHTML = `<tr><td colspan="6" class="text-center py-5 text-secondary small">No registered students found.</td></tr>`;
      return;
    }

    tbody.innerHTML = filtered.map(s => {
      const studentApps = apps.filter(a => a.studentId === s.id);
      const shortlistedCount = studentApps.filter(a => ["Shortlisted", "Assessment", "Interviewing", "Selected"].includes(a.currentStatus)).length;

      return `
        <tr>
          <td>
            <div class="fw-bold text-main">${s.name}</div>
            <div class="text-secondary small">${s.email}</div>
          </td>
          <td>${s.studentId}</td>
          <td>${s.branch}</td>
          <td><span class="badge bg-success-subtle text-success fw-bold">${s.cgpa} / 10.0</span></td>
          <td>${studentApps.length} Applied (${shortlistedCount} Shortlisted)</td>
          <td>
            <button class="btn btn-saas-secondary btn-sm" onclick="CoordinatorApp.openStudentProfileModal('${s.id}')">
              Inspect Profile
            </button>
          </td>
        </tr>
      `;
    }).join("");
  },

  openStudentProfileModal(studentId) {
    const student = window.StorageEngine.getStudentById(studentId);
    if (!student) return;

    const apps = window.StorageEngine.getApplicationsByStudent(student.id);

    alert(`Student Profile:\n\nName: ${student.name} (${student.studentId})\nBranch: ${student.branch}\nGraduation Year: ${student.graduationYear}\nVerified CGPA: ${student.cgpa}\nSkills: ${(student.skills || []).join(", ")}\nTotal Applications: ${apps.length}`);
  },

  /* ==========================================================================
     6. MASTER CALENDAR
     ========================================================================== */
  renderCalendar() {
    const monthTitle = document.getElementById("coordCalendarMonthTitle");
    const gridContainer = document.getElementById("coordCalendarDaysGrid");
    if (!monthTitle || !gridContainer) return;

    const currentYear = this.calendarDate.getFullYear();
    const currentMonth = this.calendarDate.getMonth();

    const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    monthTitle.textContent = `${monthNames[currentMonth]} ${currentYear} - Master Recruiter Schedule`;

    const allEvents = window.StorageEngine.getEvents();

    const firstDayIndex = new Date(currentYear, currentMonth, 1).getDay();
    const totalDays = new Date(currentYear, currentMonth + 1, 0).getDate();
    const prevMonthDays = new Date(currentYear, currentMonth, 0).getDate();

    let gridHTML = "";

    // Prev month padding cells
    for (let i = firstDayIndex - 1; i >= 0; i--) {
      gridHTML += `<div class="calendar-day-cell inactive"><span class="calendar-day-number">${prevMonthDays - i}</span></div>`;
    }

    // Current month cells
    for (let day = 1; day <= totalDays; day++) {
      const dayDateStr = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const dayEvents = allEvents.filter(e => e.date === dayDateStr);

      gridHTML += `
        <div class="calendar-day-cell" onclick="CoordinatorApp.showDateEvents('${dayDateStr}')">
          <span class="calendar-day-number">${day}</span>
          ${dayEvents.map(ev => {
            let pillClass = "cal-event-deadline";
            if (ev.type === "assessment") pillClass = "cal-event-test";
            if (ev.type === "interview") pillClass = "cal-event-interview";
            return `<span class="cal-event-pill ${pillClass}" title="${ev.title}">${ev.title}</span>`;
          }).join("")}
        </div>
      `;
    }

    gridContainer.innerHTML = gridHTML;
  },

  prevCalendarMonth() {
    this.calendarDate.setMonth(this.calendarDate.getMonth() - 1);
    this.renderCalendar();
  },

  nextCalendarMonth() {
    this.calendarDate.setMonth(this.calendarDate.getMonth() + 1);
    this.renderCalendar();
  },

  resetCalendarToCurrent() {
    this.calendarDate = new Date(2026, 11, 1);
    this.renderCalendar();
  },

  showDateEvents(dateStr) {
    const events = window.StorageEngine.getEvents().filter(e => e.date === dateStr);
    const dateFormatted = window.AppUtils.formatDate(dateStr);
    
    if (events.length === 0) {
      window.AppUtils.showToast(dateFormatted, "No campus recruitment events on this date.", "info");
      return;
    }

    const eventDetails = events.map(e => `• [${e.type.toUpperCase()}] ${e.title} (${e.time})`).join("\n");
    alert(`Campus Recruitment Schedule for ${dateFormatted}:\n\n${eventDetails}`);
  }
};
