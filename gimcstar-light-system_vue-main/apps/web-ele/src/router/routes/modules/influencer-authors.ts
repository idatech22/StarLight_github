import type { RouteRecordRaw } from 'vue-router';

import { $t } from '#/locales';

const routes: RouteRecordRaw[] = [
  {
    name: 'InfluencerAuthors',
    path: '/influencer-authors',
    component: () => import('#/views/influencer-authors/index.vue'),
    meta: {
      icon: 'lucide:users',
      order: 4,
      title: $t('page.influencerAuthors.title'),
      // 权限控制
      requiresAuth: true,
      permissions: ['influencer:view'],
    },
  },
  {
    name: 'InfluencerManagement',
    path: '/influencer-management',
    component: () => import('#/views/influencer-authors/management.vue'),
    meta: {
      icon: 'lucide:user-cog',
      order: 5,
      title: $t('page.influencerManagement.title'),
      // 权限控制
      requiresAuth: true,
      permissions: ['influencer:manage'],
    },
  },
];

export default routes;