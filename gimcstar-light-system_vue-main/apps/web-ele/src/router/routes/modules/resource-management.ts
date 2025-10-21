import type { RouteRecordRaw } from 'vue-router';

import { BasicLayout } from '#/layouts';
import { $t } from '#/locales';

const routes: RouteRecordRaw[] = [
  {
    component: BasicLayout,
    meta: {
      authority: ['resource:access'],
      icon: 'lucide:users',
      order: 600,
      title: '资源管理',
    },
    name: 'ResourceManagement',
    path: '/resource-management',
    children: [
      // #region
      // {
      //   name: 'InfluencerManagement',
      //   path: '/resource-management/influencer-management',
      //   component: () => import('#/views/resource-management/influencer-management/index.vue'),
      //   meta: {
      //     affixTab: false,
      //     icon: 'lucide:user',
      //     title: '达人管理',
      //     authority: ['resource:influencer:view'],
      //     requiresAuth: true,
      //     permissions: ['resource:influencer:view'],
      //   },
      // },
      // #endregion
      {
        name: 'InfluencerEvaluation',
        path: '/resource-management/influencer-evaluation',
        component: () => import('#/views/resource-management/influencer-evaluation/index.vue'),
        meta: {
          affixTab: false,
          icon: 'lucide:star',
          title: '达人评价',
          authority: ['resource:influencer:evaluation:view'],
          requiresAuth: true,
          permissions: ['resource:influencer:evaluation:view'],
        },
      },
    ],
  },
];

export default routes;