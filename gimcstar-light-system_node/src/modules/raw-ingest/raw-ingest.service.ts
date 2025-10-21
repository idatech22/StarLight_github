import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RawIngest } from '../../database/entities/raw-ingest.entity';

@Injectable()
export class RawIngestService {
  constructor(
    @InjectRepository(RawIngest, 'postgres')
    private readonly rawIngestRepository: Repository<RawIngest>,
  ) {}

  /**
   * 根据platform_item_id获取raw_payload数据
   * @param platformItemId - raw_ingest记录的platform_item_id
   * @returns raw_payload数据
   */
  async getRawPayloadByPlatformItemId(platformItemId: string): Promise<{ raw_payload: any }> {
    const rawIngest = await this.rawIngestRepository.findOne({
      where: { platform_item_id: platformItemId },
      select: ['raw_payload'],
    });

    if (!rawIngest) {
      throw new NotFoundException(`Raw ingest record with platform_item_id ${platformItemId} not found`);
    }

    return { raw_payload: rawIngest.raw_payload };
  }

  /**
   * 根据platform_item_id获取完整的raw_ingest记录
   * @param platformItemId - raw_ingest记录的platform_item_id
   * @returns 完整的raw_ingest记录
   */
  async findByPlatformItemId(platformItemId: string): Promise<RawIngest> {
    const rawIngest = await this.rawIngestRepository.findOne({
      where: { platform_item_id: platformItemId },
    });

    if (!rawIngest) {
      throw new NotFoundException(`Raw ingest record with platform_item_id ${platformItemId} not found`);
    }

    return rawIngest;
  }

  /**
   * 根据ID获取raw_payload数据
   * @param id - raw_ingest记录的ID
   * @returns raw_payload数据
   */
  async getRawPayloadById(id: string): Promise<{ raw_payload: any }> {
    const rawIngest = await this.rawIngestRepository.findOne({
      where: { ingest_id: id },
      select: ['raw_payload'],
    });

    if (!rawIngest) {
      throw new NotFoundException(`Raw ingest record with ID ${id} not found`);
    }

    return { raw_payload: rawIngest.raw_payload };
  }

  /**
   * 根据ID获取完整的raw_ingest记录
   * @param id - raw_ingest记录的ID
   * @returns 完整的raw_ingest记录
   */
  async findById(id: string): Promise<RawIngest> {
    const rawIngest = await this.rawIngestRepository.findOne({
      where: { ingest_id: id },
    });

    if (!rawIngest) {
      throw new NotFoundException(`Raw ingest record with ID ${id} not found`);
    }

    return rawIngest;
  }
}