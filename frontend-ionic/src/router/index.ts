import { createRouter, createWebHistory } from '@ionic/vue-router';
import type { RouteRecordRaw } from 'vue-router';

import LoginPage from '../pages/LoginPage.vue';
import MyBookingsPage from '../pages/MyBookingsPage.vue';
import TabsPage from '../pages/TabsPage.vue';
import TeacherDetailPage from '../pages/TeacherDetailPage.vue';
import TeacherFormPage from '../pages/TeacherFormPage.vue';
import TeacherListPage from '../pages/TeacherListPage.vue';

import { useSessionStore } from '@/stores/session';

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    redirect: '/tabs/teachers',
  },
  {
    path: '/tabs',
    component: TabsPage,
    children: [
      {
        path: '',
        redirect: '/tabs/teachers',
      },
      {
        path: 'teachers',
        name: 'TeacherList',
        component: TeacherListPage,
      },
      {
        path: 'teachers/new',
        name: 'TeacherCreate',
        component: TeacherFormPage,
        props: { mode: 'create' },
        meta: { requiresAuth: true },
      },
      {
        path: 'teachers/:id',
        name: 'TeacherDetail',
        component: TeacherDetailPage,
      },
      {
        path: 'teachers/:id/edit',
        name: 'TeacherEdit',
        component: TeacherFormPage,
        props: { mode: 'edit' },
        meta: { requiresAuth: true },
      },
      {
        path: 'reservas',
        name: 'MyBookings',
        component: MyBookingsPage,
        meta: { requiresAuth: true },
      },
      {
        path: 'reservas/profesor/:id',
        name: 'TeacherDetailFromBooking',
        component: TeacherDetailPage,
      },
    ],
  },
  {
    path: '/home',
    redirect: '/tabs/teachers',
  },
  {
    path: '/login',
    name: 'Login',
    component: LoginPage,
  },
];

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
});

router.beforeEach((to) => {
  const sessionStore = useSessionStore();
  if (to.meta && to.meta.requiresAuth && !sessionStore.isAuthenticated) {
    return {
      path: '/login',
      query: { redirect: to.fullPath },
    };
  }
  return true;
});

export default router;
