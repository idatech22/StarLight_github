import { SetMetadata } from '@nestjs/common';

/**
 * 权限装饰器
 * 用于标记路由需要的权限（用户必须拥有所有权限）
 * @param permissions 权限代码数组
 */
export const Permissions = (...permissions: string[]) => SetMetadata('permissions', permissions);

/**
 * 任意权限装饰器
 * 用于标记路由需要的权限（用户只需拥有任意一个权限）
 * @param permissions 权限代码数组
 */
export const AnyPermissions = (...permissions: string[]) => SetMetadata('anyPermissions', permissions);

/**
 * 公开接口装饰器
 * 标记不需要认证的公开接口
 */
export const Public = () => SetMetadata('isPublic', true);