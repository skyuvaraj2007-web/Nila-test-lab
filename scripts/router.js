/**
 * Nila TestLab — Single Page Application Hash Router
 * Manages clean navigation transitions across all 9 workbench screens.
 */

class NilaRouter {
  constructor() {
    this.routes = {
      'dashboard': { label: 'Dashboard', title: 'Dashboard - Nila TestLab' },
      'lab-exercise': { label: 'Lab Exercise Input', title: 'Lab Exercise - Nila TestLab' },
      'question-analysis': { label: 'Question Analysis', title: 'Question Analysis - Nila TestLab' },
      'test-case-generator': { label: 'Test Case Generator', title: 'Test Case Generator - Nila TestLab' },
      'test-case-viewer': { label: 'Test Case Viewer', title: 'Test Case Viewer - Nila TestLab' },
      'code-playground': { label: 'Code Playground', title: 'Code Playground - Nila TestLab' },
      'test-execution': { label: 'Test Execution', title: 'Test Execution - Nila TestLab' },
      'history': { label: 'Local History', title: 'History - Nila TestLab' },
      'about': { label: 'About Nila TestLab', title: 'About - Nila TestLab' }
    };

    this.currentRoute = 'dashboard';
    window.addEventListener('hashchange', () => this.handleRoute());
  }

  init() {
    this.handleRoute();
  }

  handleRoute() {
    let hash = window.location.hash.replace(/^#\/?/, '').trim();
    if (!hash || !this.routes[hash]) {
      hash = 'dashboard';
    }

    this.currentRoute = hash;
    const config = this.routes[hash];

    // 1. Update Document Title
    document.title = config.title;

    // 2. Update Header Breadcrumb
    const breadcrumbLabel = document.getElementById('header-breadcrumb-label');
    if (breadcrumbLabel) {
      breadcrumbLabel.textContent = config.label;
    }

    // 3. Update Sidebar Nav Links
    const navLinks = document.querySelectorAll('aside nav a[data-path]');
    navLinks.forEach(link => {
      const path = link.getAttribute('data-path');
      if (path === hash) {
        link.className = 'flex items-center px-space-sm py-2 transition-colors truncate bg-surface-container text-primary font-semibold rounded';
        link.setAttribute('aria-current', 'page');
      } else {
        link.className = 'flex items-center px-space-sm py-2 rounded text-on-surface-variant font-label-md text-label-md hover:bg-surface-container-low hover:text-on-surface transition-colors truncate';
        link.removeAttribute('aria-current');
      }
    });

    // 4. Switch Screen Views
    const views = document.querySelectorAll('.screen-view');
    views.forEach(view => {
      if (view.id === `view-${hash}`) {
        view.classList.add('active');
      } else {
        view.classList.remove('active');
      }
    });

    // 5. Scroll to Top
    window.scrollTo({ top: 0, behavior: 'instant' });

    // 6. Notify View hooks
    if (window.app && typeof window.app.onRouteChanged === 'function') {
      window.app.onRouteChanged(hash);
    }
  }

  navigate(path) {
    window.location.hash = `#${path}`;
  }
}

// Global router instance
window.router = new NilaRouter();

