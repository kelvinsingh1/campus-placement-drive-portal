/**
 * Campus Placement Management Portal - Storage Engine
 * Clean, safe CRUD abstraction on top of browser localStorage.
 */

const STORAGE_KEYS = {
  INITIALIZED: 'placement_initialized_v1',
  CURRENT_USER: 'placement_current_user',
  STUDENTS: 'placement_students',
  COORDINATORS: 'placement_coordinators',
  DRIVES: 'placement_drives',
  APPLICATIONS: 'placement_applications',
  BOOKMARKS: 'placement_bookmarks',
  EVENTS: 'placement_events',
  NOTIFICATIONS: 'placement_notifications'
};

window.StorageEngine = {
  /**
   * Initializes the storage with seed data if not previously initialized.
   */
  init(forceReset = false) {
    if (!localStorage.getItem(STORAGE_KEYS.INITIALIZED) || forceReset) {
      if (!window.SEED_DATA) {
        console.error("Seed data not loaded!");
        return;
      }
      
      localStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(window.SEED_DATA.students));
      localStorage.setItem(STORAGE_KEYS.COORDINATORS, JSON.stringify(window.SEED_DATA.coordinators));
      localStorage.setItem(STORAGE_KEYS.DRIVES, JSON.stringify(window.SEED_DATA.drives));
      localStorage.setItem(STORAGE_KEYS.APPLICATIONS, JSON.stringify(window.SEED_DATA.applications));
      localStorage.setItem(STORAGE_KEYS.BOOKMARKS, JSON.stringify(window.SEED_DATA.bookmarks));
      localStorage.setItem(STORAGE_KEYS.EVENTS, JSON.stringify(window.SEED_DATA.events));
      localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(window.SEED_DATA.notifications));
      
      // Default initial session: Student Aarav Sharma
      if (!localStorage.getItem(STORAGE_KEYS.CURRENT_USER) || forceReset) {
        const defaultStudent = window.SEED_DATA.students[0];
        localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify({
          id: defaultStudent.id,
          name: defaultStudent.name,
          email: defaultStudent.email,
          role: "student"
        }));
      }

      localStorage.setItem(STORAGE_KEYS.INITIALIZED, "true");
      console.log("StorageEngine: Sample database successfully initialized in localStorage.");
    }
  },

  // Generic JSON Get/Set helpers
  getJSON(key, defaultValue = []) {
    try {
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : defaultValue;
    } catch (err) {
      console.error(`Error reading ${key} from localStorage`, err);
      return defaultValue;
    }
  },

  setJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (err) {
      console.error(`Error writing ${key} to localStorage`, err);
      return false;
    }
  },

  /* ================= STUDENT OPERATIONS ================= */
  getStudents() {
    return this.getJSON(STORAGE_KEYS.STUDENTS, []);
  },

  getStudentById(id) {
    const students = this.getStudents();
    return students.find(s => s.id === id) || null;
  },

  updateStudent(id, updatedFields) {
    const students = this.getStudents();
    const index = students.findIndex(s => s.id === id);
    if (index === -1) return false;

    // Strict validation: CGPA between 0 and 10
    if (updatedFields.cgpa !== undefined) {
      const cgpaNum = parseFloat(updatedFields.cgpa);
      if (isNaN(cgpaNum) || cgpaNum < 0 || cgpaNum > 10) {
        throw new Error("CGPA must be a valid number between 0.00 and 10.00");
      }
      updatedFields.cgpa = Number(cgpaNum.toFixed(2));
    }

    students[index] = { ...students[index], ...updatedFields };
    this.setJSON(STORAGE_KEYS.STUDENTS, students);

    // Update session if editing current student
    const currentUser = this.getCurrentUser();
    if (currentUser && currentUser.id === id) {
      if (updatedFields.name) currentUser.name = updatedFields.name;
      if (updatedFields.email) currentUser.email = updatedFields.email;
      this.setCurrentUser(currentUser);
    }

    return students[index];
  },

  /* ================= COORDINATOR OPERATIONS ================= */
  getCoordinators() {
    return this.getJSON(STORAGE_KEYS.COORDINATORS, []);
  },

  getCoordinatorById(id) {
    const coords = this.getCoordinators();
    return coords.find(c => c.id === id) || null;
  },

  /* ================= PLACEMENT DRIVES OPERATIONS ================= */
  getDrives() {
    return this.getJSON(STORAGE_KEYS.DRIVES, []);
  },

  getDriveById(id) {
    const drives = this.getDrives();
    return drives.find(d => d.id === id) || null;
  },

  saveDrive(driveData) {
    const drives = this.getDrives();
    if (!driveData.id) {
      // Create new drive
      driveData.id = "DRIVE_" + Date.now().toString(36).toUpperCase();
      driveData.createdAt = new Date().toISOString();
      if (!driveData.status) driveData.status = "Published";
      drives.unshift(driveData);
    } else {
      // Edit existing drive
      const index = drives.findIndex(d => d.id === driveData.id);
      if (index !== -1) {
        drives[index] = { ...drives[index], ...driveData };
      } else {
        drives.unshift(driveData);
      }
    }
    this.setJSON(STORAGE_KEYS.DRIVES, drives);

    // If new drive is published, create notification for all students
    if (driveData.status === "Published") {
      this.broadcastNotification({
        title: "New Placement Drive: " + driveData.companyName,
        message: `${driveData.companyName} is hiring for ${driveData.jobTitle} (${driveData.ctc}). Apply before deadline.`,
        type: "new_drive",
        relatedDriveId: driveData.id
      });
    }

    return driveData;
  },

  updateDriveStatus(driveId, newStatus) {
    const drives = this.getDrives();
    const drive = drives.find(d => d.id === driveId);
    if (!drive) return false;
    drive.status = newStatus;
    this.setJSON(STORAGE_KEYS.DRIVES, drives);
    return true;
  },

  /* ================= APPLICATIONS & AUDIT HISTORY ================= */
  getApplications() {
    return this.getJSON(STORAGE_KEYS.APPLICATIONS, []);
  },

  getApplicationById(id) {
    const apps = this.getApplications();
    return apps.find(a => a.id === id) || null;
  },

  getApplicationsByStudent(studentId) {
    const apps = this.getApplications();
    return apps.filter(a => a.studentId === studentId);
  },

  getApplicationsByDrive(driveId) {
    const apps = this.getApplications();
    return apps.filter(a => a.driveId === driveId);
  },

  /**
   * Applies student to a drive with strict business rule checks.
   */
  createApplication(studentId, driveId) {
    const drives = this.getDrives();
    const drive = drives.find(d => d.id === driveId);
    if (!drive) throw new Error("Drive does not exist.");

    // Rule: Closed or expired drives cannot accept applications
    const isClosed = drive.status === "Closed" || drive.status === "Archived";
    const isPastDeadline = new Date(drive.deadline) < new Date();
    if (isClosed || isPastDeadline) {
      throw new Error("This placement drive is closed or the deadline has expired.");
    }

    // Rule: Duplicate applications forbidden
    const apps = this.getApplications();
    const alreadyApplied = apps.some(a => a.studentId === studentId && a.driveId === driveId);
    if (alreadyApplied) {
      throw new Error("You have already submitted an application for this drive.");
    }

    // Rule: Student eligibility check
    const student = this.getStudentById(studentId);
    if (!student) throw new Error("Student profile not found.");

    if (student.cgpa < drive.minCgpa) {
      throw new Error(`Ineligible: Minimum CGPA required is ${drive.minCgpa}, but your CGPA is ${student.cgpa}.`);
    }

    if (!drive.allowedBranches.includes(student.branch)) {
      throw new Error(`Ineligible: Your branch (${student.branch}) is not eligible for this drive.`);
    }

    if (Number(student.graduationYear) !== Number(drive.graduationYear)) {
      throw new Error(`Ineligible: This drive is only open to the Class of ${drive.graduationYear}.`);
    }

    // Create the application with initial timeline
    const nowISO = new Date().toISOString();
    const newApp = {
      id: "APP_" + Date.now().toString(36).toUpperCase(),
      driveId: drive.id,
      studentId: student.id,
      appliedDate: nowISO,
      currentStatus: "Applied",
      timeline: [
        {
          status: "Applied",
          timestamp: nowISO,
          remarks: "Application submitted successfully by student.",
          updatedBy: "Student"
        }
      ]
    };

    apps.unshift(newApp);
    this.setJSON(STORAGE_KEYS.APPLICATIONS, apps);

    // Send notification to student
    this.addNotification({
      userId: student.id,
      title: "Application Submitted",
      message: `Your application for ${drive.companyName} (${drive.jobTitle}) was submitted successfully.`,
      type: "status_update",
      relatedDriveId: drive.id
    });

    return newApp;
  },

  /**
   * Only coordinators can change application status.
   * Preserves full timeline history.
   */
  updateApplicationStatus(applicationId, newStatus, remarks, coordinatorName = "Placement Cell") {
    const apps = this.getApplications();
    const app = apps.find(a => a.id === applicationId);
    if (!app) throw new Error("Application not found.");

    const nowISO = new Date().toISOString();
    app.currentStatus = newStatus;
    
    // Append to immutable history
    app.timeline.push({
      status: newStatus,
      timestamp: nowISO,
      remarks: remarks || `Status transitioned to ${newStatus}.`,
      updatedBy: coordinatorName
    });

    this.setJSON(STORAGE_KEYS.APPLICATIONS, apps);

    // Trigger notification to student
    const drive = this.getDriveById(app.driveId);
    const companyTitle = drive ? drive.companyName : "Recruiter";
    
    this.addNotification({
      userId: app.studentId,
      title: `Application Update: ${newStatus}`,
      message: `Your application status for ${companyTitle} has been updated to "${newStatus}". Remarks: ${remarks || 'None'}`,
      type: "status_update",
      relatedDriveId: app.driveId
    });

    return app;
  },

  /* ================= BOOKMARKS (Separate from Applications) ================= */
  getBookmarks(studentId) {
    const bookmarks = this.getJSON(STORAGE_KEYS.BOOKMARKS, []);
    return bookmarks.filter(b => b.studentId === studentId);
  },

  isBookmarked(studentId, driveId) {
    const bookmarks = this.getJSON(STORAGE_KEYS.BOOKMARKS, []);
    return bookmarks.some(b => b.studentId === studentId && b.driveId === driveId);
  },

  toggleBookmark(studentId, driveId) {
    let bookmarks = this.getJSON(STORAGE_KEYS.BOOKMARKS, []);
    const exists = bookmarks.some(b => b.studentId === studentId && b.driveId === driveId);

    if (exists) {
      bookmarks = bookmarks.filter(b => !(b.studentId === studentId && b.driveId === driveId));
    } else {
      bookmarks.push({
        studentId,
        driveId,
        savedAt: new Date().toISOString()
      });
    }

    this.setJSON(STORAGE_KEYS.BOOKMARKS, bookmarks);
    return !exists; // returns true if now bookmarked, false if removed
  },

  /* ================= NOTIFICATIONS ================= */
  getNotifications(userId) {
    const notifs = this.getJSON(STORAGE_KEYS.NOTIFICATIONS, []);
    return notifs.filter(n => n.userId === userId);
  },

  getUnreadCount(userId) {
    return this.getNotifications(userId).filter(n => !n.read).length;
  },

  markNotificationAsRead(notifId) {
    const notifs = this.getJSON(STORAGE_KEYS.NOTIFICATIONS, []);
    const notif = notifs.find(n => n.id === notifId);
    if (notif) {
      notif.read = true;
      this.setJSON(STORAGE_KEYS.NOTIFICATIONS, notifs);
    }
  },

  markAllNotificationsAsRead(userId) {
    const notifs = this.getJSON(STORAGE_KEYS.NOTIFICATIONS, []);
    notifs.forEach(n => {
      if (n.userId === userId) n.read = true;
    });
    this.setJSON(STORAGE_KEYS.NOTIFICATIONS, notifs);
  },

  addNotification(notifData) {
    const notifs = this.getJSON(STORAGE_KEYS.NOTIFICATIONS, []);
    const newNotif = {
      id: "NOTIF_" + Date.now().toString(36).toUpperCase() + Math.random().toString(36).substring(2, 5),
      read: false,
      timestamp: new Date().toISOString(),
      ...notifData
    };
    notifs.unshift(newNotif);
    this.setJSON(STORAGE_KEYS.NOTIFICATIONS, notifs);
    return newNotif;
  },

  broadcastNotification(notifData) {
    const students = this.getStudents();
    students.forEach(s => {
      this.addNotification({
        ...notifData,
        userId: s.id
      });
    });
  },

  /* ================= CALENDAR EVENTS ================= */
  getEvents() {
    return this.getJSON(STORAGE_KEYS.EVENTS, []);
  },

  addEvent(eventData) {
    const events = this.getEvents();
    const newEvent = {
      id: "EVT_" + Date.now().toString(36).toUpperCase(),
      ...eventData
    };
    events.push(newEvent);
    this.setJSON(STORAGE_KEYS.EVENTS, events);
    return newEvent;
  },

  /* ================= SESSION / AUTH HELPERS ================= */
  getCurrentUser() {
    return this.getJSON(STORAGE_KEYS.CURRENT_USER, null);
  },

  setCurrentUser(user) {
    this.setJSON(STORAGE_KEYS.CURRENT_USER, user);
  },

  clearSession() {
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
  },

  resetDemoData() {
    this.init(true);
    console.log("StorageEngine: Reset to pristine seed data.");
  }
};

// Auto-run initialization
window.StorageEngine.init();
