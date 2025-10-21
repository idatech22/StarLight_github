import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { InjectRepository, InjectDataSource } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder, In, DataSource } from 'typeorm';
import { InfluencerAuthor } from '../../database/entities/influencer-author.entity';
import { Tag } from '../../database/entities/tag.entity';
import { CreateInfluencerDto, UpdateInfluencerDto, QueryInfluencerDto, SortOrder } from './dto';

export interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

@Injectable()
export class InfluencerService {
  private readonly logger = new Logger(InfluencerService.name);

  constructor(
    @InjectRepository(InfluencerAuthor, 'postgres')
    private readonly influencerRepository: Repository<InfluencerAuthor>,
    @InjectRepository(Tag, 'mysql')
    private readonly tagRepository: Repository<Tag>,
    @InjectDataSource('mysql')
    private readonly mysqlDataSource: DataSource,
    @InjectDataSource('postgres')
    private readonly postgresDataSource: DataSource,
  ) {}

  /**
   * 创建达人数据（同时写入两个数据库）
   */
  async create(createInfluencerDto: CreateInfluencerDto): Promise<InfluencerAuthor> {
    try {
      // 检查star_id是否已存在
      if (createInfluencerDto.star_id) {
        const existing = await this.influencerRepository.findOne({
          where: { star_id: createInfluencerDto.star_id }
        });
        if (existing) {
          throw new BadRequestException(`达人ID ${createInfluencerDto.star_id} 已存在`);
        }
      }

      // 先写入PostgreSQL
      const influencer = this.influencerRepository.create(createInfluencerDto);
      const savedInfluencer = await this.influencerRepository.save(influencer);

      // 同步写入MySQL
      await this.syncToMySQL(savedInfluencer);

      return savedInfluencer;
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new BadRequestException('创建达人数据失败: ' + error.message);
    }
  }

  /**
   * 分页查询达人数据（支持复杂筛选）
   */
  async findAll(queryDto: QueryInfluencerDto): Promise<PaginatedResult<InfluencerAuthor>> {
    const { page = 1, limit = 20, sort_by = 'created_at', sort_order = SortOrder.DESC } = queryDto;
    
    // 处理 tag_ids[] 格式的参数
    let tagIds = queryDto.tag_ids;
    if (!tagIds || tagIds.length === 0) {
      if (queryDto['tag_ids[]'] && queryDto['tag_ids[]'].length > 0) {
        tagIds = queryDto['tag_ids[]'];
      }
    }
    
    console.log('Service received queryDto:', queryDto);
    console.log('Original tag_ids:', queryDto.tag_ids);
    console.log('Original tag_ids[]:', queryDto['tag_ids[]']);
    console.log('Processed tagIds:', tagIds);
    
    const queryBuilder = this.influencerRepository.createQueryBuilder('influencer');

    // 应用筛选条件
    this.applyFilters(queryBuilder, queryDto);

    // 处理标签筛选
    if (tagIds && tagIds.length > 0) {
      await this.applyTagFilters(queryBuilder, tagIds);
    }

    // 应用排序
    this.applySorting(queryBuilder, sort_by, sort_order);

    // 获取总数
    const total = await queryBuilder.getCount();

    // 应用分页
    queryBuilder
      .skip((page - 1) * limit)
      .take(limit);

    const data = await queryBuilder.getMany();

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  /**
   * 根据star_id查询单个达人数据
   */
  async findOne(starId: string): Promise<InfluencerAuthor> {
    const influencer = await this.influencerRepository.findOne({
      where: { star_id: starId }
    });

    if (!influencer) {
      throw new NotFoundException(`星图ID为 ${starId} 的达人数据不存在`);
    }

    return influencer;
  }

  /**
   * 根据star_id查询达人数据
   */
  async findByStarId(starId: string): Promise<InfluencerAuthor> {
    const influencer = await this.influencerRepository.findOne({
      where: { star_id: starId }
    });

    if (!influencer) {
      throw new NotFoundException(`星图ID为 ${starId} 的达人数据不存在`);
    }

    return influencer;
  }

  /**
   * 更新达人数据
   */
  async update(starId: string, updateInfluencerDto: UpdateInfluencerDto): Promise<InfluencerAuthor> {
    const influencer = await this.findOne(starId);

    // 如果更新star_id，检查是否与其他记录冲突
    if (updateInfluencerDto.star_id && updateInfluencerDto.star_id !== influencer.star_id) {
      const existing = await this.influencerRepository.findOne({
        where: { star_id: updateInfluencerDto.star_id }
      });
      if (existing && existing.star_id !== starId) {
        throw new BadRequestException(`达人ID ${updateInfluencerDto.star_id} 已存在`);
      }
    }

    try {
      Object.assign(influencer, updateInfluencerDto);
      influencer.updated_at = new Date();
      return await this.influencerRepository.save(influencer);
    } catch (error) {
      throw new BadRequestException('更新达人数据失败: ' + error.message);
    }
  }

  /**
   * 删除达人数据
   */
  async remove(starId: string): Promise<void> {
    const influencer = await this.findOne(starId);
    
    try {
      await this.influencerRepository.remove(influencer);
    } catch (error) {
      throw new BadRequestException('删除达人数据失败: ' + error.message);
    }
  }

  /**
   * 批量删除达人数据
   */
  async removeBatch(starIds: string[]): Promise<void> {
    if (!starIds || starIds.length === 0) {
      throw new BadRequestException('请提供要删除的星图ID列表');
    }

    try {
      await this.influencerRepository.delete({ star_id: In(starIds) });
    } catch (error) {
      throw new BadRequestException('批量删除达人数据失败: ' + error.message);
    }
  }

  /**
   * 获取统计信息
   */
  async getStatistics(): Promise<any> {
    const queryBuilder = this.influencerRepository.createQueryBuilder('influencer');

    const [
      total,
      maleCount,
      femaleCount,
      personalCount,
      institutionCount,
      eCommerceCount,
      excellentCount,
      blackHorseCount,
      coCreateCount,
      cpmProjectCount,
      shortDramaCount,
    ] = await Promise.all([
      queryBuilder.getCount(),
      queryBuilder.clone().where('influencer.gender = :gender', { gender: 1 }).getCount(),
      queryBuilder.clone().where('influencer.gender = :gender', { gender: 2 }).getCount(),
      queryBuilder.clone().where('influencer.author_type = :type', { type: 1 }).getCount(),
      queryBuilder.clone().where('influencer.author_type = :type', { type: 3 }).getCount(),
      queryBuilder.clone().where('influencer.e_commerce_enable = :enable', { enable: 1 }).getCount(),
      queryBuilder.clone().where('influencer.is_excellenct_author = :excellent', { excellent: 1 }).getCount(),
      queryBuilder.clone().where('influencer.is_black_horse_author = :blackHorse', { blackHorse: 1 }).getCount(),
      queryBuilder.clone().where('influencer.is_cocreate_author = :coCreate', { coCreate: 1 }).getCount(),
      queryBuilder.clone().where('influencer.is_cpm_project_author = :cpmProject', { cpmProject: 1 }).getCount(),
      queryBuilder.clone().where('influencer.is_short_drama = :shortDrama', { shortDrama: 1 }).getCount(),
    ]);

    return {
      total,
      gender: {
        male: maleCount,
        female: femaleCount,
        unknown: total - maleCount - femaleCount,
      },
      authorType: {
        personal: personalCount,
        institution: institutionCount,
      },
      features: {
        eCommerce: eCommerceCount,
        excellent: excellentCount,
        blackHorse: blackHorseCount,
        coCreate: coCreateCount,
        cpmProject: cpmProjectCount,
        shortDrama: shortDramaCount,
      },
    };
  }

  /**
   * 应用基础筛选条件
   */
  private applyFilters(queryBuilder: SelectQueryBuilder<InfluencerAuthor>, queryDto: QueryInfluencerDto): void {
    const {
      search,
      city,
      province,
      author_type,
      gender,
      min_follower,
      max_follower,
      min_star_index,
      max_star_index,
      min_price_1_20,
      max_price_1_20,
      min_price_20_60,
      max_price_20_60,
      min_price_60,
      max_price_60,
      e_commerce_enable,
      is_excellenct_author,
      is_black_horse_author,
      is_cocreate_author,
      is_cpm_project_author,
      is_short_drama,
      start_date,
      end_date,
    } = queryDto;

    // 搜索昵称
    if (search) {
      queryBuilder.andWhere('influencer.nick_name LIKE :search', { search: `%${search}%` });
    }

    // 城市筛选
    if (city) {
      queryBuilder.andWhere('influencer.city = :city', { city });
    }

    // 省份筛选
    if (province) {
      queryBuilder.andWhere('influencer.province = :province', { province });
    }

    // 达人类型筛选
    if (author_type !== undefined) {
      queryBuilder.andWhere('influencer.author_type = :author_type', { author_type });
    }

    // 性别筛选
    if (gender !== undefined) {
      queryBuilder.andWhere('influencer.gender = :gender', { gender });
    }

    // 粉丝数范围筛选
    if (min_follower !== undefined) {
      queryBuilder.andWhere('influencer.follower >= :min_follower', { min_follower });
    }
    if (max_follower !== undefined) {
      queryBuilder.andWhere('influencer.follower <= :max_follower', { max_follower });
    }

    // 星图指数范围筛选
    if (min_star_index !== undefined) {
      queryBuilder.andWhere('influencer.star_index >= :min_star_index', { min_star_index });
    }
    if (max_star_index !== undefined) {
      queryBuilder.andWhere('influencer.star_index <= :max_star_index', { max_star_index });
    }

    // 1-20秒报价范围筛选
    if (min_price_1_20 !== undefined) {
      queryBuilder.andWhere('influencer.price_1_20 >= :min_price_1_20', { min_price_1_20 });
    }
    if (max_price_1_20 !== undefined) {
      queryBuilder.andWhere('influencer.price_1_20 <= :max_price_1_20', { max_price_1_20 });
    }

    // 20-60秒报价范围筛选
    if (min_price_20_60 !== undefined) {
      queryBuilder.andWhere('influencer.price_20_60 >= :min_price_20_60', { min_price_20_60 });
    }
    if (max_price_20_60 !== undefined) {
      queryBuilder.andWhere('influencer.price_20_60 <= :max_price_20_60', { max_price_20_60 });
    }

    // 60秒以上报价范围筛选
    if (min_price_60 !== undefined) {
      queryBuilder.andWhere('influencer.price_60 >= :min_price_60', { min_price_60 });
    }
    if (max_price_60 !== undefined) {
      queryBuilder.andWhere('influencer.price_60 <= :max_price_60', { max_price_60 });
    }

    // 电商功能筛选
    if (e_commerce_enable !== undefined) {
      queryBuilder.andWhere('influencer.e_commerce_enable = :e_commerce_enable', { e_commerce_enable });
    }

    // 优质达人筛选
    if (is_excellenct_author !== undefined) {
      queryBuilder.andWhere('influencer.is_excellenct_author = :is_excellenct_author', { is_excellenct_author });
    }

    // 黑马达人筛选
    if (is_black_horse_author !== undefined) {
      queryBuilder.andWhere('influencer.is_black_horse_author = :is_black_horse_author', { is_black_horse_author });
    }

    // 共创达人筛选
    if (is_cocreate_author !== undefined) {
      queryBuilder.andWhere('influencer.is_cocreate_author = :is_cocreate_author', { is_cocreate_author });
    }

    // CPM项目达人筛选
    if (is_cpm_project_author !== undefined) {
      queryBuilder.andWhere('influencer.is_cpm_project_author = :is_cpm_project_author', { is_cpm_project_author });
    }

    // 短剧达人筛选
    if (is_short_drama !== undefined) {
      queryBuilder.andWhere('influencer.is_short_drama = :is_short_drama', { is_short_drama });
    }

    // 日期范围筛选
    if (start_date) {
      queryBuilder.andWhere('DATE(influencer.created_at) >= :start_date', { start_date });
    }
    if (end_date) {
      queryBuilder.andWhere('DATE(influencer.created_at) <= :end_date', { end_date });
    }
  }

  /**
   * 应用标签筛选
   */
  private async applyTagFilters(queryBuilder: SelectQueryBuilder<InfluencerAuthor>, tagIds: number[]): Promise<void> {
    console.log('=== applyTagFilters DEBUG START ===');
    console.log('applyTagFilters called with tagIds:', tagIds);
    
    // 验证标签是否存在并获取标签名称
    const existingTags = await this.tagRepository.find({
      where: { id: In(tagIds) }
    });

    if (existingTags.length !== tagIds.length) {
      const existingTagIds = existingTags.map(tag => tag.id);
      const missingTagIds = tagIds.filter(id => !existingTagIds.includes(id));
      throw new BadRequestException(`标签ID不存在: ${missingTagIds.join(', ')}`);
    }

    console.log('Found existing tags:', existingTags.map(tag => ({ id: tag.id, name: tag.name })));

    // 获取所有相关的子标签名称
    // 对于每个选中的标签，我们需要找到所有属于该标签的具体标签名称
    const allChildTagNames = new Set<string>();
    
    for (const tag of existingTags) {
      // 查找所有以该标签为父级的子标签
      const childTags = await this.tagRepository.find({
        where: { parentId: tag.id }
      });
      
      // 添加当前标签名称
      allChildTagNames.add(tag.name);
      
      // 添加所有子标签名称
      for (const childTag of childTags) {
        allChildTagNames.add(childTag.name);
        
        // 如果子标签还有子标签，也要包含进来
        const grandChildTags = await this.tagRepository.find({
          where: { parentId: childTag.id }
        });
        
        for (const grandChildTag of grandChildTags) {
          allChildTagNames.add(grandChildTag.name);
        }
      }
    }
    
    const tagNamesArray = Array.from(allChildTagNames);
    console.log('All related tag names for filtering:', tagNamesArray);
    
    // 先检查数据库中实际有哪些tags_relation内容
    const sampleQuery = this.influencerRepository.createQueryBuilder('sample')
      .select('sample.tags_relation')
      .where('sample.tags_relation IS NOT NULL')
      .andWhere('sample.tags_relation != \'\'')
      .limit(10);
    
    const sampleResults = await sampleQuery.getRawMany();
    console.log('Sample tags_relation values:', sampleResults.map(r => r.tags_relation));
    
    // 构建标签筛选条件 - 使用OR逻辑（并集）
    // tags_relation字段存储的是JSON对象格式，如：{"影视娱乐":["明星资讯"]}
    // 我们需要检查JSON对象中是否包含任何一个相关的标签名称
    
    // 创建多种匹配模式来提高匹配成功率
    const allConditions: string[] = [];
    
    for (let i = 0; i < tagNamesArray.length; i++) {
      const tagName = tagNamesArray[i];
      
      // 模式1: 精确匹配 "标签名"
      const exactParamName = `exactTag${i}`;
      const exactPattern = `%"${tagName}"%`;
      queryBuilder.setParameter(exactParamName, exactPattern);
      allConditions.push(`influencer.tags_relation LIKE :${exactParamName}`);
      
      // 模式2: 匹配包含标签名的子标签（如"明星"匹配"明星资讯"）
      const partialParamName = `partialTag${i}`;
      const partialPattern = `%"${tagName}%`;
      queryBuilder.setParameter(partialParamName, partialPattern);
      allConditions.push(`influencer.tags_relation LIKE :${partialParamName}`);
      
      // 模式3: 宽松匹配，不带引号
      const looseParamName = `looseTag${i}`;
      const loosePattern = `%${tagName}%`;
      queryBuilder.setParameter(looseParamName, loosePattern);
      allConditions.push(`influencer.tags_relation LIKE :${looseParamName}`);
      
      console.log(`Tag "${tagName}" patterns:`, {
        exact: exactPattern,
        partial: partialPattern,
        loose: loosePattern
      });
    }

    if (allConditions.length > 0) {
      // 使用OR连接所有条件，实现并集逻辑
      const whereCondition = `(${allConditions.join(' OR ')})`;
      queryBuilder.andWhere(whereCondition);
      console.log('Applied WHERE condition (UNION logic):', whereCondition);
      
      // 添加调试：打印最终的SQL查询
      const sql = queryBuilder.getSql();
      console.log('Generated SQL:', sql);
      console.log('Query parameters:', queryBuilder.getParameters());
      
      // 测试查询是否有结果
      const testCount = await queryBuilder.getCount();
      console.log('Final query result count:', testCount);
      
      // 如果还是没有结果，输出更详细的调试信息
      if (testCount === 0) {
        console.log('Still no results found. Checking all tags_relation data...');
        
        // 获取所有tags_relation数据进行分析
        const allTagsQuery = this.influencerRepository.createQueryBuilder('all')
          .select(['all.star_id', 'all.nick_name', 'all.tags_relation'])
          .where('all.tags_relation IS NOT NULL')
          .andWhere('all.tags_relation != \'\'')
          .limit(20);
        
        const allTagsResults = await allTagsQuery.getRawMany();
        console.log('All available tags_relation data:', allTagsResults.map(r => ({
          star_id: r.star_id,
          nick_name: r.nick_name,
          tags_relation: r.tags_relation
        })));
      }
    }
    console.log('=== applyTagFilters DEBUG END ===');
  }

  /**
   * 应用排序
   */
  private applySorting(queryBuilder: SelectQueryBuilder<InfluencerAuthor>, sortBy: string, sortOrder: SortOrder): void {
    // 定义允许排序的字段
    const allowedSortFields = [
      'id', 'star_id', 'nick_name', 'follower', 'star_index',
      'price_1_20', 'price_20_60', 'price_60',
      'created_at', 'updated_at'
    ];

    const sortField = allowedSortFields.includes(sortBy) ? sortBy : 'created_at';
    queryBuilder.orderBy(`influencer.${sortField}`, sortOrder);
  }

  /**
   * 同步数据到MySQL
   */
  private async syncToMySQL(influencer: InfluencerAuthor): Promise<void> {
    try {
      const fields = Object.keys(influencer).filter(key => key !== 'id');
      const placeholders = fields.map(() => '?').join(', ');
      const values = fields.map(field => influencer[field]);

      await this.mysqlDataSource.query(
        `INSERT INTO daoren_author (${fields.join(', ')}) VALUES (${placeholders})
         ON DUPLICATE KEY UPDATE ${fields.map(field => `${field} = VALUES(${field})`).join(', ')}`,
        values
      );
    } catch (error) {
      this.logger.error('同步数据到MySQL失败:', error);
      throw error;
    }
  }
}