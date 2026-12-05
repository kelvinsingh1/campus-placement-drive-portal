/**
 * Campus Placement Management Portal - Shared Layout Component
 * Manages the responsive sidebar, sticky topbar, live notifications bell, and quick role switching.
 */

window.LayoutComponent = {
  /**
   * Initializes the common layout elements for portals
   * @param {string} activePortal - 'student' or 'coordinator'
   * @param {string} initialView - The default active navigation item
   * @param {function} onViewChange - Callback invoked when a navigation link is clicked
   */
  init(activePortal, initialView, onViewChange) {
    this.activePortal = activePortal;
    this.currentView = initialView;
    this.onViewChange = onViewChange;

    this.bindSidebarEvents();
    this.bindTopbarEvents();
    this.updateNotificationBell();
    this.setActiveNav(initialView);
  },

  bindSidebarEvents() {
    const navItems = document.querySelectorAll(".sidebar-item[data-view]");
    navItems.forEach(item => {
      item.addEventListener("click", (e) => {
        e.preventDefault();
        const view = item.getAttribute("data-view");
        this.navigateTo(view);

        // Auto close mobile drawer if open
        const sidebar = document.querySelector(".app-sidebar");
        const backdrop = document.querySelector(".sidebar-backdrop");
        if (sidebar && sidebar.classList.contains("show")) {
          sidebar.classList.remove("show");
          if (backdrop) backdrop.classList.remove("show");
        }
      });
    });

    // Mobile sidebar toggle button
    const mobileToggle = document.getElementById("mobileSidebarToggle");
    const sidebar = document.querySelector(".app-sidebar");
    const backdrop = document.querySelector(".sidebar-backdrop");

    if (mobileToggle && sidebar) {
      mobileToggle.addEventListener("click", () => {
        sidebar.classList.toggle("show");
        if (backdrop) backdrop.classList.toggle("show");
      });
    }

    if (backdrop && sidebar) {
      backdrop.addEventListener("click", () => {
        sidebar.classList.remove("show");
        backdrop.classList.remove("show");
      });
    }

    // Role switcher link in sidebar
    const switchRoleBtn = document.getElementById("sidebarSwitchRole");
    if (switchRoleBtn) {
      switchRoleBtn.addEventListener("click", (e) => {
        e.preventDefault();
        const target = this.activePortal === 'student' ? 'coordinator' : 'student';
        window.AuthManager.switchRole(target, '../');
      });
    }
/*
s = "kelvin singh"
print
 */

    // Logout button in sidebar
    const logoutBtn = document.getElementById("sidebarLogout");
    if (logoutBtn) {
      logoutBtn.addEventListener("click", (e) => {
        e.preventDefault();
        window.AuthManager.logout('../');
      });
    }
  },

  bindTopbarEvents() {
    // Notifications Dropdown button
    const notifBtn = document.getElementById("topbarNotifBtn");
    if (notifBtn) {
      notifBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        this.toggleNotificationsPanel();
      });
    }

    // Close notifications when clicking outside
    document.addEventListener("click", (e) => {
      const panel = document.getElementById("notifDropdownPanel");
      const notifBtn = document.getElementById("topbarNotifBtn");
      if (panel && panel.classList.contains("show")) {
        if (!panel.contains(e.target) && (!notifBtn || !notifBtn.contains(e.target))) {
          panel.classList.remove("show");
        }
      }
    });
  },

  navigateTo(view) {
    this.currentView = view;
    this.setActiveNav(view);
    if (typeof this.onViewChange === 'function') {
      this.onViewChange(view);
    }
    // Update browser URL hash without scrolling
    history.replaceState(null, null, `#${view}`);
  },

  setActiveNav(view) {
    const navItems = document.querySelectorAll(".sidebar-item[data-view]");
    navItems.forEach(item => {
      if (item.getAttribute("data-view") === view) {
        item.classList.add("active");
      } else {
        item.classList.remove("active");
      }
    });

    // Also update page title in topbar
    const topbarPageTitle = document.getElementById("topbarCurrentPage");
    if (topbarPageTitle) {
      const activeItem = document.querySelector(`.sidebar-item[data-view="${view}"]`);
      if (activeItem) {
        const text = activeItem.querySelector("span") ? activeItem.querySelector("span").textContent : view;
        topbarPageTitle.textContent = text;
      }
    }
  },

  updateNotificationBell() {
    const user = window.AuthManager.getCurrentUser();
    if (!user) return;

    const notifCountBadge = document.getElementById("notifCountBadge");
    const unreadCount = window.StorageEngine.getUnreadCount(user.id);

    if (notifCountBadge) {
      if (unreadCount > 0) {
        notifCountBadge.textContent = unreadCount > 9 ? "9+" : unreadCount;
        notifCountBadge.style.display = "flex";
      } else {
        notifCountBadge.style.display = "none";
      }
    }
  },

  toggleNotificationsPanel() {
    let panel = document.getElementById("notifDropdownPanel");
    if (!panel) return;

    panel.classList.toggle("show");
    if (panel.classList.contains("show")) {
      this.renderNotificationDropdownList();
    }
  },

  renderNotificationDropdownList() {
    const user = window.AuthManager.getCurrentUser();
    const listContainer = document.getElementById("notifDropdownList");
    if (!user || !listContainer) return;

    const notifications = window.StorageEngine.getNotifications(user.id).slice(0, 5);

    if (notifications.length === 0) {
      listContainer.innerHTML = `
        <div class="p-3 text-center text-secondary small">
          <i class="bi bi-bell-slash fs-4 d-block mb-1 text-muted"></i>
          No notifications yet.
        </div>
      `;
      return;
    }

    listContainer.innerHTML = notifications.map(n => `
      <div class="p-3 border-bottom notif-item ${n.read ? 'bg-white' : 'bg-light'} cursor-pointer" onclick="LayoutComponent.handleNotifClick('${n.id}')">
        <div class="d-flex align-items-start gap-2">
          <i class="bi ${n.type === 'status_update' ? 'bi-check-circle-fill text-success' : n.type === 'deadline' ? 'bi-clock-fill text-danger' : 'bi-bell-fill text-accent'} mt-1"></i>
          <div class="flex-grow-1">
            <div class="fw-semibold text-main small ${n.read ? '' : 'text-primary'}">${n.title}</div>
            <div class="text-secondary small" style="font-size: 0.78rem;">${n.message}</div>
            <div class="text-muted small mt-1" style="font-size: 0.7rem;">${window.AppUtils.formatRelativeTime(n.timestamp)}</div>
          </div>
          ${!n.read ? '<span class="badge bg-primary rounded-pill" style="width: 7px; height: 7px; padding: 0;"></span>' : ''}
        </div>
      </div>
    `).join("");
  },

  handleNotifClick(notifId) {
    window.StorageEngine.markNotificationAsRead(notifId);
    this.updateNotificationBell();
    const panel = document.getElementById("notifDropdownPanel");
    if (panel) panel.classList.remove("show");

    // Navigate to notifications view
    this.navigateTo("notifications");
  }
};
