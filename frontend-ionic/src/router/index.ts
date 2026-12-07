import { createRouter, createWebHistory } from '@ionic/vue-router';
import type { RouteRecordRaw } from 'vue-router';

import { useSessionStore } from '@/stores/session';
import LoginPage from '../pages/LoginPage.vue';
import TeacherDetailPage from '../pages/TeacherDetailPage.vue';
import TeacherFormPage from '../pages/TeacherFormPage.vue';
import TeacherListPage from '../pages/TeacherListPage.vue';

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    redirect: '/teachers'
  },
  {
    path: '/teachers',
    name: 'TeacherList',
    component: TeacherListPage
  },
  {
    path: '/teachers/new',
    name: 'TeacherCreate',
    component: TeacherFormPage,
    props: { mode: 'create' },
    meta: { requiresAuth: true }
  },
  {
    path: '/teachers/:id',
    name: 'TeacherDetail',
    component: TeacherDetailPage
  },
  {
    path: '/teachers/:id/edit',
    name: 'TeacherEdit',
    component: TeacherFormPage,
    props: { mode: 'edit' },
    meta: { requiresAuth: true }
  },
  {
    path: '/home',
    redirect: '/teachers'
  },
  {
    path: '/login',
    name: 'Login',
    component: LoginPage
  }
];

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes
});

router.beforeEach((to, _from, next) => {
  const sessionStore = useSessionStore();
  if (to.meta && to.meta.requiresAuth && !sessionStore.isAuthenticated) {
    return next({
      path: '/login',
      query: { redirect: to.fullPath }
    });
  }
  next();
});

export default router;
