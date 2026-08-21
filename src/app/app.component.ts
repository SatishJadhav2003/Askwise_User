import { Component, OnInit, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { HealthService } from './core/health.service';
import { SidebarComponent } from './layout/sidebar.component';
import { TooltipComponent } from './layout/tooltip.component';
import { TopbarComponent } from './layout/topbar.component';

/** The application shell: a sidebar, a topbar, and whatever the route puts
 *  between them. */
@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, SidebarComponent, TopbarComponent, TooltipComponent],
  template: `
    <div class="flex h-screen overflow-hidden bg-canvas">
      <app-sidebar />

      <div class="flex min-w-0 flex-1 flex-col">
        <app-topbar />
        <main class="min-h-0 flex-1">
          <router-outlet />
        </main>
      </div>

      <app-tooltip />
    </div>
  `,
})
export class AppComponent implements OnInit {
  private readonly health = inject(HealthService);

  ngOnInit(): void {
    void this.health.load();
  }
}
