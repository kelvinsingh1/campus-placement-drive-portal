/**
 * Campus Placement Management Portal - Student Portal Controller
 * Encapsulates Dashboard, Profile, Drives, Details Modal, Bookmarks, Applications, Calendar, and Notifications.
 */

window.StudentApp = {
  currentStudent: null,
  activeView: 'dashboard',
  calendarDate: new Date(2026, 11, 1), // December 2026 for rich seed data alignment

  init() {
    // 1. Authenticate user as Student
    if (!window.AuthManager.requireAuth('student', '../')) {
      return;
    }

    const sessionUser = window.AuthManager.getCurrentUser();
    this.currentStudent = window.StorageEngine.getStudentById(sessionUser.id);
    if (!this.currentStudent) {
      window.AuthManager.logout('../');
      return;
    }

    // 2. Setup user card in sidebar
    this.renderSidebarUserInfo();

    // 3. Initialize Shared Layout component
    const hashView = window.location.hash.replace('#', '');
    const initialView = hashView || 'dashboard';
    
    window.LayoutComponent.init('student', initialView, (view) => {
      this.switchView(view);
    });

    // 4. Initial view render
    this.switchView(initialView);
  },

  renderSidebarUserInfo() {
    const nameEl = document.getElementById("sidebarUserName");
    const roleEl = document.getElementById("sidebarUserRole");
    const avatarEl = document.getElementById("sidebarUserAvatar");

    if (nameEl) nameEl.textContent = this.currentStudent.name;
    if (roleEl) roleEl.textContent = `${this.currentStudent.branch} (${this.currentStudent.graduationYear})`;
    if (avatarEl) {
      const initials = this.currentStudent.name.split(" ").map(n => n[0]).join("").toUpperCase();
      avatarEl.textContent = initials.substring(0, 2);
    }
  },

  switchView(view) {
    this.activeView = view;
    // Refresh student profile from storage
    this.currentStudent = window.StorageEngine.getStudentById(this.currentStudent.id);

    // Hide all view panels
    const views = document.querySelectorAll(".portal-view-container");
    views.forEach(v => v.style.display = "none");

    const targetContainer = document.getElementById(`view-${view}`);
    if (targetContainer) {
      targetContainer.style.display = "block";
    }

    // Update layout counter badges
    this.updateSidebarCounters();

    // Invoke dedicated renderer
    switch (view) {
      case 'dashboard':
        this.renderDashboard();
        break;
      case 'profile':
        this.renderProfile();
        break;
      case 'drives':
        this.renderDrives();
        break;
      case 'bookmarks':
        this.renderBookmarks();
        break;
      case 'applications':
        this.renderApplications();
        break;
      case 'calendar':
        this.renderCalendar();
        break;
      case 'notifications':
        this.renderNotifications();
        break;
      default:
        this.renderDashboard();
    }
  },

  updateSidebarCounters() {
    const drives = window.StorageEngine.getDrives();
    const student = this.currentStudent;
    
    // Eligible drives counter
    const eligibleCount = drives.filter(d => window.AppUtils.evaluateEligibility(student, d).isEligible).length;
    const eligibleBadge = document.getElementById("navBadgeEligible");
    if (eligibleBadge) eligibleBadge.textContent = eligibleCount;

    // Applications counter
    const myApps = window.StorageEngine.getApplicationsByStudent(student.id);
    const appBadge = document.getElementById("navBadgeApps");
    if (appBadge) appBadge.textContent = myApps.length;

    // Bookmarks counter
    const bookmarks = window.StorageEngine.getBookmarks(student.id);
    const bookmarkBadge = document.getElementById("navBadgeBookmarks");
    if (bookmarkBadge) bookmarkBadge.textContent = bookmarks.length;

    // Notifications bell
    window.LayoutComponent.updateNotificationBell();
  },

  /* ==========================================================================
     1. STUDENT DASHBOARD
     ========================================================================== */
  renderDashboard() {
    const student = this.currentStudent;
    const drives = window.StorageEngine.getDrives();
    const myApps = window.StorageEngine.getApplicationsByStudent(student.id);
    const notifications = window.StorageEngine.getNotifications(student.id);
    const events = window.StorageEngine.getEvents();

    // 1. Header & Welcome Message
    const welcomeMsg = document.getElementById("dashWelcomeMessage");
    if (welcomeMsg) {
      welcomeMsg.innerHTML = `Welcome back, <span class="text-accent">${student.name}</span> 👋`;
    }

    // 2. Profile Completion Progress
    const completionPercent = window.AppUtils.calculateProfileCompletion(student);
    const profileBar = document.getElementById("dashProfileProgress");
    const profileVal = document.getElementById("dashProfileValue");
    if (profileBar) profileBar.style.width = `${completionPercent}%`;
    if (profileVal) profileVal.textContent = `${completionPercent}%`;

    // 3. KPI Metric Cards
    const eligibleDrives = drives.filter(d => window.AppUtils.evaluateEligibility(student, d).isEligible);
    const shortlistedApps = myApps.filter(a => ["Shortlisted", "Assessment", "Interviewing", "Selected"].includes(a.currentStatus));
    
    // Upcoming deadlines in next 30 days
    const upcomingDeadlines = drives.filter(d => {
      const dDate = new Date(d.deadline);
      const now = new Date();
      return dDate >= now && (dDate - now) < (30 * 24 * 60 * 60 * 1000);
    });

    document.getElementById("metricEligibleDrives").textContent = eligibleDrives.length;
    document.getElementById("metricAppliedDrives").textContent = myApps.length;
    document.getElementById("metricShortlisted").textContent = shortlistedApps.length;
    document.getElementById("metricDeadlines").textContent = upcomingDeadlines.length;

    // 4. Recommended Drives Grid (Top 3 eligible open drives with highest CTC)
    const recommendedList = document.getElementById("dashRecommendedDrives");
    if (recommendedList) {
      const topEligible = [...eligibleDrives]
        .filter(d => d.status === 'Published')
        .sort((a, b) => b.ctcNumeric - a.ctcNumeric)
        .slice(0, 3);

      if (topEligible.length === 0) {
        recommendedList.innerHTML = `
          <div class="col-12">
            <div class="p-3 text-center text-secondary small bg-light rounded">
              No recommended drives available currently matching your branch and CGPA.
            </div>
          </div>`;
      } else {
        recommendedList.innerHTML = topEligible.map(d => this.createDriveCardHTML(d)).join("");
      }
    }

    // 5. Recent Applications Table
    const recentAppsContainer = document.getElementById("dashRecentApplications");
    if (recentAppsContainer) {
      if (myApps.length === 0) {
        recentAppsContainer.innerHTML = `
          <tr>
            <td colspan="5" class="text-center py-4 text-secondary small">
              You have not applied to any placement drives yet. 
              <a href="#drives" onclick="LayoutComponent.navigateTo('drives')" class="text-accent fw-medium">Explore eligible drives</a>.
            </td>
          </tr>`;
      } else {
        recentAppsContainer.innerHTML = myApps.slice(0, 4).map(app => {
          const drive = window.StorageEngine.getDriveById(app.driveId);
          return `
            <tr>
              <td>
                <div class="fw-semibold text-main">${drive ? drive.companyName : 'Unknown Company'}</div>
                <div class="text-secondary small">${drive ? drive.jobTitle : ''}</div>
              </td>
              <td>${drive ? drive.ctc : 'N/A'}</td>
              <td>${window.AppUtils.formatDate(app.appliedDate)}</td>
              <td>${window.AppUtils.getStatusBadgeHTML(app.currentStatus)}</td>
              <td>
                <button onclick="StudentApp.openTimelineModal('${app.id}')" class="btn btn-sm btn-saas-secondary">
                  <i class="bi bi-clock-history"></i> History
                </button>
              </td>
            </tr>
          `;
        }).join("");
      }
    }

    // 6. Upcoming Events Feed
    const upcomingEventsContainer = document.getElementById("dashUpcomingEvents");
    if (upcomingEventsContainer) {
      const sortedEvents = [...events].sort((a, b) => new Date(a.date) - new Date(b.date)).slice(0, 3);
      if (sortedEvents.length === 0) {
        upcomingEventsContainer.innerHTML = `<div class="text-secondary small p-3 text-center">No upcoming events.</div>`;
      } else {
        upcomingEventsContainer.innerHTML = sortedEvents.map(e => `
          <div class="d-flex align-items-start gap-3 p-2 border-bottom">
            <div class="rounded p-2 text-center bg-light border" style="min-width: 50px;">
              <div class="fw-bold text-main small">${new Date(e.date).getDate()}</div>
              <div class="text-secondary" style="font-size: 0.65rem;">${new Date(e.date).toLocaleString('default', { month: 'short' })}</div>
            </div>
            <div class="flex-grow-1">
              <div class="fw-semibold text-main small">${e.title}</div>
              <div class="text-secondary small" style="font-size: 0.75rem;"><i class="bi bi-clock"></i> ${e.time}</div>
            </div>
          </div>
        `).join("");
      }
    }

    // 7. Recent Notifications Feed
    const recentNotifsContainer = document.getElementById("dashRecentNotifications");
    if (recentNotifsContainer) {
      const topNotifs = notifications.slice(0, 3);
      if (topNotifs.length === 0) {
        recentNotifsContainer.innerHTML = `<div class="text-secondary small p-3 text-center">No recent notifications.</div>`;
      } else {
        recentNotifsContainer.innerHTML = topNotifs.map(n => `
          <div class="p-2 border-bottom ${n.read ? '' : 'bg-light'}">
            <div class="d-flex align-items-center justify-content-between mb-1">
              <span class="fw-semibold text-main small">${n.title}</span>
              <span class="text-muted" style="font-size: 0.65rem;">${window.AppUtils.formatRelativeTime(n.timestamp)}</span>
            </div>
            <div class="text-secondary small" style="font-size: 0.75rem;">${n.message}</div>
          </div>
        `).join("");
      }
    }
  },

  /* ==========================================================================
     2. MY PROFILE
     ========================================================================== */
  renderProfile() {
    const student = this.currentStudent;
    
    // Set field values
    document.getElementById("profileName").value = student.name || "";
    document.getElementById("profileStudentId").value = student.studentId || "";
    document.getElementById("profileEmail").value = student.email || "";
    document.getElementById("profilePhone").value = student.phone || "";
    document.getElementById("profileCourse").value = student.course || "B.Tech";
    document.getElementById("profileBranch").value = student.branch || "";
    document.getElementById("profileGraduationYear").value = student.graduationYear || 2026;
    document.getElementById("profileCgpa").value = student.cgpa !== undefined ? student.cgpa : "";

    // Render skills tags
    this.renderProfileSkillsList();

    // Render projects list
    this.renderProfileProjectsList();

    // Clear any previous error alerts
    const errBox = document.getElementById("profileErrorAlert");
    if (errBox) errBox.style.display = "none";
  },

  renderProfileSkillsList() {
    const skillsWrap = document.getElementById("profileSkillsContainer");
    if (!skillsWrap) return;

    skillsWrap.innerHTML = (this.currentStudent.skills || []).map((skill, index) => `
      <span class="badge bg-white text-main border d-inline-flex align-items-center gap-2 px-3 py-2 rounded-pill shadow-xs">
        ${skill}
        <i class="bi bi-x-circle text-secondary cursor-pointer" onclick="StudentApp.removeSkill(${index})" title="Remove skill"></i>
      </span>
    `).join("");
  },

  addSkill() {
    const input = document.getElementById("profileSkillInput");
    if (!input) return;
    const val = input.value.trim();
    if (!val) return;

    if (!Array.isArray(this.currentStudent.skills)) {
      this.currentStudent.skills = [];
    }

    if (!this.currentStudent.skills.includes(val)) {
      this.currentStudent.skills.push(val);
      this.renderProfileSkillsList();
    }
    input.value = "";
  },

  removeSkill(index) {
    if (this.currentStudent.skills && this.currentStudent.skills[index]) {
      this.currentStudent.skills.splice(index, 1);
      this.renderProfileSkillsList();
    }
  },

  renderProfileProjectsList() {
    const projectsWrap = document.getElementById("profileProjectsContainer");
    if (!projectsWrap) return;

    const projects = this.currentStudent.projects || [];
    if (projects.length === 0) {
      projectsWrap.innerHTML = `
        <div class="p-3 text-center text-secondary small bg-light rounded border">
          No projects listed yet. Add your key academic or personal software projects below.
        </div>`;
      return;
    }

    projectsWrap.innerHTML = projects.map((p, idx) => `
      <div class="p-3 rounded bg-light border mb-2 position-relative">
        <button type="button" class="btn btn-sm text-danger position-absolute top-0 end-0 m-2" onclick="StudentApp.removeProject(${idx})" title="Delete project">
          <i class="bi bi-trash"></i>
        </button>
        <div class="fw-bold text-main mb-1">${p.title}</div>
        <div class="text-secondary small mb-2">${p.description}</div>
        ${p.link ? `<a href="${p.link}" target="_blank" class="text-accent small"><i class="bi bi-github"></i> Repository / Demo Link</a>` : ''}
      </div>
    `).join("");
  },

  addProjectFromInputs() {
    const titleInput = document.getElementById("newProjectTitle");
    const descInput = document.getElementById("newProjectDesc");
    const linkInput = document.getElementById("newProjectLink");

    if (!titleInput || !titleInput.value.trim()) {
      alert("Project title is required.");
      return;
    }

    if (!Array.isArray(this.currentStudent.projects)) {
      this.currentStudent.projects = [];
    }

    this.currentStudent.projects.push({
      title: titleInput.value.trim(),
      description: descInput ? descInput.value.trim() : "",
      link: linkInput ? linkInput.value.trim() : ""
    });

    titleInput.value = "";
    if (descInput) descInput.value = "";
    if (linkInput) linkInput.value = "";

    this.renderProfileProjectsList();
    window.AppUtils.showToast("Project Added", "Project draft saved. Click 'Save Profile' to finalize changes.", "info");
  },

  removeProject(index) {
    if (this.currentStudent.projects && this.currentStudent.projects[index]) {
      this.currentStudent.projects.splice(index, 1);
      this.renderProfileProjectsList();
    }
  },

  saveProfile() {
    const name = document.getElementById("profileName").value.trim();
    const studentId = document.getElementById("profileStudentId").value.trim();
    const email = document.getElementById("profileEmail").value.trim();
    const phone = document.getElementById("profilePhone").value.trim();
    const course = document.getElementById("profileCourse").value.trim();
    const branch = document.getElementById("profileBranch").value;
    const graduationYear = parseInt(document.getElementById("profileGraduationYear").value, 10);
    const cgpaRaw = parseFloat(document.getElementById("profileCgpa").value);

    const errBox = document.getElementById("profileErrorAlert");

    // Strict Validation: CGPA must be between 0 and 10
    if (isNaN(cgpaRaw) || cgpaRaw < 0 || cgpaRaw > 10.0) {
      if (errBox) {
        errBox.textContent = "Validation Error: CGPA must be a valid number between 0.00 and 10.00.";
        errBox.style.display = "block";
      }
      return;
    }

    if (!name || !email || !studentId) {
      if (errBox) {
        errBox.textContent = "Validation Error: Name, Student ID, and Email are required fields.";
        errBox.style.display = "block";
      }
      return;
    }

    if (errBox) errBox.style.display = "none";

    try {
      const updated = window.StorageEngine.updateStudent(this.currentStudent.id, {
        name,
        studentId,
        email,
        phone,
        course,
        branch,
        graduationYear,
        cgpa: cgpaRaw,
        skills: this.currentStudent.skills || [],
        projects: this.currentStudent.projects || []
      });

      this.currentStudent = updated;
      this.renderSidebarUserInfo();
      window.AppUtils.showToast("Profile Updated", "Your profile changes and CGPA have been saved successfully.", "success");
    } catch (err) {
      if (errBox) {
        errBox.textContent = err.message;
        errBox.style.display = "block";
      }
    }
  },

  /* ==========================================================================
     3. PLACEMENT DRIVES DIRECTORY
     ========================================================================== */
  renderDrives() {
    const drivesContainer = document.getElementById("drivesListContainer");
    if (!drivesContainer) return;

    const allDrives = window.StorageEngine.getDrives();
    const searchVal = (document.getElementById("driveSearchInput")?.value || "").toLowerCase().trim();
    const branchVal = document.getElementById("driveBranchFilter")?.value || "ALL";
    const eligibilityVal = document.getElementById("driveEligibilityFilter")?.value || "ALL";
    const sortVal = document.getElementById("driveSortFilter")?.value || "LATEST";

    // Filter drives
    let filtered = allDrives.filter(drive => {
      // 1. Text Search (Company name or role)
      const matchesSearch = !searchVal || 
        drive.companyName.toLowerCase().includes(searchVal) || 
        drive.jobTitle.toLowerCase().includes(searchVal) ||
        drive.location.toLowerCase().includes(searchVal);

      // 2. Branch Filter
      const matchesBranch = branchVal === "ALL" || 
        (Array.isArray(drive.allowedBranches) && drive.allowedBranches.includes(branchVal));

      // 3. Eligibility Filter
      const evalResult = window.AppUtils.evaluateEligibility(this.currentStudent, drive);
      let matchesEligibility = true;
      if (eligibilityVal === "ELIGIBLE_ONLY") {
        matchesEligibility = evalResult.isEligible;
      } else if (eligibilityVal === "OPEN_ONLY") {
        matchesEligibility = drive.status === "Published" && new Date(drive.deadline) >= new Date();
      }

      return matchesSearch && matchesBranch && matchesEligibility;
    });

    // Sort drives
    if (sortVal === "LATEST") {
      filtered.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
    } else if (sortVal === "DEADLINE") {
      filtered.sort((a, b) => new Date(a.deadline) - new Date(b.deadline));
    } else if (sortVal === "SALARY") {
      filtered.sort((a, b) => b.ctcNumeric - a.ctcNumeric);
    }

    // Render result
    if (filtered.length === 0) {
      drivesContainer.innerHTML = `
        <div class="col-12">
          <div class="empty-state-box">
            <div class="empty-state-icon"><i class="bi bi-briefcase"></i></div>
            <h4 class="fw-bold text-main">No Placement Drives Found</h4>
            <p class="text-secondary small mb-3">No recruitment opportunities match your active search and filter criteria.</p>
            <button onclick="StudentApp.resetDriveFilters()" class="btn btn-saas-secondary btn-sm">
              <i class="bi bi-arrow-counterclockwise"></i> Reset Filters
            </button>
          </div>
        </div>
      `;
      return;
    }

    drivesContainer.innerHTML = filtered.map(d => this.createDriveCardHTML(d)).join("");
  },

  resetDriveFilters() {
    const search = document.getElementById("driveSearchInput");
    const branch = document.getElementById("driveBranchFilter");
    const elig = document.getElementById("driveEligibilityFilter");
    const sort = document.getElementById("driveSortFilter");

    if (search) search.value = "";
    if (branch) branch.value = "ALL";
    if (elig) elig.value = "ALL";
    if (sort) sort.value = "LATEST";

    this.renderDrives();
  },

  createDriveCardHTML(drive) {
    const student = this.currentStudent;
    const isBookmarked = window.StorageEngine.isBookmarked(student.id, drive.id);
    const evalResult = window.AppUtils.evaluateEligibility(student, drive);
    
    // Eligibility Badge
    let eligBadge = "";
    if (evalResult.alreadyApplied) {
      eligBadge = `<span class="badge bg-primary-subtle text-accent border border-primary-subtle small"><i class="bi bi-check2-circle"></i> Applied</span>`;
    } else if (evalResult.canApply) {
      eligBadge = `<span class="badge bg-success-subtle text-success border border-success-subtle small"><i class="bi bi-check-circle-fill"></i> Eligible to Apply</span>`;
    } else if (evalResult.isEligible && !evalResult.canApply) {
      eligBadge = `<span class="badge bg-secondary-subtle text-secondary border small"><i class="bi bi-lock-fill"></i> Drive Closed</span>`;
    } else {
      eligBadge = `<span class="badge bg-danger-subtle text-danger border border-danger-subtle small"><i class="bi bi-x-circle-fill"></i> Ineligible</span>`;
    }

    const initials = drive.companyName.split(" ").map(w => w[0]).join("").substring(0, 2);

    return `
      <div class="col-lg-6 col-xl-4">
        <div class="drive-card">
          <div class="drive-header">
            <div class="company-logo-wrap">
              ${drive.companyLogo ? `<img src="${drive.companyLogo}" class="company-logo-img" alt="${drive.companyName}">` : initials}
            </div>
            <div class="flex-grow-1 overflow-hidden">
              <p class="drive-company-name">${drive.companyName}</p>
              <h3 class="drive-role-title text-truncate" title="${drive.jobTitle}">${drive.jobTitle}</h3>
            </div>
            <button class="drive-bookmark-btn ${isBookmarked ? 'active' : ''}" onclick="StudentApp.toggleBookmark('${drive.id}')" title="${isBookmarked ? 'Remove bookmark' : 'Save drive'}">
              <i class="bi ${isBookmarked ? 'bi-star-fill' : 'bi-star'}"></i>
            </button>
          </div>

          <div class="drive-tags-row">
            <span class="meta-tag meta-tag-ctc">${drive.ctc}</span>
            <span class="meta-tag"><i class="bi bi-geo-alt"></i> ${drive.location.split(',')[0]}</span>
            <span class="meta-tag"><i class="bi bi-mortarboard"></i> Min CGPA: ${drive.minCgpa}</span>
          </div>

          <div class="drive-criteria-box">
            <div class="d-flex align-items-center justify-content-between mb-1">
              <span class="text-secondary">Status:</span>
              <span class="fw-semibold text-main">${drive.status}</span>
            </div>
            <div class="d-flex align-items-center justify-content-between">
              <span class="text-secondary">Evaluation:</span>
              ${eligBadge}
            </div>
          </div>

          <div class="drive-footer">
            <div class="deadline-text">
              <i class="bi bi-clock"></i> Closes: ${window.AppUtils.formatDate(drive.deadline)}
            </div>
            <div class="d-flex gap-2">
              <button onclick="StudentApp.openDriveDetailsModal('${drive.id}')" class="btn btn-saas-secondary btn-sm">
                Details
              </button>
              ${evalResult.canApply ? `
                <button onclick="StudentApp.initiateApplication('${drive.id}')" class="btn btn-saas-primary btn-sm">
                  Apply Now
                </button>
              ` : ''}
            </div>
          </div>
        </div>
      </div>
    `;
  },

  /* ==========================================================================
     4. DRIVE DETAILS MODAL
     ========================================================================== */
  openDriveDetailsModal(driveId) {
    const drive = window.StorageEngine.getDriveById(driveId);
    if (!drive) return;

    const student = this.currentStudent;
    const evalResult = window.AppUtils.evaluateEligibility(student, drive);
    const isBookmarked = window.StorageEngine.isBookmarked(student.id, drive.id);

    const modalBody = document.getElementById("driveDetailsModalBody");
    const modalTitle = document.getElementById("driveDetailsModalTitle");
    const modalFooter = document.getElementById("driveDetailsModalFooter");

    if (modalTitle) {
      modalTitle.innerHTML = `
        <div class="d-flex align-items-center gap-2">
          <span>${drive.companyName}</span>
          <span class="badge bg-light text-secondary border small">${drive.jobTitle}</span>
        </div>
      `;
    }

    if (modalBody) {
      modalBody.innerHTML = `
        <div class="row g-4 mb-4">
          <div class="col-md-7">
            <h5 class="fw-bold text-main mb-2">Job Overview</h5>
            <p class="text-secondary small">${drive.description}</p>

            <h6 class="fw-bold text-main mt-4 mb-2">Key Responsibilities</h6>
            <ul class="text-secondary small ps-3">
              ${(drive.responsibilities || []).map(r => `<li class="mb-1">${r}</li>`).join("")}
            </ul>

            <h6 class="fw-bold text-main mt-4 mb-2">Required Technical Skills</h6>
            <div class="d-flex flex-wrap gap-2 mb-4">
              ${(drive.requiredSkills || []).map(s => `<span class="badge bg-light text-main border px-2 py-1">${s}</span>`).join("")}
            </div>

            <h6 class="fw-bold text-main mb-2">Selection Process Rounds</h6>
            <ol class="text-secondary small ps-3">
              ${(drive.selectionProcess || []).map(round => `<li class="mb-1">${round}</li>`).join("")}
            </ol>
          </div>

          <div class="col-md-5">
            <!-- Eligibility Checklist Card -->
            <div class="saas-card p-3 mb-3 bg-light border">
              <h6 class="fw-bold text-main mb-3">Eligibility Breakdown</h6>
              
              <!-- CGPA Check -->
              <div class="d-flex align-items-center justify-content-between mb-2 small">
                <span>Minimum CGPA (${drive.minCgpa}):</span>
                <span class="${evalResult.reasons.cgpa.ok ? 'text-success fw-bold' : 'text-danger fw-bold'}">
                  <i class="bi ${evalResult.reasons.cgpa.ok ? 'bi-check-circle-fill' : 'bi-x-circle-fill'}"></i> ${student.cgpa}
                </span>
              </div>

              <!-- Branch Check -->
              <div class="d-flex align-items-center justify-content-between mb-2 small">
                <span>Allowed Branches:</span>
                <span class="${evalResult.reasons.branch.ok ? 'text-success fw-bold' : 'text-danger fw-bold'}">
                  <i class="bi ${evalResult.reasons.branch.ok ? 'bi-check-circle-fill' : 'bi-x-circle-fill'}"></i> ${evalResult.reasons.branch.ok ? 'Eligible' : 'Not Included'}
                </span>
              </div>

              <!-- Graduation Year Check -->
              <div class="d-flex align-items-center justify-content-between mb-2 small">
                <span>Graduation Batch (${drive.graduationYear}):</span>
                <span class="${evalResult.reasons.year.ok ? 'text-success fw-bold' : 'text-danger fw-bold'}">
                  <i class="bi ${evalResult.reasons.year.ok ? 'bi-check-circle-fill' : 'bi-x-circle-fill'}"></i> ${student.graduationYear}
                </span>
              </div>

              <!-- Deadline Check -->
              <div class="d-flex align-items-center justify-content-between mb-2 small">
                <span>Application Deadline:</span>
                <span class="${evalResult.reasons.deadline.ok ? 'text-success fw-bold' : 'text-danger fw-bold'}">
                  <i class="bi ${evalResult.reasons.deadline.ok ? 'bi-check-circle-fill' : 'bi-x-circle-fill'}"></i> ${window.AppUtils.formatDate(drive.deadline)}
                </span>
              </div>

              <!-- Duplicate Check -->
              <div class="d-flex align-items-center justify-content-between small">
                <span>Application Status:</span>
                <span class="${evalResult.alreadyApplied ? 'text-accent fw-bold' : 'text-secondary'}">
                  ${evalResult.alreadyApplied ? '<i class="bi bi-info-circle-fill"></i> Already Applied' : 'Not Applied'}
                </span>
              </div>
            </div>

            <!-- Compensation & Location Box -->
            <div class="saas-card p-3 border">
              <h6 class="fw-bold text-main mb-2">Compensation & Terms</h6>
              <div class="d-flex justify-content-between small mb-1">
                <span class="text-secondary">Fixed CTC:</span>
                <span class="fw-bold text-success">${drive.ctc}</span>
              </div>
              <div class="d-flex justify-content-between small mb-1">
                <span class="text-secondary">Location:</span>
                <span class="fw-semibold text-main">${drive.location}</span>
              </div>
              <div class="d-flex justify-content-between small mb-1">
                <span class="text-secondary">Employment:</span>
                <span class="fw-semibold text-main">${drive.employmentType}</span>
              </div>
              <div class="d-flex justify-content-between small">
                <span class="text-secondary">Company Site:</span>
                <a href="${drive.website}" target="_blank" class="text-accent">Visit Website <i class="bi bi-box-arrow-up-right"></i></a>
              </div>
            </div>
          </div>
        </div>
      `;
    }

    if (modalFooter) {
      modalFooter.innerHTML = `
        <button type="button" class="btn btn-saas-secondary" data-bs-dismiss="modal">Close</button>
        <button type="button" class="btn btn-saas-secondary" onclick="StudentApp.toggleBookmark('${drive.id}'); StudentApp.openDriveDetailsModal('${drive.id}');">
          <i class="bi ${isBookmarked ? 'bi-star-fill text-warning' : 'bi-star'}"></i> ${isBookmarked ? 'Saved' : 'Bookmark'}
        </button>
        ${evalResult.canApply ? `
          <button type="button" class="btn btn-saas-primary" onclick="StudentApp.initiateApplication('${drive.id}')">
            Submit Official Application
          </button>
        ` : `
          <button type="button" class="btn btn-secondary" disabled>
            ${evalResult.alreadyApplied ? 'Already Applied' : !evalResult.isEligible ? 'Ineligible for this Drive' : 'Application Window Closed'}
          </button>
        `}
      `;
    }

    const modal = new bootstrap.Modal(document.getElementById("driveDetailsModal"));
    modal.show();
  },

  /* ==========================================================================
     5. BOOKMARKS (SAVED DRIVES)
     ========================================================================== */
  toggleBookmark(driveId) {
    const isNowBookmarked = window.StorageEngine.toggleBookmark(this.currentStudent.id, driveId);
    const drive = window.StorageEngine.getDriveById(driveId);
    const company = drive ? drive.companyName : "Drive";

    if (isNowBookmarked) {
      window.AppUtils.showToast("Drive Saved", `${company} added to your Saved Drives bookmarks.`, "success");
    } else {
      window.AppUtils.showToast("Bookmark Removed", `${company} removed from your Saved Drives.`, "info");
    }

    this.updateSidebarCounters();

    // Re-render current view if in drives or bookmarks
    if (this.activeView === 'drives') {
      this.renderDrives();
    } else if (this.activeView === 'bookmarks') {
      this.renderBookmarks();
    }
  },

  renderBookmarks() {
    const container = document.getElementById("bookmarksListContainer");
    if (!container) return;

    const bookmarks = window.StorageEngine.getBookmarks(this.currentStudent.id);

    if (bookmarks.length === 0) {
      container.innerHTML = `
        <div class="col-12">
          <div class="empty-state-box">
            <div class="empty-state-icon"><i class="bi bi-star"></i></div>
            <h4 class="fw-bold text-main">No Saved Drives</h4>
            <p class="text-secondary small mb-3">
              You haven't bookmarked any placement drives yet. Use the star icon on any drive card to save it for quick review.
            </p>
            <button onclick="LayoutComponent.navigateTo('drives')" class="btn btn-saas-primary btn-sm">
              <i class="bi bi-briefcase"></i> Browse Placement Drives
            </button>
          </div>
        </div>
      `;
      return;
    }

    container.innerHTML = bookmarks.map(b => {
      const drive = window.StorageEngine.getDriveById(b.driveId);
      if (!drive) return '';
      return this.createDriveCardHTML(drive);
    }).join("");
  },

  /* ==========================================================================
     6. MY APPLICATIONS & TIMELINE MODAL
     ========================================================================== */
  initiateApplication(driveId) {
    const drive = window.StorageEngine.getDriveById(driveId);
    if (!drive) return;

    const student = this.currentStudent;
    const evalResult = window.AppUtils.evaluateEligibility(student, drive);

    if (!evalResult.canApply) {
      alert(`Cannot apply: ${evalResult.alreadyApplied ? 'Already applied' : !evalResult.isEligible ? 'You do not meet eligibility criteria' : 'Drive deadline passed'}`);
      return;
    }

    // Confirmation prompt
    const confirmed = confirm(`Confirm Application Submission:\n\nCompany: ${drive.companyName}\nRole: ${drive.jobTitle}\nPackage: ${drive.ctc}\n\nYour profile details (CGPA ${student.cgpa}, ${student.branch}) will be submitted to the placement cell.`);
    if (!confirmed) return;

    try {
      window.StorageEngine.createApplication(student.id, drive.id);
      window.AppUtils.showToast("Application Submitted!", `Successfully registered for ${drive.companyName}. Track your status in 'My Applications'.`, "success");
      
      // Close modal if open
      const modalEl = document.getElementById("driveDetailsModal");
      const modal = bootstrap.Modal.getInstance(modalEl);
      if (modal) modal.hide();

      this.updateSidebarCounters();
      
      // Route to applications view
      window.LayoutComponent.navigateTo("applications");
    } catch (err) {
      alert("Error: " + err.message);
    }
  },

  renderApplications() {
    const container = document.getElementById("studentApplicationsTableBody");
    if (!container) return;

    const myApps = window.StorageEngine.getApplicationsByStudent(this.currentStudent.id);

    if (myApps.length === 0) {
      container.innerHTML = `
        <tr>
          <td colspan="6" class="text-center py-5">
            <div class="empty-state-icon mx-auto mb-2"><i class="bi bi-send"></i></div>
            <h5 class="fw-bold text-main">No Applications Submitted</h5>
            <p class="text-secondary small mb-3">You have not submitted an official application to any drive yet.</p>
            <button onclick="LayoutComponent.navigateTo('drives')" class="btn btn-saas-primary btn-sm">
              <i class="bi bi-search"></i> Find Eligible Drives
            </button>
          </td>
        </tr>
      `;
      return;
    }

    container.innerHTML = myApps.map(app => {
      const drive = window.StorageEngine.getDriveById(app.driveId);
      const latestRemarks = app.timeline && app.timeline.length > 0 ? app.timeline[app.timeline.length - 1].remarks : "Application received.";

      return `
        <tr>
          <td>
            <div class="fw-bold text-main">${drive ? drive.companyName : 'Unknown Company'}</div>
            <div class="text-secondary small">${drive ? drive.location : ''}</div>
          </td>
          <td>
            <div class="text-main fw-medium">${drive ? drive.jobTitle : ''}</div>
            <span class="badge bg-light text-secondary border small">${drive ? drive.ctc : ''}</span>
          </td>
          <td>
            <div class="text-main">${window.AppUtils.formatDate(app.appliedDate)}</div>
            <div class="text-secondary small" style="font-size: 0.72rem;">${window.AppUtils.formatRelativeTime(app.appliedDate)}</div>
          </td>
          <td>
            ${window.AppUtils.getStatusBadgeHTML(app.currentStatus)}
            <div class="text-secondary small mt-1 text-truncate" style="max-width: 220px;" title="${latestRemarks}">
              ${latestRemarks}
            </div>
          </td>
          <td>
            <button onclick="StudentApp.openTimelineModal('${app.id}')" class="btn btn-saas-secondary btn-sm">
              <i class="bi bi-clock-history"></i> View Audit History
            </button>
          </td>
        </tr>
      `;
    }).join("");
  },

  openTimelineModal(applicationId) {
    const app = window.StorageEngine.getApplicationById(applicationId);
    if (!app) return;

    const drive = window.StorageEngine.getDriveById(app.driveId);
    const modalTitle = document.getElementById("timelineModalTitle");
    const modalBody = document.getElementById("timelineModalBody");

    if (modalTitle) {
      modalTitle.textContent = `Application History: ${drive ? drive.companyName : 'Placement Drive'}`;
    }

    if (modalBody) {
      modalBody.innerHTML = `
        <div class="p-3 bg-light rounded border mb-3">
          <div class="d-flex justify-content-between align-items-center">
            <div>
              <div class="fw-bold text-main">${drive ? drive.jobTitle : ''}</div>
              <div class="text-secondary small">Submitted on ${window.AppUtils.formatDate(app.appliedDate, true)}</div>
            </div>
            <div>
              ${window.AppUtils.getStatusBadgeHTML(app.currentStatus)}
            </div>
          </div>
        </div>

        <h6 class="fw-bold text-main mb-3">Coordinator Audit Trail</h6>
        <div class="timeline-list">
          ${(app.timeline || []).map((step, idx) => `
            <div class="timeline-item">
              <div class="timeline-dot ${idx === app.timeline.length - 1 ? 'current' : 'completed'}"></div>
              <div class="timeline-header">
                <span class="timeline-title">${step.status}</span>
                <span class="timeline-time">${window.AppUtils.formatDate(step.timestamp, true)}</span>
              </div>
              <div class="text-secondary small mb-1">
                <i class="bi bi-person-check text-accent"></i> Verified by: <strong>${step.updatedBy || 'Placement Cell'}</strong>
              </div>
              <div class="timeline-remarks">
                "${step.remarks || 'No remarks provided.'}"
              </div>
            </div>
          `).join("")}
        </div>
      `;
    }

    const modal = new bootstrap.Modal(document.getElementById("timelineModal"));
    modal.show();
  },

  /* ==========================================================================
     7. PLACEMENT CALENDAR
     ========================================================================== */
  renderCalendar() {
    const monthTitle = document.getElementById("calendarMonthTitle");
    const gridContainer = document.getElementById("calendarDaysGrid");
    if (!monthTitle || !gridContainer) return;

    const currentYear = this.calendarDate.getFullYear();
    const currentMonth = this.calendarDate.getMonth();

    const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    monthTitle.textContent = `${monthNames[currentMonth]} ${currentYear}`;

    // Get all events from storage
    const allEvents = window.StorageEngine.getEvents();

    // Days in current month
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
        <div class="calendar-day-cell" onclick="StudentApp.showDateEvents('${dayDateStr}')">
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
      window.AppUtils.showToast(dateFormatted, "No recruitment deadlines or interviews on this date.", "info");
      return;
    }

    const eventDetails = events.map(e => `• [${e.type.toUpperCase()}] ${e.title} (${e.time})`).join("\n");
    alert(`Recruitment Events for ${dateFormatted}:\n\n${eventDetails}`);
  },

  /* ==========================================================================
     8. NOTIFICATIONS
     ========================================================================== */
  renderNotifications() {
    const container = document.getElementById("notificationsListFull");
    if (!container) return;

    const notifs = window.StorageEngine.getNotifications(this.currentStudent.id);

    if (notifs.length === 0) {
      container.innerHTML = `
        <div class="empty-state-box">
          <div class="empty-state-icon"><i class="bi bi-bell-slash"></i></div>
          <h5 class="fw-bold text-main">No Notifications</h5>
          <p class="text-secondary small">You are all caught up with your recruitment updates.</p>
        </div>
      `;
      return;
    }

    container.innerHTML = notifs.map(n => `
      <div class="p-3 mb-2 rounded border ${n.read ? 'bg-white' : 'bg-light'} saas-card">
        <div class="d-flex align-items-start gap-3">
          <div class="metric-icon-wrap ${n.type === 'status_update' ? 'metric-icon-green' : n.type === 'deadline' ? 'metric-icon-amber' : 'metric-icon-blue'}">
            <i class="bi ${n.type === 'status_update' ? 'bi-check2-circle' : n.type === 'deadline' ? 'bi-alarm' : 'bi-bell'}"></i>
          </div>
          <div class="flex-grow-1">
            <div class="d-flex align-items-center justify-content-between">
              <h6 class="fw-bold text-main mb-1">${n.title}</h6>
              <span class="text-secondary small" style="font-size: 0.72rem;">${window.AppUtils.formatRelativeTime(n.timestamp)}</span>
            </div>
            <p class="text-secondary small mb-2">${n.message}</p>
            <div class="d-flex align-items-center gap-2">
              ${!n.read ? `
                <button onclick="StudentApp.markNotificationRead('${n.id}')" class="btn btn-sm btn-saas-secondary py-1 px-2" style="font-size: 0.75rem;">
                  <i class="bi bi-check"></i> Mark as read
                </button>
              ` : '<span class="text-secondary small"><i class="bi bi-check-all text-success"></i> Read</span>'}
              ${n.relatedDriveId ? `
                <button onclick="StudentApp.openDriveDetailsModal('${n.relatedDriveId}')" class="btn btn-sm btn-saas-secondary py-1 px-2" style="font-size: 0.75rem;">
                  <i class="bi bi-box-arrow-up-right"></i> View Drive
                </button>
              ` : ''}
            </div>
          </div>
        </div>
      </div>
    `).join("");
  },

  markNotificationRead(notifId) {
    window.StorageEngine.markNotificationAsRead(notifId);
    this.updateSidebarCounters();
    this.renderNotifications();
  },

  markAllNotificationsRead() {
    window.StorageEngine.markAllNotificationsAsRead(this.currentStudent.id);
    this.updateSidebarCounters();
    this.renderNotifications();
    window.AppUtils.showToast("All Caught Up", "All notifications marked as read.", "success");
  }
};
