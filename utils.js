/**
 * Campus Placement Management Portal - Utility Helpers & Business Logic Engine
 */

window.AppUtils = {
  /**
   * Format ISO date string into readable formats e.g. "Dec 10, 2026"
   */
  formatDate(dateStr, includeTime = false) {
    if (!dateStr) return "N/A";
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return dateStr;

    const options = {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    };

    if (includeTime) {
      options.hour = '2-digit';
      options.minute = '2-digit';
    }

    return date.toLocaleDateString('en-US', options);
  },

  /**
   * Calculate human-readable relative time e.g. "2 hours ago"
   */
  formatRelativeTime(dateStr) {
    if (!dateStr) return "";
    const date = new Date(dateStr);
    const now = new Date();
    const diffSec = Math.floor((now - date) / 1000);

    if (diffSec < 60) return "Just now";
    if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
    if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
    if (diffSec < 604800) return `${Math.floor(diffSec / 86400)}d ago`;
    return this.formatDate(dateStr);
  },

  /**
   * Format CTC number into LPA display format
   */
  formatCurrency(num) {
    if (typeof num === 'string') return num;
    if (num >= 100000) {
      return `₹ ${(num / 100000).toFixed(1)} LPA`;
    }
    return `₹ ${num.toLocaleString('en-IN')}`;
  },

  /**
   * Comprehensive Eligibility Evaluation Engine
   * Evaluates Student against Placement Drive requirements.
   */
  evaluateEligibility(student, drive) {
    if (!student || !drive) {
      return {
        isEligible: false,
        canApply: false,
        reasons: { error: "Missing candidate or drive details." }
      };
    }

    // 1. CGPA Check
    const meetsCgpa = student.cgpa >= drive.minCgpa;
    
    // 2. Branch Check
    const meetsBranch = Array.isArray(drive.allowedBranches) && drive.allowedBranches.includes(student.branch);
    
    // 3. Graduation Year Check
    const meetsYear = Number(student.graduationYear) === Number(drive.graduationYear);
    
    // 4. Drive Status & Expiry Check
    const isDriveOpen = drive.status === "Published";
    const isNotExpired = new Date(drive.deadline) >= new Date();
    
    // 5. Existing Application Check
    const applications = window.StorageEngine.getApplicationsByStudent(student.id);
    const alreadyApplied = applications.some(a => a.driveId === drive.id);

    // Composite Eligibility (Academic criteria)
    const isEligible = meetsCgpa && meetsBranch && meetsYear;

    // Can Apply strictly requires academic eligibility + drive open + not expired + not already applied
    const canApply = isEligible && isDriveOpen && isNotExpired && !alreadyApplied;

    return {
      isEligible,
      canApply,
      alreadyApplied,
      reasons: {
        cgpa: {
          ok: meetsCgpa,
          required: drive.minCgpa,
          actual: student.cgpa,
          message: meetsCgpa ? `Meets CGPA cut-off (${student.cgpa} >= ${drive.minCgpa})` : `Below minimum CGPA (${student.cgpa} < ${drive.minCgpa})`
        },
        branch: {
          ok: meetsBranch,
          allowed: drive.allowedBranches,
          actual: student.branch,
          message: meetsBranch ? `Branch (${student.branch}) is eligible` : `Branch (${student.branch}) is not in eligible branches`
        },
        year: {
          ok: meetsYear,
          required: drive.graduationYear,
          actual: student.graduationYear,
          message: meetsYear ? `Class of ${student.graduationYear} eligible` : `Graduation year (${student.graduationYear}) does not match ${drive.graduationYear}`
        },
        status: {
          ok: isDriveOpen,
          current: drive.status,
          message: isDriveOpen ? `Drive is actively accepting applications` : `Drive is currently ${drive.status}`
        },
        deadline: {
          ok: isNotExpired,
          deadline: drive.deadline,
          message: isNotExpired ? `Drive is open until ${this.formatDate(drive.deadline)}` : `Application deadline has passed (${this.formatDate(drive.deadline)})`
        },
        duplicate: {
          ok: !alreadyApplied,
          message: alreadyApplied ? `Already applied to this drive` : `Not yet applied`
        }
      }
    };
  },

  /**
   * Calculates profile completion percentage based on field completeness
   */
  calculateProfileCompletion(student) {
    if (!student) return 0;
    let score = 0;
    const totalPoints = 9;

    if (student.name && student.name.trim()) score++;
    if (student.studentId && student.studentId.trim()) score++;
    if (student.email && student.email.trim()) score++;
    if (student.phone && student.phone.trim()) score++;
    if (student.course && student.course.trim()) score++;
    if (student.branch && student.branch.trim()) score++;
    if (student.graduationYear) score++;
    if (student.cgpa !== undefined && student.cgpa !== null && student.cgpa > 0) score++;
    if (Array.isArray(student.skills) && student.skills.length >= 3) score++;

    return Math.round((score / totalPoints) * 100);
  },

  /**
   * Renders semantic status badge with color coding
   */
  getStatusBadgeHTML(status) {
    let cssClass = "status-applied";
    let icon = "bi-hourglass-split";

    switch (status) {
      case "Applied":
        cssClass = "status-applied";
        icon = "bi-send";
        break;
      case "Under Review":
        cssClass = "status-under-review";
        icon = "bi-search";
        break;
      case "Shortlisted":
        cssClass = "status-shortlisted";
        icon = "bi-check2-circle";
        break;
      case "Assessment":
        cssClass = "status-assessment";
        icon = "bi-laptop";
        break;
      case "Interviewing":
        cssClass = "status-interviewing";
        icon = "bi-people";
        break;
      case "Selected":
        cssClass = "status-selected";
        icon = "bi-trophy-fill";
        break;
      case "Rejected":
        cssClass = "status-rejected";
        icon = "bi-x-circle";
        break;
      case "Draft":
        cssClass = "status-applied";
        icon = "bi-pencil";
        break;
      case "Closed":
        cssClass = "status-rejected";
        icon = "bi-lock";
        break;
      default:
        cssClass = "status-applied";
        icon = "bi-circle";
    }

    return `<span class="status-pill ${cssClass}"><i class="bi ${icon}"></i> ${status}</span>`;
  },

  /**
   * Toast notification generator
   */
  showToast(title, message, type = "info") {
    let container = document.getElementById("toast-container");
    if (!container) {
      container = document.createElement("div");
      container.id = "toast-container";
      container.className = "toast-container";
      document.body.appendChild(container);
    }

    let icon = "bi-info-circle-fill text-accent";
    if (type === "success") icon = "bi-check-circle-fill text-success";
    if (type === "danger" || type === "error") icon = "bi-exclamation-triangle-fill text-danger";
    if (type === "warning") icon = "bi-exclamation-circle-fill text-warning";

    const toast = document.createElement("div");
    toast.className = "saas-toast";
    toast.innerHTML = `
      <i class="bi ${icon} fs-5 mt-1"></i>
      <div class="flex-grow-1">
        <div class="fw-semibold text-main fs-6">${title}</div>
        <div class="text-secondary small mt-1">${message}</div>
      </div>
      <button type="button" class="btn-close ms-auto small" aria-label="Close"></button>
    `;

    toast.querySelector('.btn-close').addEventListener('click', () => {
      toast.remove();
    });

    container.appendChild(toast);

    // Auto dismiss after 4.5 seconds
    setTimeout(() => {
      if (toast.parentNode) {
        toast.style.transition = "opacity 0.3s ease, transform 0.3s ease";
        toast.style.opacity = "0";
        toast.style.transform = "translateX(50px)";
        setTimeout(() => toast.remove(), 300);
      }
    }, 4500);
  },

  /**
   * Truncate long strings with ellipsis
   */
  truncateText(str, maxLength = 100) {
    if (!str || str.length <= maxLength) return str;
    return str.substring(0, maxLength) + "...";
  }
};
