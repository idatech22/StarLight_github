import { Controller, Get, Param, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam } from '@nestjs/swagger';
import { RawIngestService } from './raw-ingest.service';

@ApiTags('Raw Ingest')
@Controller('raw-ingest')
export class RawIngestController {
  constructor(private readonly rawIngestService: RawIngestService) {}

  @Get('platform-item/:platformItemId/raw-payload')
  @ApiOperation({ summary: '根据platform_item_id获取raw_payload数据' })
  @ApiParam({ name: 'platformItemId', description: 'Raw ingest记录的platform_item_id', type: 'string' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: '成功获取raw_payload数据',
    schema: {
      type: 'object',
      properties: {
        raw_payload: {
          type: 'object',
          description: '原始数据载荷',
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: '未找到指定platform_item_id的记录',
  })
  async getRawPayloadByPlatformItemId(@Param('platformItemId') platformItemId: string) {
    return await this.rawIngestService.getRawPayloadByPlatformItemId(platformItemId);
  }

  @Get('platform-item/:platformItemId')
  @ApiOperation({ summary: '根据platform_item_id获取完整的raw_ingest记录' })
  @ApiParam({ name: 'platformItemId', description: 'Raw ingest记录的platform_item_id', type: 'string' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: '成功获取raw_ingest记录',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: '未找到指定platform_item_id的记录',
  })
  async findByPlatformItemId(@Param('platformItemId') platformItemId: string) {
    return await this.rawIngestService.findByPlatformItemId(platformItemId);
  }

  @Get(':id/raw-payload')
  @ApiOperation({ summary: '根据ID获取raw_payload数据' })
  @ApiParam({ name: 'id', description: 'Raw ingest记录的ID', type: 'string' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: '成功获取raw_payload数据',
    schema: {
      type: 'object',
      properties: {
        raw_payload: {
          type: 'object',
          description: '原始数据载荷',
        },
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: '未找到指定ID的记录',
  })
  async getRawPayload(@Param('id') id: string) {
    return await this.rawIngestService.getRawPayloadById(id);
  }

  @Get(':id')
  @ApiOperation({ summary: '根据ID获取完整的raw_ingest记录' })
  @ApiParam({ name: 'id', description: 'Raw ingest记录的ID', type: 'string' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: '成功获取raw_ingest记录',
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: '未找到指定ID的记录',
  })
  async findById(@Param('id') id: string) {
    return await this.rawIngestService.findById(id);
  }
}