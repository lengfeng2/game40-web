import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { User, LoginForm } from '@/types'
import { mockLogin, mockGetUserInfo } from '@/utils/mockData'

export const useUserStore = defineStore('user', () => {
  const token = ref<string>(localStorage.getItem('token') || '')
  const userInfo = ref<User | null>(null)

  const isLoggedIn = computed(() => !!token.value && !!userInfo.value)
  const isAdmin = computed(() => userInfo.value?.role === 'admin')
  const isTeacher = computed(() => userInfo.value?.role === 'teacher')

  async function login(loginForm: LoginForm) {
    const result = await mockLogin(loginForm)
    if (result.code === 200) {
      token.value = result.data.token
      userInfo.value = result.data.user
      localStorage.setItem('token', result.data.token)
      return { success: true, message: '登录成功' }
    }
    return { success: false, message: result.message }
  }

  async function getUserInfo() {
    if (!token.value) {
      return { success: false, message: '未登录' }
    }
    const result = await mockGetUserInfo(token.value)
    if (result.code === 200) {
      userInfo.value = result.data
      return { success: true, message: '获取用户信息成功' }
    }
    return { success: false, message: result.message }
  }

  function logout() {
    token.value = ''
    userInfo.value = null
    localStorage.removeItem('token')
  }

  return {
    token,
    userInfo,
    isLoggedIn,
    isAdmin,
    isTeacher,
    login,
    getUserInfo,
    logout
  }
})