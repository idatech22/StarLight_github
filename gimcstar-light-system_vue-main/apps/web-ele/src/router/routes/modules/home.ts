import type { RouteRecordRaw } from 'vue-router';

import { BasicLayout } from '#/layouts';
import { $t } from '#/locales';

const routes: RouteRecordRaw[] = [
  {
    component: BasicLayout,
    meta: {
      icon: 'lucide:home',
      order: 1,
      title: $t('page.home.title'),
    },
    name: 'Home',
    path: '/home',
    children: [
      {
        name: 'HomePage',
        path: '/home/index',
        component: () => import('#/views/home/index.vue'),
        meta: {
          affixTab: true,
          icon: 'lucide:home',
          title: $t('page.home.title'),
        },
      },
    ],
  },
];

export default routes;