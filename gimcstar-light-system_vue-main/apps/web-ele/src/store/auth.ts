import type { Recordable, UserInfo } from '@vben/types';

import { ref } from 'vue';
import { useRouter } from 'vue-router';

import { LOGIN_PATH } from '@vben/constants';
import { preferences } from '@vben/preferences';
import { resetAllStores, useAccessStore, useUserStore } from '@vben/stores';

import { ElNotification } from 'element-plus';
import { defineStore } from 'pinia';

import {
  getAccessCodesApi,
  getCurrentUserApi,
  getUserProfileApi,
  loginApi,
  logoutApi,
} from '#/api';
import { $t } from '#/locales';

export const useAuthStore = defineStore('auth', () => {
  const loginLoading = ref(false);

  async function authLogin(
    params: Recordable<any>,
    onSuccess?: () => Promise<void> | void,
  ) {
    const accessStore = useAccessStore();
    const userStore = useUserStore();
    const router = useRouter();

    // 异步处理用户登录操作并获取 accessToken
    let userInfo: null | UserInfo = null;
    try {
      console.log('🔄 开始登录，设置loading为true');
      loginLoading.value = true;
      console.log('📤 发送登录请求，参数:', params);
      const loginResult = await loginApi(params);
      console.log('📥 登录API响应:', loginResult);

      const accessToken =
        loginResult?.accessToken ||
        loginResult?.data?.accessToken ||
        loginResult?.data?.data?.accessToken;

      if (accessToken) {
        console.log('🔑 获取到accessToken:', accessToken);
        // 将 accessToken 存储到 accessStore 中
        accessStore.setAccessToken(accessToken);
        console.log('✅ accessToken已存储到store');
        // 存储 refreshToken（虽然主要通过Cookie，但也可以存储备用）
        const refreshToken =
          loginResult?.refreshToken ||
          loginResult?.data?.refreshToken ||
          loginResult?.data?.data?.refreshToken;
        if (refreshToken) {
          console.log('🔑 获取到refreshToken:', refreshToken);
          accessStore.setRefreshToken(refreshToken);
          console.log('✅ refreshToken已存储到store');
        }

        // 直接使用登录API返回的用户信息
        if (loginResult?.user) {
          userInfo = await processUserInfo(loginResult.user);
        } else {
          // 如果登录API没有返回用户信息，则调用获取用户信息API
          userInfo = await fetchUserInfo();
        }

        // 获取用户权限码
        await fetchAccessCodes();

        if (accessStore.loginExpired) {
          console.log('🔄 处理登录过期状态');
          accessStore.setLoginExpired(false);
        } else {
          if (onSuccess) {
            console.log('🎯 执行onSuccess回调');
            await onSuccess?.();
          } else {
            // 登录成功后，跳转到用户主页或默认首页
            const redirectPath = userInfo?.homePath || preferences.app.defaultHomePath;
            console.log('🚀 准备跳转到:', redirectPath);
            console.log('👤 用户信息homePath:', userInfo?.homePath);
            console.log('🏠 默认首页路径:', preferences.app.defaultHomePath);
            
            // 使用window.location进行跳转，避免router实例问题
            console.log('🔄 使用window.location进行跳转...');
            window.location.href = redirectPath;
            console.log('✅ 跳转指令已发送');
          }
        }

        if (userInfo?.realName) {
          ElNotification({
            message: `${$t('authentication.loginSuccessDesc')}:${userInfo?.realName}`,
            title: $t('authentication.loginSuccess'),
            type: 'success',
          });
        }
      }
    } catch (error) {
      // 登录失败，立即重置loading状态
      console.log('❌ 登录失败，立即设置loading为false');
      loginLoading.value = false;
      // 重新抛出错误让调用方和拦截器处理
      throw error;
    } finally {
      // 确保loading状态被重置（防御性编程）
      console.log('✅ finally块执行，确保loading为false');
      loginLoading.value = false;
    }

    return {
      userInfo,
    };
  }

  async function logout(redirect: boolean = true) {
    const accessStore = useAccessStore();
    console.log('🚪 开始执行退出登录...');
    
    try {
      console.log('📡 调用退出登录API...');
      await logoutApi();
      console.log('✅ 退出登录API调用成功');
    } catch (error) {
      console.log('⚠️ 退出登录API调用失败，但继续执行清理:', error);
    }
    
    console.log('🧹 重置所有stores...');
    resetAllStores();
    accessStore.setLoginExpired(false);
    console.log('✅ stores重置完成');

    // 构建登录页URL
    let loginUrl = LOGIN_PATH;
    if (redirect) {
      const currentPath = window.location.pathname + window.location.search;
      if (currentPath && currentPath !== LOGIN_PATH) {
        loginUrl += `?redirect=${encodeURIComponent(currentPath)}`;
      }
    }
    
    console.log('🔄 准备跳转到登录页:', loginUrl);
    // 使用window.location进行跳转，避免router实例问题
    window.location.href = loginUrl;
    console.log('✅ 退出登录跳转指令已发送');
  }

  /**
   * 处理用户信息（从登录API或用户信息API）
   */
  async function processUserInfo(userInfo: any) {
    const transformedUserInfo = {
      avatar: userInfo.avatar || userInfo.avatarUrl,
      homePath: '/home/index', // 设置为默认首页，不需要特殊权限
      realName: userInfo.name || userInfo.realName, // 修复realName映射
      roles: userInfo.roles || ['user'], // 确保有默认角色
      userId: userInfo.id, // 修复userId映射
      username: userInfo.username || userInfo.phone, // 使用phone作为username备选
      email: userInfo.email,
      department: userInfo.department,
      position: userInfo.position,
      status: userInfo.status,
      permissions: userInfo.permissions || [],
      createdAt: userInfo.createdAt,
      updatedAt: userInfo.updatedAt,
      lastLoginAt: userInfo.lastLoginAt,
    };

    const userStore = useUserStore();
    userStore.setUserInfo(transformedUserInfo);
    return transformedUserInfo;
  }

  // 添加重试计数器
  let userInfoRetryCount = 0;
  const MAX_USER_INFO_RETRY = 3;
  let lastUserInfoRetryTime = 0;
  const USER_INFO_RETRY_INTERVAL = 3000; // 3秒重试间隔

  /**
   * 获取用户信息
   */
  async function fetchUserInfo() {
    // 检查重试限制
    const now = Date.now();
    if (userInfoRetryCount >= MAX_USER_INFO_RETRY) {
      userInfoRetryCount = 0; // 重置计数器
      throw new Error('获取用户信息重试次数超限');
    }

    // 检查重试间隔
    if (now - lastUserInfoRetryTime < USER_INFO_RETRY_INTERVAL) {
      throw new Error('重试间隔未到');
    }

    try {
      userInfoRetryCount++;
      lastUserInfoRetryTime = now;

      const userInfo = await getCurrentUserApi();

      // 成功后重置计数器
      userInfoRetryCount = 0;
      return await processUserInfo(userInfo);
    } catch (error) {
      throw error;
    }
  }

  /**
   * 获取用户权限码
   */
  async function fetchAccessCodes() {
    try {
      const response = await getAccessCodesApi();

      // 提取权限码数组，处理可能的响应格式
      let codes: string[] = [];
      if (Array.isArray(response)) {
        codes = response;
      } else if (
        response &&
        typeof response === 'object' &&
        'data' in response
      ) {
        codes = Array.isArray(response.data) ? response.data : [];
      } else if (
        response &&
        typeof response === 'object' &&
        Array.isArray(response.codes)
      ) {
        codes = response.codes;
      }

      const accessStore = useAccessStore();
      accessStore.setAccessCodes(codes);
      return codes;
    } catch (error) {
      console.error('fetchAccessCodes - 获取权限码失败:', error);
      // 权限码获取失败不应该阻止登录流程，设置为空数组
      const accessStore = useAccessStore();
      accessStore.setAccessCodes([]);
      return [];
    }
  }

  function $reset() {
    loginLoading.value = false;
  }

  return {
    $reset,
    authLogin,
    fetchAccessCodes,
    fetchUserInfo,
    loginLoading,
    logout,
  };
});
