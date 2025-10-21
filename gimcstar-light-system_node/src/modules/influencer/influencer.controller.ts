import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  ParseIntPipe,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiQuery,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { InfluencerService } from './influencer.service';
import { CreateInfluencerDto, UpdateInfluencerDto, QueryInfluencerDto } from './dto';
import { InfluencerAuthor } from '../../database/entities/influencer-author.entity';
import { JwtAuthGuard } from '../../common/guards/auth.guard';

@ApiTags('达人数据管理')
@Controller('influencer')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class InfluencerController {
  constructor(private readonly influencerService: InfluencerService) {}

  @Post()
  @ApiOperation({ summary: '创建达人数据' })
  @ApiResponse({
    status: 201,
    description: '达人数据创建成功',
    type: InfluencerAuthor,
  })
  @ApiResponse({ status: 400, description: '请求参数错误' })
  @ApiResponse({ status: 401, description: '未授权访问' })
  async create(@Body() createInfluencerDto: CreateInfluencerDto): Promise<InfluencerAuthor> {
    return this.influencerService.create(createInfluencerDto);
  }

  @Get()
  @ApiOperation({ summary: '分页查询达人数据' })
  @ApiResponse({
    status: 200,
    description: '查询成功',
    schema: {
      type: 'object',
      properties: {
        code: { type: 'number', example: 200 },
        message: { type: 'string', example: '操作成功' },
        data: {
          type: 'array',
          items: { $ref: '#/components/schemas/InfluencerAuthor' },
        },
        pagination: {
          type: 'object',
          properties: {
            page: { type: 'number', description: '当前页码' },
            pageSize: { type: 'number', description: '每页数量' },
            total: { type: 'number', description: '总记录数' },
            totalPages: { type: 'number', description: '总页数' },
            hasNext: { type: 'boolean', description: '是否有下一页' },
            hasPrev: { type: 'boolean', description: '是否有上一页' },
          },
        },
        traceId: { type: 'string', example: 'trace-123456' },
        timestamp: { type: 'number', example: 1640995200000 },
      },
    },
  })
  @ApiResponse({ status: 401, description: '未授权访问' })
  async findAll(@Query() queryDto: QueryInfluencerDto) {
    const result = await this.influencerService.findAll(queryDto);
    // 使用标准响应格式，与其他接口保持一致
    return {
      code: 200,
      message: '查询成功',
      data: result.data,
      pagination: {
        page: result.page,
        pageSize: result.limit,
        total: result.total,
        totalPages: result.totalPages,
        hasNext: result.page < result.totalPages,
        hasPrev: result.page > 1,
      },
      traceId: require('uuid').v4(),
      timestamp: Date.now(),
    };
  }

  @Get('statistics')
  @ApiOperation({ summary: '获取达人数据统计信息' })
  @ApiResponse({
    status: 200,
    description: '统计信息获取成功',
    schema: {
      type: 'object',
      properties: {
        total: { type: 'number', description: '总数量' },
        gender: {
          type: 'object',
          properties: {
            male: { type: 'number', description: '男性数量' },
            female: { type: 'number', description: '女性数量' },
            unknown: { type: 'number', description: '未知性别数量' },
          },
        },
        authorType: {
          type: 'object',
          properties: {
            personal: { type: 'number', description: '个人达人数量' },
            institution: { type: 'number', description: '机构达人数量' },
          },
        },
        features: {
          type: 'object',
          properties: {
            eCommerce: { type: 'number', description: '开通电商功能数量' },
            excellent: { type: 'number', description: '优质达人数量' },
            blackHorse: { type: 'number', description: '黑马达人数量' },
            coCreate: { type: 'number', description: '共创达人数量' },
            cpmProject: { type: 'number', description: 'CPM项目达人数量' },
            shortDrama: { type: 'number', description: '短剧达人数量' },
          },
        },
      },
    },
  })
  @ApiResponse({ status: 401, description: '未授权访问' })
  async getStatistics() {
    return this.influencerService.getStatistics();
  }



  @Get(':starId')
  @ApiOperation({ summary: '根据星图ID查询达人数据' })
  @ApiParam({ name: 'starId', description: '星图ID' })
  @ApiResponse({
    status: 200,
    description: '查询成功',
    type: InfluencerAuthor,
  })
  @ApiResponse({ status: 404, description: '达人数据不存在' })
  @ApiResponse({ status: 401, description: '未授权访问' })
  async findOne(@Param('starId') starId: string): Promise<InfluencerAuthor> {
    return this.influencerService.findOne(starId);
  }

  @Patch(':starId')
  @ApiOperation({ summary: '更新达人数据' })
  @ApiParam({ name: 'starId', description: '星图ID' })
  @ApiResponse({
    status: 200,
    description: '更新成功',
    type: InfluencerAuthor,
  })
  @ApiResponse({ status: 400, description: '请求参数错误' })
  @ApiResponse({ status: 404, description: '达人数据不存在' })
  @ApiResponse({ status: 401, description: '未授权访问' })
  async update(
    @Param('starId') starId: string,
    @Body() updateInfluencerDto: UpdateInfluencerDto,
  ): Promise<InfluencerAuthor> {
    return this.influencerService.update(starId, updateInfluencerDto);
  }

  @Delete(':starId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: '删除达人数据' })
  @ApiParam({ name: 'starId', description: '星图ID' })
  @ApiResponse({ status: 204, description: '删除成功' })
  @ApiResponse({ status: 404, description: '达人数据不存在' })
  @ApiResponse({ status: 401, description: '未授权访问' })
  async remove(@Param('starId') starId: string): Promise<void> {
    return this.influencerService.remove(starId);
  }

  @Delete()
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: '批量删除达人数据' })
  @ApiQuery({
    name: 'starIds',
    description: '要删除的星图ID列表，用逗号分隔',
    example: '123456,789012,345678',
  })
  @ApiResponse({ status: 204, description: '批量删除成功' })
  @ApiResponse({ status: 400, description: '请求参数错误' })
  @ApiResponse({ status: 401, description: '未授权访问' })
  async removeBatch(@Query('starIds') starIdsStr: string): Promise<void> {
    if (!starIdsStr) {
      throw new Error('请提供要删除的星图ID列表');
    }
    
    const starIds = starIdsStr.split(',').map(id => id.trim()).filter(id => id);

    return this.influencerService.removeBatch(starIds);
  }
}