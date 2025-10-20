import { RoutesService, eLayoutType } from '@abp/ng.core';
import { inject, provideAppInitializer } from '@angular/core';

export const APP_ROUTE_PROVIDER = [
  provideAppInitializer(() => {
    configureRoutes();
  }),
];

function configureRoutes() {
  const routes = inject(RoutesService);
  routes.add([
      {
        path: '/',
        name: '::Menu:Home',
        iconClass: 'fas fa-home',
        order: 1,
        layout: eLayoutType.application,
      },
      {
        path: '/dashboards',
        name: '::Menu:Dashboard',
        iconClass: 'fas fa-home',
        order: 1,
        layout: eLayoutType.application,
      },
      {
        path: '/students',
        name: '::Menu:Students',
        iconClass: 'fas fa-user-graduate',
        order: 2,
        layout: eLayoutType.application,
      },
      {
        path: '/staffs',
        name: '::Menu:Staffs',
        iconClass: 'fas fa-user-graduate',
        order: 2,
        layout: eLayoutType.application,
      },
      {
        path: '/subjects',
        name: '::Menu:Subjects',
        iconClass: 'fas fa-user-graduate',
        order: 3,
        layout: eLayoutType.application,
      },
  ]);
}
