import { Component, OnInit } from '@angular/core';
import { RouterModule } from '@angular/router';
import { Router, NavigationEnd } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterModule],
  template: '<router-outlet></router-outlet>'
//   templateUrl: './app.component.html',
//   styleUrl: './app.component.scss'
})
export class AppComponent {
  title = 'drc';

  constructor(private router: Router) {}

  ngOnInit(): void {
    // ✅ Disable right-click  
    document.addEventListener('contextmenu', (event) => event.preventDefault());

    // ✅ Disable F12, Ctrl+Shift+I, Ctrl+Shift+J, Ctrl+U
    document.onkeydown = (e: KeyboardEvent): void => {
      if (
        e.key === 'F12' ||
        (e.ctrlKey && e.shiftKey && (e.key === 'I' || e.key === 'J' || e.key === 'C')) ||
        (e.ctrlKey && e.key === 'U')
      ) {
        e.preventDefault();
      }
    };

    // ✅ Optional: Detect if DevTools is open (only after login)
    setInterval(() => {
      const before = new Date().getTime();
      debugger; // triggers timing difference if DevTools open
      const after = new Date().getTime();

      // Skip alert on login route (avoid annoying alert)
      if (after - before > 100 && this.router.url !== '/login') {
        alert('⚠️ Developer Tools are open! Please close them to continue.');
      }
    }, 1500);
  }
}



// import { Component, OnInit, OnDestroy, Renderer2 } from '@angular/core';
// import { RouterModule, Router } from '@angular/router';

// @Component({
//   selector: 'app-root',
//   standalone: true,
//   imports: [RouterModule],
//   template: `<router-outlet></router-outlet>`
// })
// export class AppComponent implements OnInit, OnDestroy {
//   title = 'drc';
// private excludedRoutes: string[] = []; // no excluded routes
//   private customMenuEl?: HTMLElement;
//   private onClickOutsideHandler?: any;

//   constructor(private router: Router, private renderer: Renderer2) {}

//   ngOnInit(): void {
//     this.createCustomContextMenu();
//     document.addEventListener('contextmenu', this.onContextMenu, { passive: false });
//     this.onClickOutsideHandler = () => this.hideCustomMenu();
//     document.addEventListener('click', this.onClickOutsideHandler);
//     document.addEventListener('keydown', (e) => {
//   if (
//     e.key === 'F12' ||
//     (e.ctrlKey && e.shiftKey && (e.key === 'I' || e.key === 'J' || e.key === 'C')) ||
//     (e.ctrlKey && e.key === 'U')
//   ) {
//     e.preventDefault();
//     e.stopPropagation();
//   }
// });

//   }

//   ngOnDestroy(): void {
//     document.removeEventListener('contextmenu', this.onContextMenu);
//     document.removeEventListener('click', this.onClickOutsideHandler);
//     this.removeCustomMenu();
//   }

//   private isExcludedRoute(): boolean {
//     const url = this.router.url || window.location.pathname;
//     return this.excludedRoutes.some(r => url.startsWith(r));
//   }

//   private createCustomContextMenu(): void {
//     const menu = this.renderer.createElement('div');
//     menu.id = 'custom-context-menu';
//     Object.assign(menu.style, {
//       position: 'fixed',
//       zIndex: '999999',
//       minWidth: '180px',
//       background: '#fff',
//       boxShadow: '0 4px 14px rgba(0,0,0,0.15)',
//       border: '1px solid rgba(0,0,0,0.1)',
//       borderRadius: '6px',
//       padding: '6px 0',
//       fontFamily: 'Arial, sans-serif',
//       fontSize: '13px',
//       display: 'none'
//     });

//     const items = [
//       { label: 'Copy', action: () => document.execCommand('copy') },
//       { label: 'Paste', action: () => document.execCommand('paste') },
//       { label: 'Refresh', action: () => location.reload() },
//       { label: 'Open in new tab', action: () => window.open(window.location.href, '_blank') }
//       // 👇 Note: "Inspect" not included
//     ];

//     items.forEach(it => {
//       const el = this.renderer.createElement('div');
//       el.textContent = it.label;
//       Object.assign(el.style, {
//         padding: '8px 12px',
//         cursor: 'pointer'
//       });
//       el.addEventListener('mouseenter', () => (el.style.background = '#f3f3f3'));
//       el.addEventListener('mouseleave', () => (el.style.background = 'transparent'));
//       el.addEventListener('click', (e: MouseEvent) => {
//         e.stopPropagation();
//         this.hideCustomMenu();
//         it.action();
//       });
//       menu.appendChild(el);
//     });

//     // Optional note
//     const hint = this.renderer.createElement('div');
//     hint.textContent = 'Inspect is disabled for security reasons';
//     Object.assign(hint.style, {
//       padding: '8px 12px',
//       fontSize: '11px',
//       opacity: '0.6',
//       color: '#666',
//       borderTop: '1px solid #eee',
//       marginTop: '6px'
//     });
//     menu.appendChild(hint);

//     document.body.appendChild(menu);
//     this.customMenuEl = menu;
//   }

//   private removeCustomMenu(): void {
//     if (this.customMenuEl && this.customMenuEl.parentElement) {
//       this.customMenuEl.parentElement.removeChild(this.customMenuEl);
//       this.customMenuEl = undefined;
//     }
//   }

//   private showCustomMenu(x: number, y: number): void {
//     if (!this.customMenuEl) return;
//     const vw = window.innerWidth;
//     const vh = window.innerHeight;
//     const rect = this.customMenuEl.getBoundingClientRect();
//     let left = x, top = y;
//     if (left + rect.width > vw) left = vw - rect.width - 8;
//     if (top + rect.height > vh) top = vh - rect.height - 8;
//     Object.assign(this.customMenuEl.style, {
//       left: `${left}px`,
//       top: `${top}px`,
//       display: 'block'
//     });
//   }

//   private hideCustomMenu(): void {
//     if (this.customMenuEl) this.customMenuEl.style.display = 'none';
//   }

//   private onContextMenu = (ev: MouseEvent): void => {
//     if (this.isExcludedRoute()) return; // allow normal right-click
//     ev.preventDefault();
//     ev.stopPropagation();
//     this.showCustomMenu(ev.clientX, ev.clientY);
//   };
// }



// import { Component, OnInit, OnDestroy, Renderer2 } from '@angular/core';
// import { RouterModule } from '@angular/router';

// interface MenuItem {
//   label?: string;
//   shortcut?: string;
//   action?: () => void;
//   type?: 'separator';
// }

// @Component({
//   selector: 'app-root',
//   standalone: true,
//   imports: [RouterModule],
//   template: `<router-outlet></router-outlet>`
// })
// export class AppComponent implements OnInit, OnDestroy {
//   title = 'drc';
//   private customMenuEl?: HTMLElement;
//   private onClickOutsideHandler?: any;

//   constructor(private renderer: Renderer2) {}

//   ngOnInit(): void {
//     this.createChromeLikeMenu();
//     document.addEventListener('contextmenu', this.onContextMenu, { passive: false });
//     this.onClickOutsideHandler = () => this.hideMenu();
//     document.addEventListener('click', this.onClickOutsideHandler);

//     // Disable Inspect / DevTools shortcuts
//     document.addEventListener('keydown', (e: KeyboardEvent) => {
//       if (
//         e.key === 'F12' ||
//         (e.ctrlKey && e.shiftKey && (e.key === 'I' || e.key === 'J' || e.key === 'C')) ||
//         (e.ctrlKey && e.key === 'U')
//       ) {
//         e.preventDefault();
//         e.stopPropagation();
//       }
//     });
//   }

//   ngOnDestroy(): void {
//     document.removeEventListener('contextmenu', this.onContextMenu);
//     document.removeEventListener('click', this.onClickOutsideHandler);
//     this.removeMenu();
//   }

//   private createChromeLikeMenu(): void {
//     const menu = this.renderer.createElement('div');
//     menu.id = 'chrome-like-menu';
//     Object.assign(menu.style, {
//       position: 'fixed',
//       zIndex: '999999',
//       minWidth: '220px',
//       background: '#fff',
//       boxShadow: '0 3px 8px rgba(0,0,0,0.24)',
//       border: '1px solid #dadce0',
//       borderRadius: '8px',
//       padding: '4px 0',
//       fontFamily: 'Segoe UI, Arial, sans-serif',
//       fontSize: '13px',
//       display: 'none'
//     });

//     const items: MenuItem[] = [
//       { label: 'Back', shortcut: 'Alt+Left arrow', action: () => history.back() },
//       { label: 'Forward', shortcut: 'Alt+Right arrow', action: () => history.forward() },
//       { label: 'Reload', shortcut: 'Ctrl+R', action: () => location.reload() },
//       { type: 'separator' },
//       { label: 'Save as...', shortcut: 'Ctrl+S', action: () => document.execCommand('save') },
//       { label: 'Print...', shortcut: 'Ctrl+P', action: () => window.print() },
//       { type: 'separator' },
//       { label: 'Translate to English', action: () => alert('Translate feature disabled') },
//       { label: 'View page source', shortcut: 'Ctrl+U', action: () => alert('View Source disabled') },
//       // 👇 "Inspect" intentionally not included
//     ];

//     items.forEach((it) => {
//       if (it.type === 'separator') {
//         const sep = this.renderer.createElement('div');
//         Object.assign(sep.style, {
//           borderTop: '1px solid #e0e0e0',
//           margin: '4px 0'
//         });
//         menu.appendChild(sep);
//       } else if (it.label) {
//         const row = this.renderer.createElement('div');
//         Object.assign(row.style, {
//           display: 'flex',
//           justifyContent: 'space-between',
//           alignItems: 'center',
//           padding: '6px 14px',
//           cursor: 'default'
//         });

//         const text = this.renderer.createElement('span');
//         text.textContent = it.label;

//         const shortcut = this.renderer.createElement('span');
//         shortcut.textContent = it.shortcut || '';
//         shortcut.style.opacity = '0.6';

//         row.appendChild(text);
//         row.appendChild(shortcut);

//         row.addEventListener('mouseenter', () => (row.style.background = '#e8f0fe'));
//         row.addEventListener('mouseleave', () => (row.style.background = 'transparent'));
//         row.addEventListener('click', (e: MouseEvent) => {
//           e.stopPropagation();
//           this.hideMenu();
//           it.action?.();
//         });

//         menu.appendChild(row);
//       }
//     });

//     document.body.appendChild(menu);
//     this.customMenuEl = menu;
//   }

//   private showMenu(x: number, y: number): void {
//     if (!this.customMenuEl) return;
//     const vw = window.innerWidth;
//     const vh = window.innerHeight;
//     const rect = this.customMenuEl.getBoundingClientRect();
//     let left = x, top = y;
//     if (left + rect.width > vw) left = vw - rect.width - 8;
//     if (top + rect.height > vh) top = vh - rect.height - 8;
//     Object.assign(this.customMenuEl.style, {
//       left: `${left}px`,
//       top: `${top}px`,
//       display: 'block'
//     });
//   }

//   private hideMenu(): void {
//     if (this.customMenuEl) this.customMenuEl.style.display = 'none';
//   }

//   private removeMenu(): void {
//     if (this.customMenuEl?.parentElement) {
//       this.customMenuEl.parentElement.removeChild(this.customMenuEl);
//       this.customMenuEl = undefined;
//     }
//   }

//   private onContextMenu = (ev: MouseEvent): void => {
//     ev.preventDefault();
//     ev.stopPropagation();
//     this.showMenu(ev.clientX, ev.clientY);
//   };
// }
