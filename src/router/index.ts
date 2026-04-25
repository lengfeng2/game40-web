import { createRouter, createWebHistory, RouteRecordRaw } from 'vue-router'
import { useUserStore } from '@/store/modules/user'

const routes: RouteRecordRaw[] = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/login/index.vue'),
    meta: { title: '登录', requiresAuth: false }
  },
  {
    path: '/',
    component: () => import('@/layout/index.vue'),
    redirect: '/dashboard',
    children: [
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import('@/views/dashboard/index.vue'),
        meta: { title: '首页', icon: 'HomeFilled', roles: ['teacher', 'admin'] }
      },
      {
        path: 'class',
        name: 'ClassManagement',
        component: () => import('@/views/class/index.vue'),
        meta: { title: '班级管理', icon: 'OfficeBuilding', roles: ['teacher', 'admin'] }
      },
      {
        path: 'student',
        name: 'StudentManagement',
        component: () => import('@/views/student/index.vue'),
        meta: { title: '学生管理', icon: 'User', roles: ['teacher', 'admin'] }
      },
      {
        path: 'homework',
        name: 'HomeworkManagement',
        component: () => import('@/views/homework/index.vue'),
        meta: { title: '作业管理', icon: 'Document', roles: ['teacher', 'admin'] },
        children: [
          {
            path: 'create',
            name: 'CreateHomework',
            component: () => import('@/views/homework/create.vue'),
            meta: { title: '创建作业', hidden: true, roles: ['teacher', 'admin'] }
          },
          {
            path: 'edit/:id',
            name: 'EditHomework',
            component: () => import('@/views/homework/edit.vue'),
            meta: { title: '编辑作业', hidden: true, roles: ['teacher', 'admin'] }
          }
        ]
      },
      {
        path: 'submission',
        name: 'SubmissionList',
        component: () => import('@/views/submission/index.vue'),
        meta: { title: '提交列表', icon: 'List', roles: ['teacher', 'admin'] }
      },
      {
        path: 'grading/:id',
        name: 'Grading',
        component: () => import('@/views/grading/index.vue'),
        meta: { title: '在线批改', hidden: true, roles: ['teacher', 'admin'] }
      },
      {
        path: 'statistics',
        name: 'Statistics',
        component: () => import('@/views/statistics/index.vue'),
        meta: { title: '成绩分析', icon: 'DataAnalysis', roles: ['teacher', 'admin'] }
      },
      {
        path: 'message',
        name: 'Message',
        component: () => import('@/views/message/index.vue'),
        meta: { title: '消息中心', icon: 'Message', roles: ['teacher', 'admin'] }
      }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, _from, next) => {
  const userStore = useUserStore()
  const token = userStore.token

  if (to.meta.requiresAuth === false) {
    next()
  } else if (!token) {
    next('/login')
  } else {
    const roles = to.meta.roles as string[]
    if (roles && roles.length > 0 && !roles.includes(userStore.userInfo?.role || '')) {
      next('/login')
    } else {
      next()
    }
  }
})

router.afterEach((to) => {
  document.title = to.meta.title + ' - 学校作业批改系统'
})

export default router