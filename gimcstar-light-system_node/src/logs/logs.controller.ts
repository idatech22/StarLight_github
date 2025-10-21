import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { PermissionsGuard } from '../common/guards/auth.guard';
import { Permissions } from '../auth/decorators/permissions.decorator';
import { BaseQueryDto, IdParamDto, BatchIdsDto } from '../common/dto/base.dto';

/**
 * 系统日志DTO
 */
export class SystemLogDto {
  id: string;
  level: string;
  message: string;
  module: string;
  action: string;
  userId?: string;
  userName?: string;
  ip: string;
  userAgent: string;
  requestId: string;
  duration?: number;
  status: number;
  createdAt: string;
}

/**
 * 操作日志DTO
 */
export class OperationLogDto {
  id: string;
  userId: string;
  userName: string;
  module: string;
  action: string;
  description: string;
  ip: string;
  userAgent: string;
  requestData?: any;
  responseData?: any;
  status: number;
  duration: number;
  createdAt: string;
}

/**
 * 登录日志DTO
 */
export class LoginLogDto {
  id: string;
  userId?: string;
  phone: string;
  userName?: string;
  ip: string;
  userAgent: string;
  location?: string;
  loginType: string;
  status: number;
  failReason?: string;
  createdAt: string;
}

/**
 * 日志统计DTO
 */
export class LogStatsDto {
  totalLogs: number;
  todayLogs: number;
  errorLogs: number;
  warningLogs: number;
  loginAttempts: number;
  failedLogins: number;
  activeUsers: number;
  topModules: Array<{ module: string; count: number }>;
  topActions: Array<{ action: string; count: number }>;
  hourlyStats: Array<{ hour: number; count: number }>;
}

/**
 * 日志清理配置DTO
 */
export class LogCleanupDto {
  logType: string;
  retentionDays: number;
  batchSize?: number;
}

/**
 * 系统日志管理控制器
 * 提供系统日志、操作日志、登录日志的查询和管理功能
 */
@ApiTags('系统日志')
@Controller('logs')
@UseGuards(AuthGuard('jwt'), PermissionsGuard)
@ApiBearerAuth('JWT-auth')
export class LogsController {
  /**
   * 获取系统日志列表
   */
  @Get('system')
  @Permissions('log:read')
  @ApiOperation({ 
    summary: '获取系统日志列表', 
    description: '分页获取系统运行日志，支持按级别、模块、时间范围等条件筛选' 
  })
  @ApiQuery({ name: 'page', required: false, description: '页码', example: 1 })
  @ApiQuery({ name: 'limit', required: false, description: '每页数量', example: 20 })
  @ApiQuery({ name: 'level', required: false, description: '日志级别', example: 'error' })
  @ApiQuery({ name: 'module', required: false, description: '模块名称', example: 'auth' })
  @ApiQuery({ name: 'startDate', required: false, description: '开始日期', example: '2024-01-01' })
  @ApiQuery({ name: 'endDate', required: false, description: '结束日期', example: '2024-01-31' })
  @ApiQuery({ name: 'search', required: false, description: '搜索关键词', example: '登录失败' })
  @ApiResponse({
    status: 200,
    description: '成功获取系统日志列表',
    schema: {
      type: 'object',
      properties: {
        code: { type: 'number', example: 200 },
        message: { type: 'string', example: '操作成功' },
        data: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string', example: '123e4567-e89b-12d3-a456-426614174000' },
              level: { type: 'string', example: 'error' },
              message: { type: 'string', example: '用户登录失败：密码错误' },
              module: { type: 'string', example: 'auth' },
              action: { type: 'string', example: 'login' },
              userId: { type: 'string', example: '123e4567-e89b-12d3-a456-426614174000' },
              userName: { type: 'string', example: '张三' },
              ip: { type: 'string', example: '192.168.1.100' },
              userAgent: { type: 'string', example: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' },
              requestId: { type: 'string', example: 'req-123456789' },
              duration: { type: 'number', example: 150 },
              status: { type: 'number', example: 0 },
              createdAt: { type: 'string', example: '2024-01-01T10:30:00.000Z' }
            }
          }
        },
        pagination: {
          type: 'object',
          properties: {
            page: { type: 'number', example: 1 },
            pageSize: { type: 'number', example: 20 },
            total: { type: 'number', example: 150 },
            totalPages: { type: 'number', example: 8 },
            hasNext: { type: 'boolean', example: true },
            hasPrev: { type: 'boolean', example: false }
          }
        },
        traceId: { type: 'string', example: 'trace-123456' },
        timestamp: { type: 'number', example: 1640995200000 }
      }
    }
  })
  @ApiResponse({ status: 401, description: '未授权访问' })
  @ApiResponse({ status: 403, description: '权限不足' })
  async getSystemLogs(@Query() query: BaseQueryDto) {
    return {
      code: 200,
      message: '操作成功',
      data: [
        {
          id: '123e4567-e89b-12d3-a456-426614174000',
          level: 'error',
          message: '用户登录失败：密码错误',
          module: 'auth',
          action: 'login',
          userId: '123e4567-e89b-12d3-a456-426614174000',
          userName: '张三',
          ip: '192.168.1.100',
          userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
          requestId: 'req-123456789',
          duration: 150,
          status: 0,
          createdAt: '2024-01-01T10:30:00.000Z'
        },
        {
          id: '123e4567-e89b-12d3-a456-426614174001',
          level: 'info',
          message: '用户成功登录系统',
          module: 'auth',
          action: 'login',
          userId: '123e4567-e89b-12d3-a456-426614174001',
          userName: '李四',
          ip: '192.168.1.101',
          userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
          requestId: 'req-123456790',
          duration: 80,
          status: 1,
          createdAt: '2024-01-01T10:25:00.000Z'
        },
        {
          id: '123e4567-e89b-12d3-a456-426614174002',
          level: 'warning',
          message: '数据库连接池使用率过高',
          module: 'database',
          action: 'connection',
          ip: '127.0.0.1',
          userAgent: 'System',
          requestId: 'req-123456791',
          duration: 0,
          status: 1,
          createdAt: '2024-01-01T10:20:00.000Z'
        }
      ],
      pagination: {
        page: 1,
        pageSize: 20,
        total: 150,
        totalPages: 8,
        hasNext: true,
        hasPrev: false
      },
      traceId: 'trace-123456',
      timestamp: Date.now()
    };
  }

  /**
   * 获取操作日志列表
   */
  @Get('operations')
  @Permissions('log:read')
  @ApiOperation({ 
    summary: '获取操作日志列表', 
    description: '分页获取用户操作日志，记录用户在系统中的各种操作行为' 
  })
  @ApiQuery({ name: 'page', required: false, description: '页码', example: 1 })
  @ApiQuery({ name: 'limit', required: false, description: '每页数量', example: 20 })
  @ApiQuery({ name: 'userId', required: false, description: '用户ID', example: '123e4567-e89b-12d3-a456-426614174000' })
  @ApiQuery({ name: 'module', required: false, description: '模块名称', example: 'user' })
  @ApiQuery({ name: 'action', required: false, description: '操作类型', example: 'create' })
  @ApiQuery({ name: 'startDate', required: false, description: '开始日期', example: '2024-01-01' })
  @ApiQuery({ name: 'endDate', required: false, description: '结束日期', example: '2024-01-31' })
  @ApiResponse({
    status: 200,
    description: '成功获取操作日志列表',
    schema: {
      type: 'object',
      properties: {
        code: { type: 'number', example: 200 },
        message: { type: 'string', example: '操作成功' },
        data: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string', example: '123e4567-e89b-12d3-a456-426614174000' },
              userId: { type: 'string', example: '123e4567-e89b-12d3-a456-426614174000' },
              userName: { type: 'string', example: '张三' },
              module: { type: 'string', example: 'user' },
              action: { type: 'string', example: 'create' },
              description: { type: 'string', example: '创建用户：李四' },
              ip: { type: 'string', example: '192.168.1.100' },
              userAgent: { type: 'string', example: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' },
              requestData: { type: 'object', example: { name: '李四', phone: '13800138001' } },
              responseData: { type: 'object', example: { id: '123e4567-e89b-12d3-a456-426614174001', status: 'success' } },
              status: { type: 'number', example: 1 },
              duration: { type: 'number', example: 120 },
              createdAt: { type: 'string', example: '2024-01-01T14:30:00.000Z' }
            }
          }
        },
        pagination: {
          type: 'object',
          properties: {
            page: { type: 'number', example: 1 },
            pageSize: { type: 'number', example: 20 },
            total: { type: 'number', example: 85 },
            totalPages: { type: 'number', example: 5 },
            hasNext: { type: 'boolean', example: true },
            hasPrev: { type: 'boolean', example: false }
          }
        },
        traceId: { type: 'string', example: 'trace-123456' },
        timestamp: { type: 'number', example: 1640995200000 }
      }
    }
  })
  @ApiResponse({ status: 401, description: '未授权访问' })
  @ApiResponse({ status: 403, description: '权限不足' })
  async getOperationLogs(@Query() query: BaseQueryDto) {
    return {
      code: 200,
      message: '操作成功',
      data: [
        {
          id: '123e4567-e89b-12d3-a456-426614174000',
          userId: '123e4567-e89b-12d3-a456-426614174000',
          userName: '张三',
          module: 'user',
          action: 'create',
          description: '创建用户：李四',
          ip: '192.168.1.100',
          userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
          requestData: { name: '李四', phone: '13800138001' },
          responseData: { id: '123e4567-e89b-12d3-a456-426614174001', status: 'success' },
          status: 1,
          duration: 120,
          createdAt: '2024-01-01T14:30:00.000Z'
        },
        {
          id: '123e4567-e89b-12d3-a456-426614174001',
          userId: '123e4567-e89b-12d3-a456-426614174000',
          userName: '张三',
          module: 'role',
          action: 'update',
          description: '更新角色权限：部门经理',
          ip: '192.168.1.100',
          userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
          requestData: { roleId: '123e4567-e89b-12d3-a456-426614174002', permissions: ['user:view', 'user:create'] },
          responseData: { status: 'success', updatedPermissions: 2 },
          status: 1,
          duration: 95,
          createdAt: '2024-01-01T14:25:00.000Z'
        },
        {
          id: '123e4567-e89b-12d3-a456-426614174002',
          userId: '123e4567-e89b-12d3-a456-426614174001',
          userName: '李四',
          module: 'user',
          action: 'update',
          description: '更新个人资料',
          ip: '192.168.1.101',
          userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
          requestData: { email: 'lisi@newdomain.com', department: '产品部' },
          responseData: { status: 'success' },
          status: 1,
          duration: 75,
          createdAt: '2024-01-01T14:20:00.000Z'
        }
      ],
      pagination: {
        page: 1,
        pageSize: 20,
        total: 85,
        totalPages: 5,
        hasNext: true,
        hasPrev: false
      },
      traceId: 'trace-123456',
      timestamp: Date.now()
    };
  }

  /**
   * 获取登录日志列表
   */
  @Get('logins')
  @Permissions('log:read')
  @ApiOperation({ 
    summary: '获取登录日志列表', 
    description: '分页获取用户登录日志，包括成功和失败的登录记录' 
  })
  @ApiQuery({ name: 'page', required: false, description: '页码', example: 1 })
  @ApiQuery({ name: 'limit', required: false, description: '每页数量', example: 20 })
  @ApiQuery({ name: 'phone', required: false, description: '手机号', example: '13800138000' })
  @ApiQuery({ name: 'status', required: false, description: '登录状态', example: '1' })
  @ApiQuery({ name: 'startDate', required: false, description: '开始日期', example: '2024-01-01' })
  @ApiQuery({ name: 'endDate', required: false, description: '结束日期', example: '2024-01-31' })
  @ApiResponse({
    status: 200,
    description: '成功获取登录日志列表',
    schema: {
      type: 'object',
      properties: {
        code: { type: 'number', example: 200 },
        message: { type: 'string', example: '操作成功' },
        data: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string', example: '123e4567-e89b-12d3-a456-426614174000' },
              userId: { type: 'string', example: '123e4567-e89b-12d3-a456-426614174000' },
              phone: { type: 'string', example: '13800138000' },
              userName: { type: 'string', example: '张三' },
              ip: { type: 'string', example: '192.168.1.100' },
              userAgent: { type: 'string', example: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' },
              location: { type: 'string', example: '北京市朝阳区' },
              loginType: { type: 'string', example: 'password' },
              status: { type: 'number', example: 1 },
              failReason: { type: 'string', example: null },
              createdAt: { type: 'string', example: '2024-01-01T09:30:00.000Z' }
            }
          }
        },
        pagination: {
          type: 'object',
          properties: {
            page: { type: 'number', example: 1 },
            pageSize: { type: 'number', example: 20 },
            total: { type: 'number', example: 320 },
            totalPages: { type: 'number', example: 16 },
            hasNext: { type: 'boolean', example: true },
            hasPrev: { type: 'boolean', example: false }
          }
        },
        traceId: { type: 'string', example: 'trace-123456' },
        timestamp: { type: 'number', example: 1640995200000 }
      }
    }
  })
  @ApiResponse({ status: 401, description: '未授权访问' })
  @ApiResponse({ status: 403, description: '权限不足' })
  async getLoginLogs(@Query() query: BaseQueryDto) {
    return {
      code: 200,
      message: '操作成功',
      data: [
        {
          id: '123e4567-e89b-12d3-a456-426614174000',
          userId: '123e4567-e89b-12d3-a456-426614174000',
          phone: '13800138000',
          userName: '张三',
          ip: '192.168.1.100',
          userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
          location: '北京市朝阳区',
          loginType: 'password',
          status: 1,
          failReason: null,
          createdAt: '2024-01-01T09:30:00.000Z'
        },
        {
          id: '123e4567-e89b-12d3-a456-426614174001',
          userId: null,
          phone: '13800138001',
          userName: null,
          ip: '192.168.1.101',
          userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
          location: '上海市浦东新区',
          loginType: 'password',
          status: 0,
          failReason: '密码错误',
          createdAt: '2024-01-01T09:25:00.000Z'
        },
        {
          id: '123e4567-e89b-12d3-a456-426614174002',
          userId: '123e4567-e89b-12d3-a456-426614174001',
          phone: '13800138001',
          userName: '李四',
          ip: '192.168.1.101',
          userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
          location: '上海市浦东新区',
          loginType: 'password',
          status: 1,
          failReason: null,
          createdAt: '2024-01-01T09:20:00.000Z'
        }
      ],
      pagination: {
        page: 1,
        pageSize: 20,
        total: 320,
        totalPages: 16,
        hasNext: true,
        hasPrev: false
      },
      traceId: 'trace-123456',
      timestamp: Date.now()
    };
  }

  /**
   * 获取日志统计信息
   */
  @Get('stats')
  @Permissions('log:read')
  @ApiOperation({ 
    summary: '获取日志统计信息', 
    description: '获取系统日志的统计数据，包括各类日志数量、热门模块、操作趋势等' 
  })
  @ApiQuery({ name: 'startDate', required: false, description: '开始日期', example: '2024-01-01' })
  @ApiQuery({ name: 'endDate', required: false, description: '结束日期', example: '2024-01-31' })
  @ApiResponse({
    status: 200,
    description: '成功获取日志统计信息',
    schema: {
      type: 'object',
      properties: {
        code: { type: 'number', example: 200 },
        message: { type: 'string', example: '操作成功' },
        data: {
          type: 'object',
          properties: {
            totalLogs: { type: 'number', example: 15680 },
            todayLogs: { type: 'number', example: 245 },
            errorLogs: { type: 'number', example: 128 },
            warningLogs: { type: 'number', example: 356 },
            loginAttempts: { type: 'number', example: 1250 },
            failedLogins: { type: 'number', example: 85 },
            activeUsers: { type: 'number', example: 156 },
            topModules: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  module: { type: 'string', example: 'auth' },
                  count: { type: 'number', example: 3250 }
                }
              }
            },
            topActions: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  action: { type: 'string', example: 'login' },
                  count: { type: 'number', example: 1250 }
                }
              }
            },
            hourlyStats: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  hour: { type: 'number', example: 9 },
                  count: { type: 'number', example: 125 }
                }
              }
            }
          }
        },
        traceId: { type: 'string', example: 'trace-123456' },
        timestamp: { type: 'number', example: 1640995200000 }
      }
    }
  })
  @ApiResponse({ status: 401, description: '未授权访问' })
  @ApiResponse({ status: 403, description: '权限不足' })
  async getLogStats(@Query() query: any) {
    return {
      code: 200,
      message: '操作成功',
      data: {
        totalLogs: 15680,
        todayLogs: 245,
        errorLogs: 128,
        warningLogs: 356,
        loginAttempts: 1250,
        failedLogins: 85,
        activeUsers: 156,
        topModules: [
          { module: 'auth', count: 3250 },
          { module: 'user', count: 2180 },
          { module: 'role', count: 1560 },
          { module: 'permission', count: 980 },
          { module: 'system', count: 750 }
        ],
        topActions: [
          { action: 'login', count: 1250 },
          { action: 'read', count: 2850 },
          { action: 'update', count: 1680 },
          { action: 'create', count: 890 },
          { action: 'delete', count: 320 }
        ],
        hourlyStats: [
          { hour: 0, count: 15 },
          { hour: 1, count: 8 },
          { hour: 2, count: 5 },
          { hour: 3, count: 3 },
          { hour: 4, count: 2 },
          { hour: 5, count: 8 },
          { hour: 6, count: 25 },
          { hour: 7, count: 45 },
          { hour: 8, count: 85 },
          { hour: 9, count: 125 },
          { hour: 10, count: 156 },
          { hour: 11, count: 178 },
          { hour: 12, count: 145 },
          { hour: 13, count: 132 },
          { hour: 14, count: 168 },
          { hour: 15, count: 195 },
          { hour: 16, count: 185 },
          { hour: 17, count: 165 },
          { hour: 18, count: 95 },
          { hour: 19, count: 65 },
          { hour: 20, count: 45 },
          { hour: 21, count: 35 },
          { hour: 22, count: 25 },
          { hour: 23, count: 18 }
        ]
      },
      traceId: 'trace-123456',
      timestamp: Date.now()
    };
  }

  /**
   * 获取日志详情
   */
  @Get(':id')
  @Permissions('log:read')
  @ApiOperation({ 
    summary: '获取日志详情', 
    description: '根据日志ID获取日志的详细信息，包括完整的请求和响应数据' 
  })
  @ApiParam({ name: 'id', description: '日志ID', example: '123e4567-e89b-12d3-a456-426614174000' })
  @ApiResponse({
    status: 200,
    description: '成功获取日志详情',
    schema: {
      type: 'object',
      properties: {
        code: { type: 'number', example: 200 },
        message: { type: 'string', example: '操作成功' },
        data: {
          type: 'object',
          properties: {
            id: { type: 'string', example: '123e4567-e89b-12d3-a456-426614174000' },
            type: { type: 'string', example: 'operation' },
            level: { type: 'string', example: 'info' },
            message: { type: 'string', example: '用户创建操作' },
            module: { type: 'string', example: 'user' },
            action: { type: 'string', example: 'create' },
            userId: { type: 'string', example: '123e4567-e89b-12d3-a456-426614174000' },
            userName: { type: 'string', example: '张三' },
            ip: { type: 'string', example: '192.168.1.100' },
            userAgent: { type: 'string', example: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' },
            requestId: { type: 'string', example: 'req-123456789' },
            requestData: {
              type: 'object',
              example: {
                name: '李四',
                phone: '13800138001',
                email: 'lisi@example.com',
                department: '技术部'
              }
            },
            responseData: {
              type: 'object',
              example: {
                id: '123e4567-e89b-12d3-a456-426614174001',
                status: 'success',
                message: '用户创建成功'
              }
            },
            duration: { type: 'number', example: 120 },
            status: { type: 'number', example: 1 },
            createdAt: { type: 'string', example: '2024-01-01T14:30:00.000Z' }
          }
        },
        traceId: { type: 'string', example: 'trace-123456' },
        timestamp: { type: 'number', example: 1640995200000 }
      }
    }
  })
  @ApiResponse({ status: 401, description: '未授权访问' })
  @ApiResponse({ status: 403, description: '权限不足' })
  @ApiResponse({ status: 404, description: '日志不存在' })
  async getLogDetail(@Param() params: IdParamDto) {
    return {
      code: 200,
      message: '操作成功',
      data: {
        id: params.id,
        type: 'operation',
        level: 'info',
        message: '用户创建操作',
        module: 'user',
        action: 'create',
        userId: '123e4567-e89b-12d3-a456-426614174000',
        userName: '张三',
        ip: '192.168.1.100',
        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        requestId: 'req-123456789',
        requestData: {
          name: '李四',
          phone: '13800138001',
          email: 'lisi@example.com',
          department: '技术部'
        },
        responseData: {
          id: '123e4567-e89b-12d3-a456-426614174001',
          status: 'success',
          message: '用户创建成功'
        },
        duration: 120,
        status: 1,
        createdAt: '2024-01-01T14:30:00.000Z'
      },
      traceId: 'trace-123456',
      timestamp: Date.now()
    };
  }

  /**
   * 清理历史日志
   */
  @Post('cleanup')
  @Permissions('log:delete')
  @ApiOperation({ 
    summary: '清理历史日志', 
    description: '根据配置清理指定类型和时间范围的历史日志数据' 
  })
  @ApiResponse({
    status: 200,
    description: '日志清理任务已启动',
    schema: {
      type: 'object',
      properties: {
        code: { type: 'number', example: 200 },
        message: { type: 'string', example: '清理任务已启动' },
        data: {
          type: 'object',
          properties: {
            taskId: { type: 'string', example: 'cleanup-task-123456' },
            logType: { type: 'string', example: 'system' },
            retentionDays: { type: 'number', example: 30 },
            estimatedRecords: { type: 'number', example: 5680 },
            status: { type: 'string', example: 'running' },
            startedAt: { type: 'string', example: '2024-01-01T15:00:00.000Z' }
          }
        },
        traceId: { type: 'string', example: 'trace-123456' },
        timestamp: { type: 'number', example: 1640995200000 }
      }
    }
  })
  @ApiResponse({ status: 400, description: '请求参数错误' })
  @ApiResponse({ status: 401, description: '未授权访问' })
  @ApiResponse({ status: 403, description: '权限不足' })
  async cleanupLogs(@Body() cleanupDto: LogCleanupDto) {
    return {
      code: 200,
      message: '清理任务已启动',
      data: {
        taskId: 'cleanup-task-123456',
        logType: cleanupDto.logType,
        retentionDays: cleanupDto.retentionDays,
        estimatedRecords: 5680,
        status: 'running',
        startedAt: new Date().toISOString()
      },
      traceId: 'trace-123456',
      timestamp: Date.now()
    };
  }

  /**
   * 导出日志数据
   */
  @Post('export')
  @Permissions('log:export')
  @ApiOperation({ 
    summary: '导出日志数据', 
    description: '根据筛选条件导出日志数据为Excel或CSV格式' 
  })
  @ApiResponse({
    status: 200,
    description: '导出任务已创建',
    schema: {
      type: 'object',
      properties: {
        code: { type: 'number', example: 200 },
        message: { type: 'string', example: '导出任务已创建' },
        data: {
          type: 'object',
          properties: {
            taskId: { type: 'string', example: 'export-task-123456' },
            format: { type: 'string', example: 'excel' },
            estimatedRecords: { type: 'number', example: 1250 },
            status: { type: 'string', example: 'processing' },
            downloadUrl: { type: 'string', example: null },
            createdAt: { type: 'string', example: '2024-01-01T15:00:00.000Z' },
            expiresAt: { type: 'string', example: '2024-01-02T15:00:00.000Z' }
          }
        },
        traceId: { type: 'string', example: 'trace-123456' },
        timestamp: { type: 'number', example: 1640995200000 }
      }
    }
  })
  @ApiResponse({ status: 400, description: '请求参数错误' })
  @ApiResponse({ status: 401, description: '未授权访问' })
  @ApiResponse({ status: 403, description: '权限不足' })
  async exportLogs(@Body() exportDto: any) {
    return {
      code: 200,
      message: '导出任务已创建',
      data: {
        taskId: 'export-task-123456',
        format: exportDto.format || 'excel',
        estimatedRecords: 1250,
        status: 'processing',
        downloadUrl: null,
        createdAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
      },
      traceId: 'trace-123456',
      timestamp: Date.now()
    };
  }
}