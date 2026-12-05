/**
 * Campus Placement Management Portal - Authentication & Session Manager
 * Provides simulated role-based access control, route guards, and quick role switching.
 */

window.AuthManager = {
  getCurrentUser() {
    return window.StorageEngine.getCurrentUser();
  },

  isLoggedIn() {
    return !!this.getCurrentUser();
  },

  isStudent() {
    const user = this.getCurrentUser();
    return user && user.role === 'student';
  },

  isCoordinator() {
    const user = this.getCurrentUser();
    return user && user.role === 'coordinator';
  },

  /**
   * Log in as a specific student or coordinator from demo selector
   */
  login(userId, role, redirectTo = null) {
    let sessionUser = null;

    if (role === 'student') {
      const student = window.StorageEngine.getStudentById(userId);
      if (!student) throw new Error("Student record not found.");
      sessionUser = {
        id: student.id,
        name: student.name,
        email: student.email,
        studentId: student.studentId,
        branch: student.branch,
        graduationYear: student.graduationYear,
        cgpa: student.cgpa,
        role: 'student'
      };
      if (!redirectTo) redirectTo = 'student/index.html';
    } else if (role === 'coordinator') {
      const coord = window.StorageEngine.getCoordinatorById(userId);
      if (!coord) throw new Error("Coordinator record not found.");
      sessionUser = {
        id: coord.id,
        name: coord.name,
        email: coord.email,
        designation: coord.designation,
        role: 'coordinator'
      };
      if (!redirectTo) redirectTo = 'coordinator/index.html';
    } else {
      throw new Error("Invalid role specified.");
    }

    window.StorageEngine.setCurrentUser(sessionUser);

    if (redirectTo) {
      window.location.href = redirectTo;
    }

    return sessionUser;
  },

  /**
   * Clears session and redirects to login
   */
  logout(relativePrefix = "") {
    window.StorageEngine.clearSession();
    window.location.href = relativePrefix + "login.html";
  },

  /**
   * Page guard: Enforces role requirements on protected pages
   */
  requireAuth(expectedRole, relativePrefix = "") {
    const user = this.getCurrentUser();
    if (!user) {
      window.location.href = relativePrefix + "login.html";
      return false;
    }

    if (expectedRole && user.role !== expectedRole) {
      // Redirect to appropriate portal based on actual role
      if (user.role === 'student') {
        window.location.href = relativePrefix + "student/index.html";
      } else if (user.role === 'coordinator') {
        window.location.href = relativePrefix + "coordinator/index.html";
      } else {
        window.location.href = relativePrefix + "login.html";
      }
      return false;
    }

    return true;
  },

  /**
   * Quick role switcher for testing & grading convenience
   */
  switchRole(targetRole, relativePrefix = "") {
    if (targetRole === 'student') {
      const firstStudent = window.StorageEngine.getStudents()[0];
      this.login(firstStudent.id, 'student', relativePrefix + 'student/index.html');
    } else if (targetRole === 'coordinator') {
      const firstCoord = window.StorageEngine.getCoordinators()[0];
      this.login(firstCoord.id, 'coordinator', relativePrefix + 'coordinator/index.html');
    }
  }
};
