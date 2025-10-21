import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  HttpStatus,
  UseGuards,
  Logger,
  ParseUUIDPipe,
  ValidationPipe,
  UsePipes,
  Req,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiQuery,
  ApiBearerAuth,
  ApiBody,
} from '@nestjs/swagger';
import { InfluencerCurrentService, PaginationResult, InfluencerStats } from './influencer-current.service';
import {
  CreateInfluencerCurrentDto,
  UpdateInfluencerCurrentDto,
  QueryInfluencerCurrentDto,
} from './dto';
import { InfluencerCurrent } from '../../database/entities/influencer-current.entity';
import type { Request } from 'express';

@ApiTags('达人管理')
@Controller('influencer-current')
@UsePipes(new ValidationPipe({ transform: true, whitelist: true, forbidNonWhitelisted: false }))
export class InfluencerCurrentController {
  private readonly logger = new Logger(InfluencerCurrentController.name);

  constructor(private readonly influencerService: InfluencerCurrentService) {}

  @Post()
  @ApiOperation({ summary: '创建达人', description: '创建新的达人记录' })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: '创建成功',
    type: InfluencerCurrent,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: '请求参数错误',
  })
  @UsePipes(new ValidationPipe({ 
    transform: true, 
    whitelist: true, 
    forbidNonWhitelisted: false,
    skipMissingProperties: true
  }))
  async create(@Body() createInfluencerDto: CreateInfluencerCurrentDto): Promise<InfluencerCurrent> {
    this.logger.log(`创建达人: ${JSON.stringify(createInfluencerDto)}`);
    return await this.influencerService.create(createInfluencerDto);
  }

  @Get()
  @ApiOperation({ summary: '获取达人列表', description: '分页查询达人列表，支持多种筛选条件' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: '查询成功',
    schema: {
      type: 'object',
      properties: {
        data: {
          type: 'array',
          items: { $ref: '#/components/schemas/InfluencerCurrent' },
        },
        total: { type: 'number', description: '总记录数' },
        page: { type: 'number', description: '当前页码' },
        limit: { type: 'number', description: '每页记录数' },
        totalPages: { type: 'number', description: '总页数' },
        hasNext: { type: 'boolean', description: '是否有下一页' },
        hasPrev: { type: 'boolean', description: '是否有上一页' },
      },
    },
  })
  @ApiQuery({ name: 'keyword', required: false, description: '搜索关键词' })
  @ApiQuery({ name: 'platform', required: false, description: '平台' })
  @ApiQuery({ name: 'page', required: false, description: '页码', type: Number })
  @ApiQuery({ name: 'limit', required: false, description: '每页数量', type: Number })
  @UsePipes(new ValidationPipe({ 
    transform: true, 
    whitelist: true, 
    forbidNonWhitelisted: false,
    skipMissingProperties: true,
    transformOptions: {
      enableImplicitConversion: true
    }
  }))
  async findAll(@Query() queryDto: QueryInfluencerCurrentDto, @Req() req: Request): Promise<PaginationResult<InfluencerCurrent>> {
    // 记录请求信息用于调试
    this.logger.log(`Request method: ${req.method}, body: ${JSON.stringify(req.body)}, query: ${JSON.stringify(req.query)}`);
    
    // 处理URL编码的请求体数据（用于测试脚本兼容性）
    let bodyParams = {};
    
    // 对于GET请求，curl的-d参数数据可能在req.body中（取决于中间件配置）
    if (req.body) {
      if (typeof req.body === 'string') {
        try {
          // 解析URL编码的数据
          const urlParams = new URLSearchParams(req.body);
          for (const [key, value] of urlParams) {
            bodyParams[key] = value;
          }
          this.logger.log(`Parsed body params: ${JSON.stringify(bodyParams)}`);
        } catch (error) {
          this.logger.warn('Failed to parse URL-encoded body:', error);
        }
      } else if (typeof req.body === 'object') {
        bodyParams = req.body;
        this.logger.log(`Object body params: ${JSON.stringify(bodyParams)}`);
      }
    }

    // 合并查询参数和请求体参数，优先使用查询参数
    const mergedParams = { ...bodyParams, ...queryDto };
    this.logger.log(`Merged params: ${JSON.stringify(mergedParams)}`);
    
    // 映射参数名称
    const params = {
      search: mergedParams.keyword || mergedParams.search,
      main_platform: mergedParams.platform || mergedParams.main_platform,
      page: mergedParams.page || 1,
      limit: mergedParams.limit || 10,
    };

    this.logger.log(`Final params for service: ${JSON.stringify(params)}`);
    return await this.influencerService.findAll(params);
  }

  @Post('search')
  @ApiOperation({ summary: '搜索达人（POST）', description: '使用POST方法搜索达人，支持复杂查询参数' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: '查询成功',
    schema: {
      type: 'object',
      properties: {
        data: {
          type: 'array',
          items: { $ref: '#/components/schemas/InfluencerCurrent' },
        },
        total: { type: 'number', description: '总记录数' },
        page: { type: 'number', description: '当前页码' },
        limit: { type: 'number', description: '每页记录数' },
        totalPages: { type: 'number', description: '总页数' },
        hasNext: { type: 'boolean', description: '是否有下一页' },
        hasPrev: { type: 'boolean', description: '是否有上一页' },
      },
    },
  })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        keyword: { type: 'string', description: '搜索关键词' },
        platform: { type: 'string', description: '平台' },
        page: { type: 'number', description: '页码' },
        limit: { type: 'number', description: '每页数量' },
      },
    },
  })
  @UsePipes(new ValidationPipe({ 
    transform: true, 
    whitelist: true, 
    forbidNonWhitelisted: false,
    skipMissingProperties: true,
    transformOptions: {
      enableImplicitConversion: true
    }
  }))
  async searchPost(@Body() searchDto: any): Promise<PaginationResult<InfluencerCurrent>> {
    // 映射参数名称
    const params = {
      ...searchDto,
      search: searchDto.keyword || searchDto.search,
      main_platform: searchDto.platform || searchDto.main_platform
    };
    
    return this.influencerService.findAll(params);
  }

  @Get('stats')
  @ApiOperation({ summary: '获取达人统计信息', description: '获取达人的各种统计数据' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: '统计信息获取成功',
    schema: {
      type: 'object',
      properties: {
        totalCount: { type: 'number', description: '总达人数' },
        platformStats: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              platform: { type: 'string' },
              count: { type: 'number' },
              percentage: { type: 'number' },
            },
          },
        },
        genderStats: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              gender: { type: 'string' },
              count: { type: 'number' },
              percentage: { type: 'number' },
            },
          },
        },
        authorTypeStats: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              type: { type: 'string' },
              count: { type: 'number' },
              percentage: { type: 'number' },
            },
          },
        },
        followerRangeStats: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              range: { type: 'string' },
              count: { type: 'number' },
              percentage: { type: 'number' },
            },
          },
        },
        excellentAuthorCount: { type: 'number', description: '优质达人数量' },
        blackHorseAuthorCount: { type: 'number', description: '黑马达人数量' },
        ecommerceEnabledCount: { type: 'number', description: '开通电商功能达人数量' },
        avgFollower: { type: 'number', description: '平均粉丝数' },
        avgInteractRate: { type: 'number', description: '平均互动率' },
        avgStarIndex: { type: 'number', description: '平均星图指数' },
      },
    },
  })
  async getStats(): Promise<InfluencerStats> {
    this.logger.log('获取达人统计信息');
    return await this.influencerService.getStats();
  }

  @Get('search')
  @ApiOperation({ summary: '搜索达人', description: '根据关键词搜索达人' })
  @ApiQuery({ name: 'keyword', description: '搜索关键词', required: true })
  @ApiQuery({ name: 'limit', description: '返回结果数量限制', required: false, type: Number })
  @ApiResponse({
    status: HttpStatus.OK,
    description: '搜索成功',
    type: [InfluencerCurrent],
  })
  async search(
    @Query('keyword') keyword: string,
    @Query('limit') limit?: number,
  ): Promise<InfluencerCurrent[]> {
    this.logger.log(`搜索达人: ${keyword}`);
    return await this.influencerService.search(keyword, limit);
  }

  @Get('recommendations')
  @ApiOperation({ summary: '获取推荐达人', description: '根据条件获取推荐达人列表' })
  @ApiQuery({ name: 'minFollower', description: '最小粉丝数', required: false, type: Number })
  @ApiQuery({ name: 'maxFollower', description: '最大粉丝数', required: false, type: Number })
  @ApiQuery({ name: 'platforms', description: '平台列表（逗号分隔）', required: false, type: String })
  @ApiQuery({ name: 'themes', description: '内容主题列表（逗号分隔）', required: false, type: String })
  @ApiQuery({ name: 'limit', description: '返回结果数量限制', required: false, type: Number })
  @ApiResponse({
    status: HttpStatus.OK,
    description: '推荐成功',
    type: [InfluencerCurrent],
  })
  async getRecommendations(
    @Query('minFollower') minFollower?: number,
    @Query('maxFollower') maxFollower?: number,
    @Query('platforms') platforms?: string,
    @Query('themes') themes?: string,
    @Query('limit') limit?: number,
  ): Promise<InfluencerCurrent[]> {
    this.logger.log('获取推荐达人');
    
    const criteria = {
      minFollower,
      maxFollower,
      platforms: platforms ? platforms.split(',').map(p => p.trim()) : undefined,
      themes: themes ? themes.split(',').map(t => t.trim()) : undefined,
      limit,
    };
    
    return await this.influencerService.getRecommendations(criteria);
  }

  @Get('all-data')
  @ApiOperation({ summary: '获取所有达人数据（不分页）' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: '成功获取所有达人数据',
    type: [InfluencerCurrent],
  })
  async findAllData() {
    return await this.influencerService.findAllData();
  }

  @Get(':id')
  @ApiOperation({ summary: '获取达人详情', description: '根据ID获取达人详细信息' })
  @ApiParam({ name: 'id', description: '达人ID', type: 'string' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: '查询成功',
    type: InfluencerCurrent,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: '达人不存在',
  })
  async findOne(@Param('id', ParseUUIDPipe) id: string): Promise<InfluencerCurrent> {
    this.logger.log(`查询达人详情: ${id}`);
    return await this.influencerService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: '更新达人信息', description: '根据ID更新达人信息' })
  @ApiParam({ name: 'id', description: '达人ID', type: 'string' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: '更新成功',
    type: InfluencerCurrent,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: '达人不存在',
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: '请求参数错误',
  })
  @ApiBody({ type: UpdateInfluencerCurrentDto })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateInfluencerDto: UpdateInfluencerCurrentDto,
  ): Promise<InfluencerCurrent> {
    this.logger.log(`更新达人信息: ${id}`);
    return await this.influencerService.update(id, updateInfluencerDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除达人', description: '根据ID删除达人' })
  @ApiParam({ name: 'id', description: '达人ID', type: 'string' })
  @ApiResponse({
    status: HttpStatus.NO_CONTENT,
    description: '删除成功',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: '达人不存在',
  })
  async remove(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    this.logger.log(`删除达人: ${id}`);
    await this.influencerService.remove(id);
  }

  @Delete()
  @ApiOperation({ summary: '批量删除达人', description: '根据ID列表批量删除达人' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        ids: {
          type: 'array',
          items: { type: 'string' },
          description: '达人ID列表',
        },
      },
      required: ['ids'],
    },
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: '批量删除完成',
    schema: {
      type: 'object',
      properties: {
        deletedCount: { type: 'number', description: '成功删除的数量' },
        failedIds: {
          type: 'array',
          items: { type: 'string' },
          description: '删除失败的ID列表',
        },
      },
    },
  })
  async removeBatch(@Body('ids') ids: string[]): Promise<{ deletedCount: number; failedIds: string[] }> {
    this.logger.log(`批量删除达人: ${ids.length} 个`);
    return await this.influencerService.removeBatch(ids);
  }
}