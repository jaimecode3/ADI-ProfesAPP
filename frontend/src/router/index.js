import { createRouter, createWebHistory, createMemoryHistory } from 'vue-router';
import { useSessionStore } from '@/stores/session';

import TeacherListView from '@/views/TeacherListView.vue';
import TeacherDetailView from '@/views/TeacherDetailView.vue';
import TeacherCreateView from '@/views/TeacherCreateView.vue';
import TeacherEditView from '@/views/TeacherEditView.vue';
import MyBookingsView from '@/views/MyBookingsView.vue';
import LoginView from '@/views/LoginView.vue';
import NotFoundView from '@/views/NotFoundView.vue';

export const routes = [
  {
    path: '/',
    name: 'teacher-list',
    component: TeacherListView
  },
  {
    path: '/teachers/:id',
    name: 'teacher-detail',
    component: TeacherDetailView,
    props: true
  },
  {
    path: '/teachers/new',
    name: 'teacher-create',
    component: TeacherCreateView,
    meta: { requiresAuth: true }
  },
  {
    path: '/teachers/:id/edit',
    name: 'teacher-edit',
    component: TeacherEditView,
    props: true,
    meta: { requiresAuth: true }
  },
  {
    path: '/reservas',
    name: 'my-bookings',
    component: MyBookingsView,
    meta: { requiresAuth: true }
  },
  {
    path: '/login',
    name: 'login',
    component: LoginView
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: NotFoundView
  }
];

export function createAppRouter(history = null) {
  const routerHistory = history || (typeof window !== 'undefined' ? createWebHistory() : createMemoryHistory());
  const router = createRouter({
    history: routerHistory,
    routes
  });

  router.beforeEach((to, from, next) => {
    const sessionStore = useSessionStore();
    if (to.meta && to.meta.requiresAuth && !sessionStore.isAuthenticated) {
      return next({
        path: '/login',
        query: { redirect: to.fullPath }
      });
    }
    next();
  });

  return router;
}

const router = createAppRouter();
export default router;
