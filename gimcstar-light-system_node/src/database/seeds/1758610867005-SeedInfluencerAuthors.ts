import { DataSource } from 'typeorm';
import { InfluencerAuthor } from '../entities/influencer-author.entity';
import * as fs from 'fs';
import * as path from 'path';
import csv from 'csv-parser';

export class SeedInfluencerAuthors1758610867005 {
  public async up(dataSource: DataSource): Promise<void> {
    console.log('🌱 开始导入达人数据...');

    const csvFilePath = path.join(__dirname, '../../../DBcsv/daoren_author.csv');
    
    // 检查CSV文件是否存在
    if (!fs.existsSync(csvFilePath)) {
      console.log(`⚠️  CSV文件不存在: ${csvFilePath}`);
      return;
    }

    const influencerRepository = dataSource.getRepository(InfluencerAuthor);
    
    // 清空现有数据
    await influencerRepository.clear();
    console.log('🗑️  已清空现有达人数据');

    const influencers: Partial<InfluencerAuthor>[] = [];
    let processedCount = 0;

    return new Promise((resolve, reject) => {
      fs.createReadStream(csvFilePath)
        .pipe(csv())
        .on('data', (row) => {
          try {
            // 解析CSV行数据
            const influencer: Partial<InfluencerAuthor> = {
              star_id: row.star_id || '',
              nick_name: row.nick_name || '',
              core_user_id: row.core_user_id || null,
              avatar_uri: row.avatar_uri || null,
              gender: row.gender ? parseInt(row.gender) : undefined,
              city: row.city || null,
              province: row.province || null,
              author_type: row.author_type ? parseInt(row.author_type) : undefined,
              account_status: row.author_status ? parseInt(row.author_status) : undefined,
              author_level: row.grade ? parseInt(row.grade) : 0,
              follower: row.follower ? parseInt(row.follower) : 0,
              fans_increment_within_15d: row.fans_increment_within_15d ? parseInt(row.fans_increment_within_15d) : 0,
              fans_increment_within_30d: row.fans_increment_within_30d ? parseInt(row.fans_increment_within_30d) : 0,
              fans_increment_rate_within_15d: row.fans_increment_rate_within_15d ? parseFloat(row.fans_increment_rate_within_15d) : 0,
              interact_rate_within_30d: row.interact_rate_within_30d ? parseFloat(row.interact_rate_within_30d) : 0,
              interaction_median_30d: row.interaction_median_30d ? parseInt(row.interaction_median_30d) : 0,
              play_over_rate_within_30d: row.play_over_rate_within_30d ? parseFloat(row.play_over_rate_within_30d) : 0,
              vv_median_30d: row.vv_median_30d ? parseInt(row.vv_median_30d) : 0,
              star_item_count_within_30d: row.star_item_count_within_30d ? parseInt(row.star_item_count_within_30d) : 0,
              star_video_cnt_90d: row.star_video_cnt_90d ? parseInt(row.star_video_cnt_90d) : 0,
              star_video_interact_rate_90d: row.star_video_interact_rate_90d ? parseFloat(row.star_video_interact_rate_90d) : 0,
              star_video_finish_vv_rate_90d: row.star_video_finish_vv_rate_90d ? parseFloat(row.star_video_finish_vv_rate_90d) : 0,
              star_video_median_vv_90d: row.star_video_median_vv_90d ? parseInt(row.star_video_median_vv_90d) : 0,
              content_theme_labels_180d: row.content_theme_labels_180d || null,
              tags_relation: row.tags_relation || null,
              price_1_20: row.price_1_20 ? parseFloat(row.price_1_20) : 0,
              price_20_60: row.price_20_60 ? parseFloat(row.price_20_60) : 0,
              price_60: row.price_60 ? parseFloat(row.price_60) : 0,
              assign_task_price_list: row.assign_task_price_list || null,
              expected_play_num: row.expected_play_num ? parseInt(row.expected_play_num) : 0,
              expected_natural_play_num: row.expected_natural_play_num ? parseInt(row.expected_natural_play_num) : 0,
              star_index: row.star_index ? parseFloat(row.star_index) : 0,
              prospective_1_20_cpm: row.prospective_1_20_cpm ? parseFloat(row.prospective_1_20_cpm) : 0,
              prospective_20_60_cpm: row.prospective_20_60_cpm ? parseFloat(row.prospective_20_60_cpm) : 0,
              prospective_60_cpm: row.prospective_60_cpm ? parseFloat(row.prospective_60_cpm) : 0,
              promotion_prospective_1_20_cpm: row.promotion_prospective_1_20_cpm ? parseFloat(row.promotion_prospective_1_20_cpm) : 0,
              promotion_prospective_20_60_cpm: row.promotion_prospective_20_60_cpm ? parseFloat(row.promotion_prospective_20_60_cpm) : 0,
              promotion_prospective_60_cpm: row.promotion_prospective_60_cpm ? parseFloat(row.promotion_prospective_60_cpm) : 0,
              promotion_prospective_vv: row.promotion_prospective_vv ? parseInt(row.promotion_prospective_vv) : 0,
              e_commerce_enable: row.e_commerce_enable ? parseInt(row.e_commerce_enable) : 0,
              author_ecom_level: row.author_ecom_level || null,
              ecom_gmv_30d_range: row.ecom_gmv_30d_range || null,
              ecom_avg_order_value_30d_range: row.ecom_avg_order_value_30d_range || null,
              ecom_gpm_30d_range: row.ecom_gpm_30d_range || null,
              ecom_video_product_num_30d: row.ecom_video_product_num_30d ? parseInt(row.ecom_video_product_num_30d) : 0,
              star_ecom_video_num_30d: row.star_ecom_video_num_30d ? parseInt(row.star_ecom_video_num_30d) : 0,
              link_convert_index: row.link_convert_index ? parseFloat(row.link_convert_index) : 0,
              link_convert_index_by_industry: row.link_convert_index_by_industry ? parseFloat(row.link_convert_index_by_industry) : 0,
              link_shopping_index: row.link_shopping_index ? parseFloat(row.link_shopping_index) : 0,
              link_spread_index: row.link_spread_index ? parseFloat(row.link_spread_index) : 0,
              link_spread_index_by_industry: row.link_spread_index_by_industry ? parseFloat(row.link_spread_index_by_industry) : 0,
              link_star_index: row.link_star_index ? parseFloat(row.link_star_index) : 0,
              link_star_index_by_industry: row.link_star_index_by_industry ? parseFloat(row.link_star_index_by_industry) : 0,
              link_recommend_index_by_industry: row.link_recommend_index_by_industry ? parseFloat(row.link_recommend_index_by_industry) : 0,
              search_after_view_index_by_industry: row.search_after_view_index_by_industry ? parseFloat(row.search_after_view_index_by_industry) : 0,
              is_excellenct_author: row.is_excellenct_author ? parseInt(row.is_excellenct_author) : 0,
              star_excellent_author: row.star_excellent_author ? parseInt(row.star_excellent_author) : 0,
              author_avatar_frame_icon: row.author_avatar_frame_icon || null,
              is_black_horse_author: row.is_black_horse_author ? parseInt(row.is_black_horse_author) : 0,
              is_cocreate_author: row.is_cocreate_author ? parseInt(row.is_cocreate_author) : 0,
              is_cpm_project_author: row.is_cpm_project_author ? parseInt(row.is_cpm_project_author) : 0,
              is_short_drama: row.is_short_drama ? parseInt(row.is_short_drama) : 0,
              star_whispers_author: row.star_whispers_author ? parseInt(row.star_whispers_author) : 0,
              local_lower_threshold_author: row.local_lower_threshold_author ? parseInt(row.local_lower_threshold_author) : 0,
              burst_text_rate: row.burst_text_rate ? parseFloat(row.burst_text_rate) : 0,
              brand_boost_vv: row.brand_boost_vv ? parseInt(row.brand_boost_vv) : 0,
              video_brand_boost: row.video_brand_boost ? parseInt(row.video_brand_boost) : 0,
              video_brand_boost_vv: row.video_brand_boost_vv ? parseInt(row.video_brand_boost_vv) : 0,
              expected_cpa3_level: row.expected_cpa3_level ? parseInt(row.expected_cpa3_level) : 0,
              game_type: row.game_type || null,
              star_component_install_finish_cnt_90d: row.star_component_install_finish_cnt_90d ? parseInt(row.star_component_install_finish_cnt_90d) : 0,
              star_component_link_click_cnt_90d: row.star_component_link_click_cnt_90d ? parseInt(row.star_component_link_click_cnt_90d) : 0,
              star_video_install_ge_1_cnt_90d: row.star_video_install_ge_1_cnt_90d ? parseInt(row.star_video_install_ge_1_cnt_90d) : 0,
              last_10_items: row.last_10_items || null,
              items: row.items || null,
              task_infos: row.task_infos || null,
              crawled_at: row.crawled_at ? new Date(row.crawled_at) : new Date(),
              page_num: row.page_num ? parseInt(row.page_num) : 0,
              source_url: row.source_url || null,
            };

            // 验证必要字段
            if (influencer.star_id && influencer.nick_name) {
              influencers.push(influencer);
              processedCount++;
            }
          } catch (error) {
            console.error(`❌ 解析CSV行数据失败:`, error);
          }
        })
        .on('end', async () => {
          try {
            // 批量插入所有数据
            if (influencers.length > 0) {
              console.log(`📦 开始批量插入 ${influencers.length} 条达人数据...`);
              
              // 分批插入，每次1000条
              const batchSize = 1000;
              for (let i = 0; i < influencers.length; i += batchSize) {
                const batch = influencers.slice(i, i + batchSize);
                await this.batchInsert(influencerRepository, batch);
              }
            }

            console.log(`✅ 达人数据导入完成，共处理 ${processedCount} 条记录`);
            resolve();
          } catch (error) {
            console.error('❌ 达人数据导入失败:', error);
            reject(error);
          }
        })
        .on('error', (error) => {
          console.error('❌ 读取CSV文件失败:', error);
          reject(error);
        });
    });
  }

  private async batchInsert(repository: any, data: Partial<InfluencerAuthor>[]): Promise<void> {
    try {
      await repository.save(data);
      console.log(`📦 批量插入 ${data.length} 条达人数据`);
    } catch (error) {
      console.error('❌ 批量插入失败:', error);
      throw error;
    }
  }

  public async down(dataSource: DataSource): Promise<void> {
    console.log('🗑️  清空达人数据...');
    const influencerRepository = dataSource.getRepository(InfluencerAuthor);
    await influencerRepository.clear();
    console.log('✅ 达人数据清空完成');
  }
}