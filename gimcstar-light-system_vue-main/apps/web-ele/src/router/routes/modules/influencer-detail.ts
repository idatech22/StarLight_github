import type { RouteRecordRaw } from 'vue-router';

import { $t } from '#/locales';

const routes: RouteRecordRaw[] = [
  {
    name: 'InfluencerDetail',
    path: '/influencer-detail',
    component: () => import('#/views/influencer-detail/index.vue'),
    meta: {
      icon: 'lucide:circle-ellipsis',
      order: 100,
      title: '达人详情',
      hideInMenu: false,
      // 权限控制
    //   requiresAuth: true,
    //   permissions: ['ai:assistant:view'],
    },
    
  },
];

export default routes;