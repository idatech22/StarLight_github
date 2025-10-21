import { MigrationInterface, QueryRunner, Table, TableIndex } from 'typeorm';

export class CreateInfluencerAuthorTable1758610867004 implements MigrationInterface {
  name = 'CreateInfluencerAuthorTable1758610867004';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // 创建达人数据表
    await queryRunner.createTable(
      new Table({
        name: 'influencer_authors',
        columns: [
          {
            name: 'star_id',
            type: 'bigint',
            isPrimary: true,
            comment: '达人唯一ID',
          },
          {
            name: 'nick_name',
            type: 'varchar',
            length: '500',
            isNullable: false,
            comment: '昵称',
          },
          {
            name: 'core_user_id',
            type: 'varchar',
            length: '200',
            isNullable: true,
            comment: '核心用户ID',
          },
          {
            name: 'avatar_uri',
            type: 'text',
            isNullable: true,
            comment: '头像链接URL',
          },
          {
            name: 'gender',
            type: 'tinyint',
            isNullable: true,
            comment: '性别(1=男,2=女)',
          },
          {
            name: 'city',
            type: 'varchar',
            length: '200',
            isNullable: true,
            comment: '城市',
          },
          {
            name: 'province',
            type: 'varchar',
            length: '200',
            isNullable: true,
            comment: '省份',
          },
          {
            name: 'author_type',
            type: 'tinyint',
            isNullable: true,
            comment: '达人类型(1=个人,3=机构)',
          },
          {
            name: 'author_status',
            type: 'tinyint',
            isNullable: true,
            comment: '账号状态',
          },
          {
            name: 'grade',
            type: 'tinyint',
            default: 0,
            comment: '达人等级',
          },
          {
            name: 'follower',
            type: 'bigint',
            default: 0,
            comment: '粉丝总数',
          },
          {
            name: 'fans_increment_within_15d',
            type: 'bigint',
            default: 0,
            comment: '15天粉丝增长数',
          },
          {
            name: 'fans_increment_within_30d',
            type: 'bigint',
            default: 0,
            comment: '30天粉丝增长数',
          },
          {
            name: 'fans_increment_rate_within_15d',
            type: 'decimal',
            precision: 20,
            scale: 10,
            default: 0,
            comment: '15天粉丝增长率',
          },
          {
            name: 'interact_rate_within_30d',
            type: 'decimal',
            precision: 20,
            scale: 10,
            default: 0,
            comment: '30天互动率',
          },
          {
            name: 'interaction_median_30d',
            type: 'bigint',
            default: 0,
            comment: '30天互动中位数',
          },
          {
            name: 'play_over_rate_within_30d',
            type: 'decimal',
            precision: 20,
            scale: 10,
            default: 0,
            comment: '30天播放完成率',
          },
          {
            name: 'vv_median_30d',
            type: 'bigint',
            default: 0,
            comment: '30天播放量中位数',
          },
          {
            name: 'star_item_count_within_30d',
            type: 'bigint',
            default: 0,
            comment: '30天内星图视频数量',
          },
          {
            name: 'star_video_cnt_90d',
            type: 'bigint',
            default: 0,
            comment: '90天星图视频总数',
          },
          {
            name: 'star_video_interact_rate_90d',
            type: 'decimal',
            precision: 20,
            scale: 10,
            default: 0,
            comment: '90天星图视频互动率',
          },
          {
            name: 'star_video_finish_vv_rate_90d',
            type: 'decimal',
            precision: 20,
            scale: 10,
            default: 0,
            comment: '90天星图视频完播率',
          },
          {
            name: 'star_video_median_vv_90d',
            type: 'bigint',
            default: 0,
            comment: '90天星图视频播放中位数',
          },
          {
            name: 'content_theme_labels_180d',
            type: 'text',
            isNullable: true,
            comment: '180天内容主题标签JSON字符串',
          },
          {
            name: 'tags_relation',
            type: 'text',
            isNullable: true,
            comment: '达人标签关系JSON字符串',
          },
          {
            name: 'price_1_20',
            type: 'decimal',
            precision: 20,
            scale: 4,
            default: 0,
            comment: '1-20秒视频报价',
          },
          {
            name: 'price_20_60',
            type: 'decimal',
            precision: 20,
            scale: 4,
            default: 0,
            comment: '20-60秒视频报价',
          },
          {
            name: 'price_60',
            type: 'decimal',
            precision: 20,
            scale: 4,
            default: 0,
            comment: '60秒以上视频报价',
          },
          {
            name: 'assign_task_price_list',
            type: 'varchar',
            length: '1000',
            isNullable: true,
            comment: '指派任务价格区间',
          },
          {
            name: 'expected_play_num',
            type: 'bigint',
            default: 0,
            comment: '预期播放量',
          },
          {
            name: 'expected_natural_play_num',
            type: 'bigint',
            default: 0,
            comment: '预期自然播放量',
          },
          {
            name: 'star_index',
            type: 'decimal',
            precision: 20,
            scale: 10,
            default: 0,
            comment: '星图指数',
          },
          {
            name: 'prospective_1_20_cpm',
            type: 'decimal',
            precision: 20,
            scale: 6,
            default: 0,
            comment: '1-20秒预期CPM',
          },
          {
            name: 'prospective_20_60_cpm',
            type: 'decimal',
            precision: 20,
            scale: 6,
            default: 0,
            comment: '20-60秒预期CPM',
          },
          {
            name: 'prospective_60_cpm',
            type: 'decimal',
            precision: 20,
            scale: 6,
            default: 0,
            comment: '60秒以上预期CPM',
          },
          {
            name: 'promotion_prospective_1_20_cpm',
            type: 'decimal',
            precision: 20,
            scale: 6,
            default: 0,
            comment: '推广1-20秒预期CPM',
          },
          {
            name: 'promotion_prospective_20_60_cpm',
            type: 'decimal',
            precision: 20,
            scale: 6,
            default: 0,
            comment: '推广20-60秒预期CPM',
          },
          {
            name: 'promotion_prospective_60_cpm',
            type: 'decimal',
            precision: 20,
            scale: 6,
            default: 0,
            comment: '推广60秒以上预期CPM',
          },
          {
            name: 'promotion_prospective_vv',
            type: 'bigint',
            default: 0,
            comment: '推广预期播放量',
          },
          {
            name: 'e_commerce_enable',
            type: 'tinyint',
            default: 0,
            comment: '是否开通电商功能',
          },
          {
            name: 'author_ecom_level',
            type: 'varchar',
            length: '50',
            isNullable: true,
            comment: '电商等级(L1-L6)',
          },
          {
            name: 'ecom_gmv_30d_range',
            type: 'varchar',
            length: '200',
            isNullable: true,
            comment: '30天GMV范围',
          },
          {
            name: 'ecom_avg_order_value_30d_range',
            type: 'varchar',
            length: '200',
            isNullable: true,
            comment: '30天平均订单价值',
          },
          {
            name: 'ecom_gpm_30d_range',
            type: 'varchar',
            length: '200',
            isNullable: true,
            comment: '30天毛利率范围',
          },
          {
            name: 'ecom_video_product_num_30d',
            type: 'bigint',
            default: 0,
            comment: '30天带货视频数',
          },
          {
            name: 'star_ecom_video_num_30d',
            type: 'bigint',
            default: 0,
            comment: '30天星图带货视频数',
          },
          {
            name: 'link_convert_index',
            type: 'decimal',
            precision: 20,
            scale: 6,
            default: 0,
            comment: '链接转化指数',
          },
          {
            name: 'link_convert_index_by_industry',
            type: 'decimal',
            precision: 20,
            scale: 6,
            default: 0,
            comment: '行业链接转化指数',
          },
          {
            name: 'link_shopping_index',
            type: 'decimal',
            precision: 20,
            scale: 6,
            default: 0,
            comment: '购物指数',
          },
          {
            name: 'link_spread_index',
            type: 'decimal',
            precision: 20,
            scale: 6,
            default: 0,
            comment: '传播指数',
          },
          {
            name: 'link_spread_index_by_industry',
            type: 'decimal',
            precision: 20,
            scale: 6,
            default: 0,
            comment: '行业传播指数',
          },
          {
            name: 'link_star_index',
            type: 'decimal',
            precision: 20,
            scale: 6,
            default: 0,
            comment: '链接星图指数',
          },
          {
            name: 'link_star_index_by_industry',
            type: 'decimal',
            precision: 20,
            scale: 6,
            default: 0,
            comment: '行业链接星图指数',
          },
          {
            name: 'link_recommend_index_by_industry',
            type: 'decimal',
            precision: 20,
            scale: 6,
            default: 0,
            comment: '行业推荐指数',
          },
          {
            name: 'search_after_view_index_by_industry',
            type: 'decimal',
            precision: 20,
            scale: 6,
            default: 0,
            comment: '搜索后观看指数',
          },
          {
            name: 'is_excellenct_author',
            type: 'tinyint',
            default: 0,
            comment: '是否优质达人',
          },
          {
            name: 'star_excellent_author',
            type: 'tinyint',
            default: 0,
            comment: '星图优质达人标识',
          },
          {
            name: 'author_avatar_frame_icon',
            type: 'varchar',
            length: '100',
            isNullable: true,
            comment: '头像框等级',
          },
          {
            name: 'is_black_horse_author',
            type: 'tinyint',
            default: 0,
            comment: '是否黑马达人',
          },
          {
            name: 'is_cocreate_author',
            type: 'tinyint',
            default: 0,
            comment: '是否共创达人',
          },
          {
            name: 'is_cpm_project_author',
            type: 'tinyint',
            default: 0,
            comment: '是否CPM项目达人',
          },
          {
            name: 'is_short_drama',
            type: 'tinyint',
            default: 0,
            comment: '是否短剧达人',
          },
          {
            name: 'star_whispers_author',
            type: 'tinyint',
            default: 0,
            comment: '星图私信达人',
          },
          {
            name: 'local_lower_threshold_author',
            type: 'tinyint',
            default: 0,
            comment: '本地低门槛达人',
          },
          {
            name: 'burst_text_rate',
            type: 'decimal',
            precision: 20,
            scale: 10,
            default: 0,
            comment: '爆文率',
          },
          {
            name: 'brand_boost_vv',
            type: 'bigint',
            default: 0,
            comment: '品牌提升播放量',
          },
          {
            name: 'video_brand_boost',
            type: 'tinyint',
            default: 0,
            comment: '视频品牌提升',
          },
          {
            name: 'video_brand_boost_vv',
            type: 'bigint',
            default: 0,
            comment: '视频品牌提升播放量',
          },
          {
            name: 'expected_cpa3_level',
            type: 'tinyint',
            default: 0,
            comment: '预期CPA3等级',
          },
          {
            name: 'game_type',
            type: 'varchar',
            length: '500',
            isNullable: true,
            comment: '游戏类型',
          },
          {
            name: 'star_component_install_finish_cnt_90d',
            type: 'bigint',
            default: 0,
            comment: '90天组件安装完成数',
          },
          {
            name: 'star_component_link_click_cnt_90d',
            type: 'bigint',
            default: 0,
            comment: '90天组件链接点击数',
          },
          {
            name: 'star_video_install_ge_1_cnt_90d',
            type: 'bigint',
            default: 0,
            comment: '90天视频安装>=1次数',
          },
          {
            name: 'last_10_items',
            type: 'text',
            isNullable: true,
            comment: '最近10个视频详细数据JSON字符串',
          },
          {
            name: 'items',
            type: 'text',
            isNullable: true,
            comment: '热门视频列表JSON字符串',
          },
          {
            name: 'task_infos',
            type: 'text',
            isNullable: true,
            comment: '任务信息和价格列表JSON字符串',
          },
          {
            name: 'crawled_at',
            type: 'date',
            isNullable: false,
            comment: '爬取日期',
          },
          {
            name: 'page_num',
            type: 'bigint',
            default: 0,
            comment: '来源页码',
          },
          {
            name: 'source_url',
            type: 'varchar',
            length: '2000',
            isNullable: true,
            comment: '来源URL',
          },
          {
            name: 'created_at',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
            comment: '创建时间',
          },
          {
            name: 'updated_at',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
            onUpdate: 'CURRENT_TIMESTAMP',
            comment: '更新时间',
          },
        ],
      }),
      true,
    );

    // 创建索引
    await queryRunner.createIndex(
      'influencer_authors',
      new TableIndex({
        name: 'IDX_INFLUENCER_NICK_NAME',
        columnNames: ['nick_name'],
      }),
    );

    await queryRunner.createIndex(
      'influencer_authors',
      new TableIndex({
        name: 'IDX_INFLUENCER_FOLLOWER',
        columnNames: ['follower'],
      }),
    );

    await queryRunner.createIndex(
      'influencer_authors',
      new TableIndex({
        name: 'IDX_INFLUENCER_STAR_INDEX',
        columnNames: ['star_index'],
      }),
    );

    await queryRunner.createIndex(
      'influencer_authors',
      new TableIndex({
        name: 'IDX_INFLUENCER_LOCATION',
        columnNames: ['city', 'province'],
      }),
    );

    await queryRunner.createIndex(
      'influencer_authors',
      new TableIndex({
        name: 'IDX_INFLUENCER_AUTHOR_TYPE',
        columnNames: ['author_type'],
      }),
    );

    await queryRunner.createIndex(
      'influencer_authors',
      new TableIndex({
        name: 'IDX_INFLUENCER_CRAWLED_AT',
        columnNames: ['crawled_at'],
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // 删除索引
    await queryRunner.dropIndex('influencer_authors', 'IDX_INFLUENCER_CRAWLED_AT');
    await queryRunner.dropIndex('influencer_authors', 'IDX_INFLUENCER_AUTHOR_TYPE');
    await queryRunner.dropIndex('influencer_authors', 'IDX_INFLUENCER_LOCATION');
    await queryRunner.dropIndex('influencer_authors', 'IDX_INFLUENCER_STAR_INDEX');
    await queryRunner.dropIndex('influencer_authors', 'IDX_INFLUENCER_FOLLOWER');
    await queryRunner.dropIndex('influencer_authors', 'IDX_INFLUENCER_NICK_NAME');

    // 删除表
    await queryRunner.dropTable('influencer_authors');
  }
}