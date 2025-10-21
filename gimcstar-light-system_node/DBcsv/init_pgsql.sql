-- =====================================================
-- 智能达人推荐系统 PostgreSQL 数据库初始化脚本（终极完整版）
-- 融合 MySQL 结构 + 三大平台标签体系 + SCD Type 2 + 向量化预留
-- 版本: 3.1
-- 创建时间: 2025-09-29
-- 更新时间: 2025-01-27
-- =====================================================

-- 设置数据库编码和时区
SET client_encoding = 'UTF8';
SET timezone = 'Asia/Shanghai';

-- 创建扩展
-- CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";
CREATE EXTENSION IF NOT EXISTS "btree_gin";

-- =====================================================
-- 1. 基础枚举类型定义
-- =====================================================
DO $$ BEGIN
    CREATE TYPE platform_type AS ENUM ('douyin', 'xiaohongshu', 'bilibili', 'kuaishou', 'weibo', 'other');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE gender_type AS ENUM ('male', 'female', 'unknown');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE author_type_enum AS ENUM ('individual', 'institution', 'brand');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE account_status_enum AS ENUM ('active', 'inactive', 'banned', 'suspended');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE processing_status_enum AS ENUM ('pending', 'processing', 'completed', 'failed', 'retry');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- 爬虫任务相关枚举
DO $$ BEGIN
    CREATE TYPE task_status AS ENUM ('pending', 'running', 'completed', 'failed', 'cancelled', 'paused');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE task_type AS ENUM ('influencer_crawl', 'data_sync', 'batch_update', 'cleanup', 'api_test');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE task_priority AS ENUM ('low', 'normal', 'high', 'urgent');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE source_type AS ENUM ('data_platform', 'content_platform', 'self_maintain', 'api_crawl', 'manual_input');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- =====================================================
-- 2. 核心表结构
-- =====================================================

-- 2.1 原始数据摄入表
CREATE TABLE IF NOT EXISTS raw_ingest (
    ingest_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    source_type TEXT NOT NULL,
    source_platform platform_type NOT NULL,
    platform_item_id TEXT NOT NULL,
    raw_payload JSONB NOT NULL,
    data_hash VARCHAR(64) UNIQUE,
    ingested_at TIMESTAMPTZ DEFAULT now(),
    parsed BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 创建索引（如果不存在）
DO $$ BEGIN
    CREATE INDEX IF NOT EXISTS idx_raw_ingest_source ON raw_ingest(source_type, source_platform);
    CREATE INDEX IF NOT EXISTS idx_raw_ingest_parsed ON raw_ingest(parsed);
EXCEPTION
    WHEN others THEN null;
END $$;

-- 2.2 统一达人主实体（当前视图）
CREATE TABLE IF NOT EXISTS influencer_current (
    influencer_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    -- 基础信息（带来源）
    canonical_name TEXT NOT NULL,
    canonical_name_source TEXT NOT NULL,
    canonical_avatar TEXT,
    canonical_avatar_source TEXT,
    main_platform platform_type,
    gender gender_type DEFAULT 'unknown',
    gender_source TEXT,
    city VARCHAR(200),
    city_source TEXT,
    province VARCHAR(200),
    province_source TEXT,
    author_type author_type_enum DEFAULT 'individual',
    author_type_source TEXT,
    account_status account_status_enum DEFAULT 'active',
    author_level SMALLINT DEFAULT 0,
    -- 粉丝相关指标
    follower BIGINT,
    follower_source TEXT,
    fans_increment_within_15d BIGINT,
    fans_increment_within_30d BIGINT,
    fans_increment_rate_within_15d NUMERIC(20,10),
    -- 互动相关指标
    interact_rate_within_30d NUMERIC(20,10),
    interaction_median_30d BIGINT,
    play_over_rate_within_30d NUMERIC(20,10),
    vv_median_30d BIGINT,
    -- 星图相关指标
    star_item_count_within_30d BIGINT,
    star_video_cnt_90d BIGINT,
    star_video_interact_rate_90d NUMERIC(20,10),
    star_video_finish_vv_rate_90d NUMERIC(20,10),
    star_video_median_vv_90d BIGINT,
    -- 内容和标签
    content_theme_labels_180d TEXT[],
    tags_relation JSONB,
    -- 报价信息
    price_1_20 NUMERIC(20,4),
    price_20_60 NUMERIC(20,4),
    price_60 NUMERIC(20,4),
    assign_task_price_list TEXT,
    -- 预期指标
    expected_play_num BIGINT,
    expected_natural_play_num BIGINT,
    star_index NUMERIC(20,10),
    -- CPM相关指标
    prospective_1_20_cpm NUMERIC(20,6),
    prospective_20_60_cpm NUMERIC(20,6),
    prospective_60_cpm NUMERIC(20,6),
    promotion_prospective_1_20_cpm NUMERIC(20,6),
    promotion_prospective_20_60_cpm NUMERIC(20,6),
    promotion_prospective_60_cpm NUMERIC(20,6),
    promotion_prospective_vv BIGINT,
    -- 电商相关
    e_commerce_enable BOOLEAN DEFAULT FALSE,
    author_ecom_level VARCHAR(50),
    ecom_gmv_30d_range VARCHAR(200),
    ecom_avg_order_value_30d_range VARCHAR(200),
    ecom_gpm_30d_range VARCHAR(200),
    ecom_video_product_num_30d BIGINT,
    star_ecom_video_num_30d BIGINT,
    -- 链接相关指数
    link_convert_index NUMERIC(20,6),
    link_convert_index_by_industry NUMERIC(20,6),
    link_shopping_index NUMERIC(20,6),
    link_spread_index NUMERIC(20,6),
    link_spread_index_by_industry NUMERIC(20,6),
    link_star_index NUMERIC(20,6),
    link_star_index_by_industry NUMERIC(20,6),
    link_recommend_index_by_industry NUMERIC(20,6),
    search_after_view_index_by_industry NUMERIC(20,6),
    -- 达人特征标识
    is_excellent_author BOOLEAN DEFAULT FALSE,
    star_excellent_author BOOLEAN DEFAULT FALSE,
    author_avatar_frame_icon VARCHAR(100),
    is_black_horse_author BOOLEAN DEFAULT FALSE,
    is_cocreate_author BOOLEAN DEFAULT FALSE,
    is_cpm_project_author BOOLEAN DEFAULT FALSE,
    is_short_drama BOOLEAN DEFAULT FALSE,
    star_whispers_author BOOLEAN DEFAULT FALSE,
    local_lower_threshold_author BOOLEAN DEFAULT FALSE,
    -- 其他指标
    burst_text_rate NUMERIC(20,10),
    brand_boost_vv BIGINT,
    video_brand_boost BOOLEAN DEFAULT FALSE,
    video_brand_boost_vv BIGINT,
    expected_cpa3_level SMALLINT,
    game_type VARCHAR(500),
    -- 组件相关指标
    star_component_install_finish_cnt_90d BIGINT,
    star_component_link_click_cnt_90d BIGINT,
    star_video_install_ge_1_cnt_90d BIGINT,
    -- 视频数据（JSONB 保留）
    last_10_items JSONB,
    items JSONB,
    task_infos JSONB,
    -- 向量化预留
    embedding_version TEXT,
    embedding_id UUID,
    -- 元数据
    data_quality JSONB,
    last_seen_at TIMESTAMPTZ,
    last_ingest_id UUID,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- 创建索引
DO $$ BEGIN
    CREATE UNIQUE INDEX IF NOT EXISTS idx_influencer_current_name ON influencer_current(canonical_name);
    CREATE INDEX IF NOT EXISTS idx_influencer_current_platform ON influencer_current(main_platform);
    CREATE INDEX IF NOT EXISTS idx_influencer_current_follower ON influencer_current(follower DESC);
    CREATE INDEX IF NOT EXISTS idx_influencer_current_city ON influencer_current(city, province);
    CREATE INDEX IF NOT EXISTS idx_influencer_current_ecom ON influencer_current(e_commerce_enable, author_ecom_level);
    CREATE INDEX IF NOT EXISTS idx_influencer_current_tags ON influencer_current USING gin(tags_relation);
EXCEPTION
    WHEN others THEN null;
END $$;

-- 2.3 达人历史表（SCD Type 2）
CREATE TABLE IF NOT EXISTS influencer_history (
    hist_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    influencer_id UUID NOT NULL,
    -- 基础信息
    canonical_name TEXT NOT NULL,
    canonical_name_source TEXT,
    canonical_avatar TEXT,
    canonical_avatar_source TEXT,
    main_platform platform_type,
    gender gender_type,
    gender_source TEXT,
    city VARCHAR(200),
    city_source TEXT,
    province VARCHAR(200),
    province_source TEXT,
    author_type author_type_enum,
    author_type_source TEXT,
    account_status account_status_enum,
    author_level SMALLINT,
    -- 粉丝相关指标
    follower BIGINT,
    follower_source TEXT,
    fans_increment_within_15d BIGINT,
    fans_increment_within_30d BIGINT,
    fans_increment_rate_within_15d NUMERIC(20,10),
    -- 互动相关指标
    interact_rate_within_30d NUMERIC(20,10),
    interaction_median_30d BIGINT,
    play_over_rate_within_30d NUMERIC(20,10),
    vv_median_30d BIGINT,
    -- 星图相关指标
    star_item_count_within_30d BIGINT,
    star_video_cnt_90d BIGINT,
    star_video_interact_rate_90d NUMERIC(20,10),
    star_video_finish_vv_rate_90d NUMERIC(20,10),
    star_video_median_vv_90d BIGINT,
    -- 内容和标签
    content_theme_labels_180d TEXT[],
    tags_relation JSONB,
    -- 报价信息
    price_1_20 NUMERIC(20,4),
    price_20_60 NUMERIC(20,4),
    price_60 NUMERIC(20,4),
    assign_task_price_list TEXT,
    -- 预期指标
    expected_play_num BIGINT,
    expected_natural_play_num BIGINT,
    star_index NUMERIC(20,10),
    -- CPM相关指标
    prospective_1_20_cpm NUMERIC(20,6),
    prospective_20_60_cpm NUMERIC(20,6),
    prospective_60_cpm NUMERIC(20,6),
    promotion_prospective_1_20_cpm NUMERIC(20,6),
    promotion_prospective_20_60_cpm NUMERIC(20,6),
    promotion_prospective_60_cpm NUMERIC(20,6),
    promotion_prospective_vv BIGINT,
    -- 电商相关
    e_commerce_enable BOOLEAN,
    author_ecom_level VARCHAR(50),
    ecom_gmv_30d_range VARCHAR(200),
    ecom_avg_order_value_30d_range VARCHAR(200),
    ecom_gpm_30d_range VARCHAR(200),
    ecom_video_product_num_30d BIGINT,
    star_ecom_video_num_30d BIGINT,
    -- 链接相关指数
    link_convert_index NUMERIC(20,6),
    link_convert_index_by_industry NUMERIC(20,6),
    link_shopping_index NUMERIC(20,6),
    link_spread_index NUMERIC(20,6),
    link_spread_index_by_industry NUMERIC(20,6),
    link_star_index NUMERIC(20,6),
    link_star_index_by_industry NUMERIC(20,6),
    link_recommend_index_by_industry NUMERIC(20,6),
    search_after_view_index_by_industry NUMERIC(20,6),
    -- 达人特征标识
    is_excellent_author BOOLEAN,
    star_excellent_author BOOLEAN,
    author_avatar_frame_icon VARCHAR(100),
    is_black_horse_author BOOLEAN,
    is_cocreate_author BOOLEAN,
    is_cpm_project_author BOOLEAN,
    is_short_drama BOOLEAN,
    star_whispers_author BOOLEAN,
    local_lower_threshold_author BOOLEAN,
    -- 其他指标
    burst_text_rate NUMERIC(20,10),
    brand_boost_vv BIGINT,
    video_brand_boost BOOLEAN,
    video_brand_boost_vv BIGINT,
    expected_cpa3_level SMALLINT,
    game_type VARCHAR(500),
    -- 组件相关指标
    star_component_install_finish_cnt_90d BIGINT,
    star_component_link_click_cnt_90d BIGINT,
    star_video_install_ge_1_cnt_90d BIGINT,
    -- 视频数据
    last_10_items JSONB,
    items JSONB,
    task_infos JSONB,
    -- 向量化预留
    embedding_version TEXT,
    embedding_id UUID,
    -- SCD Type 2 字段
    valid_from TIMESTAMPTZ NOT NULL,
    valid_to TIMESTAMPTZ,
    is_current BOOLEAN DEFAULT FALSE,
    change_reason TEXT,
    ingest_id UUID,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 创建索引
DO $$ BEGIN
    CREATE INDEX IF NOT EXISTS idx_influencer_hist_inf ON influencer_history(influencer_id);
    CREATE INDEX IF NOT EXISTS idx_influencer_hist_valid ON influencer_history(valid_from);
EXCEPTION
    WHEN others THEN null;
END $$;

-- 2.4 来源账户映射表
CREATE TABLE IF NOT EXISTS source_account (
    source_account_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    influencer_id UUID NOT NULL,
    source_type TEXT NOT NULL,
    source_platform platform_type NOT NULL,
    platform_uid TEXT NOT NULL,
    extra_info JSONB,
    first_seen_at TIMESTAMPTZ,
    last_seen_at TIMESTAMPTZ,
    ingest_id UUID,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- 创建索引
DO $$ BEGIN
    CREATE UNIQUE INDEX IF NOT EXISTS idx_source_account_uid ON source_account(source_type, source_platform, platform_uid);
EXCEPTION
    WHEN others THEN null;
END $$;

-- 2.5 统一标签体系表
CREATE TABLE IF NOT EXISTS tag (
    tag_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    code TEXT UNIQUE,
    level INT NOT NULL,
    parent_id UUID,
    path TEXT NOT NULL,
    source TEXT,
    meta JSONB,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- 创建索引
DO $$ BEGIN
    CREATE INDEX IF NOT EXISTS idx_tag_code ON tag(code);
    CREATE INDEX IF NOT EXISTS idx_tag_path ON tag USING gin(path gin_trgm_ops);
    CREATE INDEX IF NOT EXISTS idx_tag_source ON tag(source);
EXCEPTION
    WHEN others THEN null;
END $$;

-- 2.6 达人-标签关联表
CREATE TABLE IF NOT EXISTS influencer_tag_current (
    influencer_id UUID,
    tag_id UUID,
    weight REAL DEFAULT 1.0,
    source TEXT,
    PRIMARY KEY (influencer_id, tag_id)
);

-- 创建索引
DO $$ BEGIN
    CREATE INDEX IF NOT EXISTS idx_influencer_tag_tag ON influencer_tag_current(tag_id);
EXCEPTION
    WHEN others THEN null;
END $$;

-- 2.7 时序指标表（分区）
CREATE TABLE IF NOT EXISTS metric_timeseries (
    ts_id UUID DEFAULT gen_random_uuid(),
    influencer_id UUID NOT NULL,
    metric_name TEXT NOT NULL,
    metric_time DATE NOT NULL,
    metric_value NUMERIC,
    platform platform_type,
    ingest_id UUID,
    created_at TIMESTAMPTZ DEFAULT now(),
    PRIMARY KEY (ts_id, metric_time)
) PARTITION BY RANGE (metric_time);

-- 2.8 变更审计表
CREATE TABLE IF NOT EXISTS change_audit (
    audit_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    entity_type TEXT NOT NULL,
    entity_id UUID NOT NULL,
    change_fields JSONB,
    ingest_id UUID,
    change_reason TEXT,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 创建索引
DO $$ BEGIN
    CREATE INDEX IF NOT EXISTS idx_change_audit_entity ON change_audit(entity_type, entity_id);
EXCEPTION
    WHEN others THEN null;
END $$;

-- =====================================================
-- 3. 分区表创建（按月）
-- =====================================================
DO $$
DECLARE
    start_date DATE := '2024-01-01';
    end_date DATE := '2026-01-01';
    current_date_var DATE := start_date;
    partition_name TEXT;
BEGIN
    WHILE current_date_var < end_date LOOP
        partition_name := 'metric_timeseries_' || to_char(current_date_var, 'YYYY_MM');
        
        -- 检查分区是否已存在
        IF NOT EXISTS (
            SELECT 1 FROM pg_class 
            WHERE relname = partition_name
        ) THEN
            EXECUTE format('
                CREATE TABLE %I PARTITION OF metric_timeseries
                FOR VALUES FROM (%L) TO (%L)',
                partition_name,
                current_date_var,
                current_date_var + INTERVAL '1 month'
            );
        END IF;
        
        current_date_var := current_date_var + INTERVAL '1 month';
    END LOOP;
END $$;

-- =====================================================
-- 4. 索引与触发器
-- =====================================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 创建触发器（如果不存在）
DO $$ BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_trigger 
        WHERE tgname = 'update_influencer_updated_at'
    ) THEN
        CREATE TRIGGER update_influencer_updated_at
            BEFORE UPDATE ON influencer_current
            FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
    END IF;
    
    IF NOT EXISTS (
        SELECT 1 FROM pg_trigger 
        WHERE tgname = 'update_tag_updated_at'
    ) THEN
        CREATE TRIGGER update_tag_updated_at
            BEFORE UPDATE ON tag
            FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
    END IF;
END $$;

-- =====================================================
-- 5. 视图
-- =====================================================
CREATE OR REPLACE VIEW v_current_influencers AS
SELECT * FROM influencer_current;

-- =====================================================
-- 6. 初始化标签数据（示例）
-- =====================================================
-- 蒲公英
INSERT INTO tag (name, code, level, parent_id, path, source) VALUES
('美妆', 'beauty', 1, NULL, '/匹配度/笔记类目/美妆', 'pugongying'),
('唇妆', 'beauty.lip', 2, (SELECT tag_id FROM tag WHERE code = 'beauty'), '/匹配度/笔记类目/美妆/唇妆', 'pugongying')
ON CONFLICT (code) DO NOTHING;

-- 花火
INSERT INTO tag (name, code, level, parent_id, path, source) VALUES
('品牌曝光', 'marketing.exposure', 1, NULL, '/行业策略/通用版/营销目标/品牌曝光', 'huahuo')
ON CONFLICT (code) DO NOTHING;

-- 星图
INSERT INTO tag (name, code, level, parent_id, path, source) VALUES
('短视频达人', 'content.short_video', 1, NULL, '/合作诉求/题材类型/短视频达人', 'xingtu')
ON CONFLICT (code) DO NOTHING;

-- =====================================================
-- 7. 权限与性能
-- =====================================================
DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'app_user') THEN
        CREATE ROLE app_user;
    END IF;
END $$;

GRANT SELECT, INSERT, UPDATE ON ALL TABLES IN SCHEMA public TO app_user;
GRANT USAGE ON ALL SEQUENCES IN SCHEMA public TO app_user;

-- 性能优化
ALTER TABLE influencer_current SET (fillfactor = 90);
ALTER TABLE influencer_current ALTER COLUMN follower SET STATISTICS 1000;

-- =====================================================
-- 8. 爬取任务管理表
-- =====================================================

-- 8.1 任务状态枚举
DO $$ BEGIN
    CREATE TYPE task_status_enum AS ENUM ('pending', 'running', 'completed', 'failed', 'cancelled', 'paused');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- 8.2 任务类型枚举
DO $$ BEGIN
    CREATE TYPE task_type_enum AS ENUM ('influencer_crawl', 'data_sync', 'batch_update', 'cleanup');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- 8.3 任务优先级枚举
DO $$ BEGIN
    CREATE TYPE task_priority_enum AS ENUM ('low', 'normal', 'high', 'urgent');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- 8.4 爬取任务表
CREATE TABLE IF NOT EXISTS crawl_tasks (
    task_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    task_name VARCHAR(200) NOT NULL,
    task_type task_type_enum NOT NULL,
    status task_status_enum DEFAULT 'pending',
    priority task_priority_enum DEFAULT 'normal',
    description TEXT,
    config JSONB,
    progress JSONB,
    result JSONB,
    error_message TEXT,
    executor VARCHAR(100),
    started_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    expected_completion_at TIMESTAMPTZ,
    retry_count INTEGER DEFAULT 0,
    max_retries INTEGER DEFAULT 3,
    next_retry_at TIMESTAMPTZ,
    created_by VARCHAR(100),
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- 创建索引
DO $$ BEGIN
    CREATE INDEX IF NOT EXISTS idx_crawl_tasks_status ON crawl_tasks(status);
    CREATE INDEX IF NOT EXISTS idx_crawl_tasks_type ON crawl_tasks(task_type);
    CREATE INDEX IF NOT EXISTS idx_crawl_tasks_priority ON crawl_tasks(priority);
    CREATE INDEX IF NOT EXISTS idx_crawl_tasks_created_at ON crawl_tasks(created_at);
    CREATE INDEX IF NOT EXISTS idx_crawl_tasks_executor ON crawl_tasks(executor);
    CREATE INDEX IF NOT EXISTS idx_crawl_tasks_name ON crawl_tasks(task_name);
    CREATE INDEX IF NOT EXISTS idx_crawl_tasks_next_retry ON crawl_tasks(next_retry_at) WHERE next_retry_at IS NOT NULL;
EXCEPTION
    WHEN duplicate_table THEN null;
END $$;

-- =====================================================
-- API访问日志表 (api_access_log)
-- 作用：记录API访问日志，用于监控和分析
-- =====================================================
CREATE TABLE IF NOT EXISTS api_access_log (
    log_id BIGSERIAL PRIMARY KEY,
    endpoint TEXT NOT NULL,
    method TEXT NOT NULL,
    request_params JSONB,
    response_status INTEGER,
    response_time_ms INTEGER,
    user_agent TEXT,
    ip_address INET,
    user_id TEXT,
    error_message TEXT,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 创建索引
DO $$ BEGIN
    CREATE INDEX IF NOT EXISTS idx_api_access_log_endpoint ON api_access_log(endpoint);
    CREATE INDEX IF NOT EXISTS idx_api_access_log_created ON api_access_log(created_at);
    CREATE INDEX IF NOT EXISTS idx_api_access_log_status ON api_access_log(response_status);
    CREATE INDEX IF NOT EXISTS idx_api_access_log_user ON api_access_log(user_id);
EXCEPTION
    WHEN duplicate_table THEN null;
END $$;

-- =====================================================
-- 系统配置表 (system_config)
-- 作用：存储系统配置参数
-- =====================================================
CREATE TABLE IF NOT EXISTS system_config (
    config_key TEXT PRIMARY KEY,
    config_value JSONB NOT NULL,
    config_description TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- =====================================================
-- 触发器函数：自动更新 updated_at 字段
-- =====================================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- 为需要的表添加触发器
DO $$ BEGIN
    DROP TRIGGER IF EXISTS update_crawl_tasks_updated_at ON crawl_tasks;
    CREATE TRIGGER update_crawl_tasks_updated_at 
        BEFORE UPDATE ON crawl_tasks 
        FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
EXCEPTION
    WHEN others THEN null;
END $$;

DO $$ BEGIN
    DROP TRIGGER IF EXISTS update_system_config_updated_at ON system_config;
    CREATE TRIGGER update_system_config_updated_at 
        BEFORE UPDATE ON system_config 
        FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
EXCEPTION
    WHEN others THEN null;
END $$;

-- =====================================================
-- 初始化系统配置
-- =====================================================
INSERT INTO system_config (config_key, config_value, config_description) VALUES
('crawler.default_retry_count', '3', '爬虫任务默认重试次数'),
('crawler.request_timeout', '30', '爬虫请求超时时间(秒)'),
('crawler.concurrent_limit', '10', '并发爬取限制'),
('data.quality_threshold', '0.8', '数据质量阈值'),
('api.rate_limit_per_minute', '1000', 'API每分钟请求限制'),
('system.maintenance_mode', 'false', '系统维护模式开关'),
('flattener.max_array_items', '100', '数据扁平化最大数组项数'),
('flattener.max_nesting_level', '10', '数据扁平化最大嵌套层级')
ON CONFLICT (config_key) DO NOTHING;

-- =====================================================
-- 数据库初始化完成提示
-- =====================================================
DO $$
BEGIN
    RAISE NOTICE '=====================================';
    RAISE NOTICE '智能达人推荐系统数据库初始化/更新完成！';
    RAISE NOTICE '版本: 3.2 (API增强版)';
    RAISE NOTICE '更新时间: %', now();
    RAISE NOTICE '=====================================';
    RAISE NOTICE '新增功能:';
    RAISE NOTICE '- 爬虫任务管理系统';
    RAISE NOTICE '- API访问日志记录';
    RAISE NOTICE '- 系统配置管理';
    RAISE NOTICE '- 自动触发器更新';
    RAISE NOTICE '=====================================';
EXCEPTION
    WHEN others THEN null;
END $$;

-- 创建更新时间触发器
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_trigger 
        WHERE tgname = 'update_crawl_tasks_updated_at'
    ) THEN
        CREATE TRIGGER update_crawl_tasks_updated_at
            BEFORE UPDATE ON crawl_tasks
            FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
    END IF;
EXCEPTION
    WHEN others THEN null;
END $$;

-- =====================================================
-- 9. 完成提示
-- =====================================================
DO $$
BEGIN
    RAISE NOTICE '✅ 终极完整版数据库初始化完成！';
    RAISE NOTICE '✨ 特性：统一达人视图 + 跨平台标签融合 + SCD Type 2 + 向量化预留 + 爬取任务管理';
    RAISE NOTICE '🚀 数据库已准备就绪，可以开始数据导入！';
EXCEPTION
    WHEN others THEN null;
END $$;