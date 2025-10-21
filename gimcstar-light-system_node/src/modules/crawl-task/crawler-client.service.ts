import { Injectable, Logger, HttpException, HttpStatus } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosInstance, AxiosResponse } from 'axios';

// 爬虫 API 接口定义
export interface CrawlerTaskCreateRequest {
  task_name: string;
  task_type: 'CRAWL' | 'PROCESS' | 'EXPORT' | 'MONITOR';
  priority: 'LOW' | 'NORMAL' | 'HIGH' | 'URGENT';
  description?: string;
  config?: Record<string, any>;
  expected_duration_minutes?: number;
}

export interface CrawlerTaskResponse {
  task_id: string;
  task_name: string;
  task_type: string;
  status: string;
  priority: string;
  description?: string;
  config?: Record<string, any>;
  created_at: string;
  updated_at: string;
  started_at?: string;
  completed_at?: string;
  expected_completion_at?: string;
  progress?: Record<string, any>;
  result?: Record<string, any>;
  error_message?: string;
  executor?: string;
}

export interface CrawlRequest {
  platform: 'DOUYIN' | 'XIAOHONGSHU' | 'KUAISHOU' | 'BILIBILI';
  keywords?: string[];
  user_ids?: string[];
  hashtags?: string[];
  max_results?: number;
  start_date?: string;
  end_date?: string;
  filters?: Record<string, any>;
}

export interface DataProcessRequest {
  influencer_id: string;
  process_type?: string;
}

export interface InfluencerData {
  user_id: string;
  platform: string;
  username: string;
  display_name?: string;
  avatar_url?: string;
  bio?: string;
  follower_count?: number;
  following_count?: number;
  post_count?: number;
  engagement_rate?: number;
  category?: string;
  tags?: string[];
  contact_info?: Record<string, any>;
  statistics?: Record<string, any>;
  last_updated?: string;
}

@Injectable()
export class CrawlerClientService {
  private readonly logger = new Logger(CrawlerClientService.name);
  private readonly httpClient: AxiosInstance;
  private readonly crawlerBaseUrl: string;

  constructor(private readonly configService: ConfigService) {
    // 从环境变量获取爬虫 API 地址，默认为 localhost:8000
    this.crawlerBaseUrl = this.configService.get<string>('CRAWLER_API_URL') || 'http://localhost:8000';
    
    this.httpClient = axios.create({
      baseURL: this.crawlerBaseUrl,
      timeout: 30000, // 30秒超时
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // 请求拦截器
    this.httpClient.interceptors.request.use(
      (config) => {
        this.logger.debug(`发送请求到爬虫 API: ${config.method?.toUpperCase()} ${config.url}`);
        return config;
      },
      (error) => {
        this.logger.error('请求拦截器错误:', error);
        return Promise.reject(error);
      }
    );

    // 响应拦截器
    this.httpClient.interceptors.response.use(
      (response) => {
        this.logger.debug(`爬虫 API 响应: ${response.status} ${response.config.url}`);
        return response;
      },
      (error) => {
        this.logger.error(`爬虫 API 错误: ${error.response?.status} ${error.config?.url}`, error.response?.data);
        return Promise.reject(error);
      }
    );
  }

  /**
   * 创建爬虫任务
   */
  async createTask(taskData: CrawlerTaskCreateRequest): Promise<CrawlerTaskResponse> {
    try {
      const response: AxiosResponse<CrawlerTaskResponse> = await this.httpClient.post('/tasks', taskData);
      this.logger.log(`成功创建爬虫任务: ${response.data.task_id}`);
      return response.data;
    } catch (error) {
      this.logger.error('创建爬虫任务失败:', error);
      throw new HttpException(
        `创建爬虫任务失败: ${error.response?.data?.detail || error.message}`,
        error.response?.status || HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * 获取任务详情
   */
  async getTask(taskId: string): Promise<CrawlerTaskResponse> {
    try {
      const response: AxiosResponse<CrawlerTaskResponse> = await this.httpClient.get(`/tasks/${taskId}`);
      return response.data;
    } catch (error) {
      this.logger.error(`获取任务详情失败 (${taskId}):`, error);
      throw new HttpException(
        `获取任务详情失败: ${error.response?.data?.detail || error.message}`,
        error.response?.status || HttpStatus.NOT_FOUND
      );
    }
  }

  /**
   * 搜索任务
   */
  async searchTasks(params: {
    status?: string;
    task_type?: string;
    priority?: string;
    page?: number;
    limit?: number;
  }): Promise<{ tasks: CrawlerTaskResponse[]; total: number; page: number; limit: number }> {
    try {
      const response = await this.httpClient.get('/tasks/search', { params });
      return response.data;
    } catch (error) {
      this.logger.error('搜索任务失败:', error);
      throw new HttpException(
        `搜索任务失败: ${error.response?.data?.detail || error.message}`,
        error.response?.status || HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * 启动任务
   */
  async startTask(taskId: string): Promise<CrawlerTaskResponse> {
    try {
      const response: AxiosResponse<CrawlerTaskResponse> = await this.httpClient.post(`/tasks/${taskId}/start`);
      this.logger.log(`成功启动爬虫任务: ${taskId}`);
      return response.data;
    } catch (error) {
      this.logger.error(`启动任务失败 (${taskId}):`, error);
      throw new HttpException(
        `启动任务失败: ${error.response?.data?.detail || error.message}`,
        error.response?.status || HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * 取消任务
   */
  async cancelTask(taskId: string): Promise<CrawlerTaskResponse> {
    try {
      const response: AxiosResponse<CrawlerTaskResponse> = await this.httpClient.post(`/tasks/${taskId}/cancel`);
      this.logger.log(`成功取消爬虫任务: ${taskId}`);
      return response.data;
    } catch (error) {
      this.logger.error(`取消任务失败 (${taskId}):`, error);
      throw new HttpException(
        `取消任务失败: ${error.response?.data?.detail || error.message}`,
        error.response?.status || HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * 快速爬取
   */
  async quickCrawl(crawlData: CrawlRequest): Promise<CrawlerTaskResponse> {
    try {
      const response: AxiosResponse<CrawlerTaskResponse> = await this.httpClient.post('/crawl', crawlData);
      this.logger.log(`成功启动快速爬取任务: ${response.data.task_id}`);
      return response.data;
    } catch (error) {
      this.logger.error('快速爬取失败:', error);
      throw new HttpException(
        `快速爬取失败: ${error.response?.data?.detail || error.message}`,
        error.response?.status || HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * 数据处理
   */
  async processData(processData: DataProcessRequest): Promise<CrawlerTaskResponse> {
    try {
      const response: AxiosResponse<CrawlerTaskResponse> = await this.httpClient.post('/data/process', processData);
      this.logger.log(`成功启动数据处理任务: ${response.data.task_id}`);
      return response.data;
    } catch (error) {
      this.logger.error('数据处理失败:', error);
      throw new HttpException(
        `数据处理失败: ${error.response?.data?.detail || error.message}`,
        error.response?.status || HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * 添加达人数据
   */
  async addInfluencerData(influencerData: InfluencerData): Promise<{ success: boolean; message: string }> {
    try {
      const response = await this.httpClient.post('/data/influencer', influencerData);
      this.logger.log(`成功添加达人数据: ${influencerData.user_id}`);
      return response.data;
    } catch (error) {
      this.logger.error('添加达人数据失败:', error);
      throw new HttpException(
        `添加达人数据失败: ${error.response?.data?.detail || error.message}`,
        error.response?.status || HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * 获取系统统计信息
   */
  async getSystemStats(): Promise<Record<string, any>> {
    try {
      const response = await this.httpClient.get('/stats');
      return response.data;
    } catch (error) {
      this.logger.error('获取系统统计信息失败:', error);
      throw new HttpException(
        `获取系统统计信息失败: ${error.response?.data?.detail || error.message}`,
        error.response?.status || HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * 健康检查
   */
  async healthCheck(): Promise<{ status: string; timestamp: string }> {
    try {
      const response = await this.httpClient.get('/health');
      return response.data;
    } catch (error) {
      this.logger.error('爬虫服务健康检查失败:', error);
      throw new HttpException(
        `爬虫服务不可用: ${error.message}`,
        HttpStatus.SERVICE_UNAVAILABLE
      );
    }
  }
}