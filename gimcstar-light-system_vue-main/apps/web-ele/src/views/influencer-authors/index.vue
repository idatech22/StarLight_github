<template>
  <div class="influencer-authors-page">
    <!-- 页面标题 -->
    <div class="page-header">
      <div class="page-title">
        <h2>达人数据管理</h2>
        <p>管理和查看平台达人信息</p>
      </div>
      <div class="page-actions">
        <el-button type="primary" @click="exportData">
          <Icon icon="lucide:download" class="mr-1" />
          导出数据
        </el-button>
        <el-button @click="refreshData">
          <Icon icon="lucide:refresh-cw" class="mr-1" />
          刷新
        </el-button>
      </div>
    </div>

    <!-- 标签筛选区域 -->
    <div class="filter-section">
      <div class="toolbar">
        <el-select v-model="platform" placeholder="平台" class="toolbar-select" @change="reloadTags">
          <el-option label="星图" value="星图" />
          <el-option label="花火" value="花火" />
          <el-option label="蒲公英" value="蒲公英" />
        </el-select>
        <el-switch v-model="onlyActive" active-text="仅启用" @change="reloadTags" />
        <div class="toolbar-center">
          <el-input
            v-model="searchForm.search"
            placeholder="搜索达人昵称、星图ID"
            style="width: 200px"
            clearable
            @input="onSearchInput"
            @clear="onSearchClear"
          >
            <template #prefix>
              <Icon icon="lucide:search" />
            </template>
          </el-input>
          <el-select v-model="searchForm.author_type" placeholder="达人类型" clearable style="width: 120px" @change="onFilterChange">
            <el-option label="个人" :value="1" />
            <el-option label="机构" :value="3" />
          </el-select>
          <el-select v-model="searchForm.gender" placeholder="性别" clearable style="width: 100px" @change="onFilterChange">
            <el-option label="男" :value="1" />
            <el-option label="女" :value="2" />
          </el-select>
          <el-input v-model="searchForm.city" placeholder="城市" clearable style="width: 120px" @input="onCityInput" @clear="onFilterChange" />
          <el-input v-model="searchForm.province" placeholder="省份" clearable style="width: 120px" @input="onProvinceInput" @clear="onFilterChange" />
        </div>
        <div class="toolbar-right">
          <el-button size="small" @click="resetAllFilters" plain>重置全部</el-button>
        </div>
      </div>

      <!-- 已选标签条件 -->
      <div v-if="selectedChips.length" class="chips-bar">
        <div class="chips-left">已选标签</div>
        <div class="chips">
          <el-tag v-for="chip in selectedChips" :key="chip.id" size="small" type="primary" closable @close="unselect(chip.id)">{{ chip.path }}</el-tag>
        </div>
        <el-button size="small" link type="primary" @click="resetTagSelections">清空全部</el-button>
      </div>

      <!-- 标签筛选器 -->
      <div class="group-market-filters group-filters">
        <table>
          <tr v-for="row in uiRows" :key="row.id" class="group-row">
            <th class="group-col-label"><span>{{ row.name }}</span></th>
            <td class="group-col-content">
              <div class="market-filters new">
                <template v-for="group in row.groups" :key="group.id">
                  <!-- 顶层小行（大组本身汇总，不限按钮）-->
                  <div class="primary-filters one-line">
                    <div class="title-container">
                      <span class="underline-tooltip title"><span class="text">{{ group.name }}</span></span>
                    </div>
                    <div>
                      <div class="filter-content new">
                        <el-button class="filter-btn is-all" :class="{active: isGroupCleared(group)}" @click="clearGroup(group)">不限</el-button>
                      </div>
                    </div>
                  </div>

                  <!-- 一级子组拆行渲染 -->
                  <div v-for="l1 in (group.children || [])" :key="l1.id" class="primary-filters one-line">
                    <div class="title-container">
                      <span class="underline-tooltip title"><span class="text">{{ l1.name }}</span></span>
                    </div>
                    <div>
                      <div class="filter-content new">
                        <template v-for="l2 in (l1.children || [])" :key="l2.id">
                          <el-button v-if="!l2.children || l2.children.length === 0" class="filter-btn" :type="isSelected(l2.id) ? 'primary' : 'default'" @click="toggle(l2.id, l1)">{{ l2.name }}</el-button>

                          <el-dropdown v-else trigger="click" :teleported="false">
                            <el-button class="filter-btn" :type="isSelected(l2.id) ? 'primary' : 'default'">{{ l2.name }}<Icon icon="lucide:chevron-down" class="ml-1" /></el-button>
                            <template #dropdown>
                              <el-dropdown-menu class="dropdown-menu wide">
                                <el-scrollbar max-height="320">
                                  <div class="level34">
                                    <div class="level3" v-for="l3 in (l2.children || [])" :key="l3.id">
                                      <div class="l3-title" @click.stop="toggle(l3.id, l2)">
                                        <el-tag :type="isSelected(l3.id) ? 'primary' : 'info'" effect="plain">{{ l3.name }}</el-tag>
                                      </div>
                                      <div class="level4">
                                        <el-button v-for="l4 in (l3.children || [])" :key="l4.id" size="small" class="filter-btn"
                                          :type="isSelected(l4.id) ? 'primary' : 'default'" @click.stop="toggle(l4.id, l3)">{{ l4.name }}</el-button>
                                      </div>
                                    </div>
                                  </div>
                                </el-scrollbar>
                              </el-dropdown-menu>
                            </template>
                          </el-dropdown>
                        </template>
                      </div>
                    </div>
                  </div>
                </template>
              </div>
            </td>
          </tr>
        </table>
      </div>
    </div>

    <!-- 达人数据展示区域 -->
    <div class="data-section">
      <!-- 统计信息和排序 -->
      <div class="stats-bar">
        <div class="stats-left">
          <div class="stats-item">
            <span class="stats-label">总数:</span>
            <span class="stats-value">{{ pagination.total }}</span>
          </div>
          <div class="stats-item">
            <span class="stats-label">当前页:</span>
            <span class="stats-value">{{ influencerData.length }}</span>
          </div>
        </div>
        <div class="sort-controls">
          <span class="sort-label">排序:</span>
          <el-select v-model="searchForm.sort_by" style="width: 120px" @change="onSortChange">
            <el-option label="创建时间" value="created_at" />
            <el-option label="粉丝数" value="follower" />
            <el-option label="星图指数" value="star_index" />
            <el-option label="1-20秒报价" value="price_1_20" />
          </el-select>
          <el-select v-model="searchForm.sort_order" style="width: 80px" @change="onSortChange">
            <el-option label="降序" value="DESC" />
            <el-option label="升序" value="ASC" />
          </el-select>
        </div>
      </div>

      <!-- 达人数据表格 -->
      <div class="table-container">
        <el-table
          v-loading="loading"
          :data="influencerData"
          stripe
          border
          style="width: 100%"
          :header-cell-style="{ background: '#f5f7fa', color: '#606266' }"
          @selection-change="handleSelectionChange"
        >
          <!-- 多选框 -->
          <el-table-column type="selection" width="55" align="center" />
          
          <!-- 序号 -->
          <el-table-column type="index" label="序号" width="60" align="center" />
          
          <!-- 达人信息 -->
          <el-table-column label="达人信息" width="280" fixed="left">
            <template #default="{ row }">
              <div class="user-info">
                <el-avatar :size="40" :src="row.avatar_uri || row.avatar_url">
                  {{ row.nick_name?.charAt(0) }}
                </el-avatar>
                <div class="user-details">
                  <div class="nick-name">{{ row.nick_name }}</div>
                  <div class="star-id">ID: {{ row.star_id }}</div>
                </div>
              </div>
            </template>
          </el-table-column>
          
          <!-- 基本信息 -->
          <el-table-column label="类型" width="80" align="center">
            <template #default="{ row }">
              <el-tag :type="row.author_type === 1 ? 'success' : 'info'" size="small">
                {{ row.author_type === 1 ? '个人' : '机构' }}
              </el-tag>
            </template>
          </el-table-column>
          
          <el-table-column prop="gender" label="性别" width="60" align="center">
            <template #default="{ row }">
              <span v-if="row.gender">{{ row.gender === 1 ? '男' : '女' }}</span>
              <span v-else>-</span>
            </template>
          </el-table-column>
          
          <el-table-column prop="city" label="城市" width="100" align="center" show-overflow-tooltip />
          <el-table-column prop="province" label="省份" width="100" align="center" show-overflow-tooltip />
          
          <!-- 数据指标 -->
          <el-table-column label="粉丝数" width="120" align="right" sortable="custom">
            <template #default="{ row }">
              <span class="number-value">{{ formatNumber(row.follower) }}</span>
            </template>
          </el-table-column>
          
          <el-table-column prop="star_index" label="星图指数" width="100" align="right" sortable="custom">
            <template #default="{ row }">
              <span class="number-value">{{ formatNumber(row.star_index) }}</span>
            </template>
          </el-table-column>
          
          <!-- 报价信息 -->
          <el-table-column label="1-20秒报价" width="120" align="right" sortable="custom">
            <template #default="{ row }">
              <span class="price-value">{{ formatPrice(row.price_1_20) }}</span>
            </template>
          </el-table-column>
          
          <el-table-column label="20-60秒报价" width="120" align="right">
            <template #default="{ row }">
              <span class="price-value">{{ formatPrice(row.price_20_60) }}</span>
            </template>
          </el-table-column>
          
          <el-table-column label="60秒+报价" width="120" align="right">
            <template #default="{ row }">
              <span class="price-value">{{ formatPrice(row.price_60) }}</span>
            </template>
          </el-table-column>
          
          <!-- 特征标签 -->
          <el-table-column label="特征标签" width="200">
            <template #default="{ row }">
              <div class="feature-tags">
                <el-tag v-if="row.e_commerce_enable" size="small" type="success">电商</el-tag>
                <el-tag v-if="row.is_excellenct_author" size="small" type="warning">优质</el-tag>
                <el-tag v-if="row.is_black_horse_author" size="small" type="danger">黑马</el-tag>
                <el-tag v-if="row.is_cocreate_author" size="small" type="info">共创</el-tag>
                <el-tag v-if="row.is_short_drama" size="small" type="primary">短剧</el-tag>
              </div>
            </template>
          </el-table-column>
          
          <!-- 创建时间 -->
          <el-table-column label="创建时间" width="160" align="center" sortable="custom">
            <template #default="{ row }">
              {{ formatDate(row.created_at) }}
            </template>
          </el-table-column>
          
          <!-- 操作列 -->
          <el-table-column label="操作" width="160" fixed="right" align="center">
            <template #default="{ row }">
              <el-button size="small" type="primary" link @click="viewDetail(row)">
                查看详情
              </el-button>
              <el-button size="small" type="success" link @click="contactInfluencer(row)">
                联系合作
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <!-- 批量操作栏 -->
      <div v-if="selectedRows.length > 0" class="batch-actions">
        <div class="batch-info">
          已选择 <span class="selected-count">{{ selectedRows.length }}</span> 项
        </div>
        <div class="batch-buttons">
          <el-button size="small" @click="batchExport">批量导出</el-button>
          <el-button size="small" type="primary" @click="batchContact">批量联系</el-button>
        </div>
      </div>

      <!-- 分页 -->
      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.limit"
          :total="pagination.total"
          :page-sizes="[20, 50, 100, 200]"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </div>

    <!-- 达人详情对话框 -->
    <el-dialog
      v-model="detailDialogVisible"
      title="达人详情"
      width="800px"
    >
      <div v-if="selectedInfluencer" class="detail-content">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="星图ID">{{ selectedInfluencer.star_id }}</el-descriptions-item>
          <el-descriptions-item label="昵称">{{ selectedInfluencer.nick_name }}</el-descriptions-item>
          <el-descriptions-item label="粉丝数">{{ formatNumber(selectedInfluencer.follower) }}</el-descriptions-item>
          <el-descriptions-item label="达人类型">
            {{ selectedInfluencer.author_type === 1 ? '个人' : '机构' }}
          </el-descriptions-item>
          <el-descriptions-item label="性别">
            {{ selectedInfluencer.gender === 1 ? '男' : selectedInfluencer.gender === 2 ? '女' : '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="城市">{{ selectedInfluencer.city || '-' }}</el-descriptions-item>
          <el-descriptions-item label="省份">{{ selectedInfluencer.province || '-' }}</el-descriptions-item>
          <el-descriptions-item label="星图指数">{{ selectedInfluencer.star_index || '-' }}</el-descriptions-item>
          <el-descriptions-item label="1-20秒报价">{{ formatPrice(selectedInfluencer.price_1_20) }}</el-descriptions-item>
          <el-descriptions-item label="20-60秒报价">{{ formatPrice(selectedInfluencer.price_20_60) }}</el-descriptions-item>
          <el-descriptions-item label="60秒以上报价">{{ formatPrice(selectedInfluencer.price_60) }}</el-descriptions-item>
          <el-descriptions-item label="创建时间">{{ formatDate(selectedInfluencer.created_at) }}</el-descriptions-item>
        </el-descriptions>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { IconifyIcon as Icon } from '@vben/icons'
import { requestClient } from '#/api/request'

type TagNode = {
  id: number
  name: string
  children?: TagNode[]
}

// 标签筛选相关
const platform = ref<string>('星图')
const onlyActive = ref<boolean>(true)
const tree = ref<TagNode[]>([])
const selected = ref<Set<number>>(new Set())

// 达人数据相关
const loading = ref(false)
const influencerData = ref([])
const detailDialogVisible = ref(false)
const selectedInfluencer = ref(null)
const selectedRows = ref([])

// 搜索表单
const searchForm = reactive({
  search: '',
  author_type: undefined,
  gender: undefined,
  city: '',
  province: '',
  sort_by: 'created_at',
  sort_order: 'DESC',
  tag_ids: [],
})

// 分页
const pagination = reactive({
  page: 1,
  limit: 20,
  total: 0,
})

// 标签筛选方法
const isSelected = (id: number) => selected.value.has(id)

const toggle = (id: number, group?: TagNode) => {
  if (selected.value.has(id)) {
    selected.value.delete(id)
  } else {
    selected.value.add(id)
  }
  // 标签选择变化后自动应用筛选
  pagination.page = 1
  loadInfluencers()
}

const clearGroup = (group: TagNode) => {
  const walk = (n?: TagNode) => {
    if (!n) return
    selected.value.delete(n.id)
    ;(n.children || []).forEach(walk)
  }
  walk(group)
  // 清除组标签后自动应用筛选
  pagination.page = 1
  loadInfluencers()
}


const isGroupCleared = (group: TagNode) => {
  let any = false
  const walk = (n?: TagNode) => {
    if (!n) return
    if (selected.value.has(n.id)) any = true
    ;(n.children || []).forEach(walk)
  }
  walk(group)
  return !any
}

// 将后端树映射到四行
const uiRows = computed(() => {
  const rows = [
    { id: 'co', name: '合作诉求', groups: [] as TagNode[] },
    { id: 'ma', name: '匹配度', groups: [] as TagNode[] },
    { id: 'ce', name: '性价比', groups: [] as TagNode[] },
    { id: 're', name: '主题推荐', groups: [] as TagNode[] }
  ]
  const src = tree.value || []
  if (src.length <= 4) {
    src.forEach((g, i) => rows[i] && rows[i].groups.push(g))
  } else {
    const chunk = Math.ceil(src.length / 4)
    rows[0].groups = src.slice(0, chunk)
    rows[1].groups = src.slice(chunk, chunk * 2)
    rows[2].groups = src.slice(chunk * 2, chunk * 3)
    rows[3].groups = src.slice(chunk * 3)
  }
  return rows
})

const reloadTags = async () => {
  try {
    const params: Record<string, any> = {}
    if (platform.value) params.platform = platform.value
    if (onlyActive.value !== undefined) params.isActive = onlyActive.value
    const res = await requestClient.get('/tags/tree', { params })
    const data = Array.isArray(res) ? res : Array.isArray(res?.data) ? res.data : res?.data?.data || []
    tree.value = data as TagNode[]
  } catch (error) {
    ElMessage.error('加载标签失败: ' + error.message)
  }
}

const resetTagSelections = () => {
  selected.value.clear()
  pagination.page = 1
  loadInfluencers()
}

// 已选标签 chips
type Chip = { id: number; path: string }
const selectedChips = computed<Chip[]>(() => {
  const chips: Chip[] = []
  const pathMap = new Map<number, string>()

  const buildPaths = (nodes: TagNode[], prefix: string) => {
    for (const n of nodes || []) {
      const path = prefix ? `${prefix} / ${n.name}` : n.name
      pathMap.set(n.id, path)
      if (n.children && n.children.length) buildPaths(n.children, path)
    }
  }
  buildPaths(tree.value || [], '')

  selected.value.forEach((id) => {
    const path = pathMap.get(id)
    if (path) chips.push({ id, path })
  })
  return chips
})

const unselect = (id: number) => {
  selected.value.delete(id)
  // 移除标签后自动重新加载数据
  pagination.page = 1
  loadInfluencers()
}

// 达人数据方法
const loadInfluencers = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.page,
      limit: pagination.limit,
      ...searchForm,
    }
    
    // 处理标签ID数组，使用tag_ids[]格式发送
    if (selected.value.size > 0) {
      const tagIds = Array.from(selected.value)
      // 使用URLSearchParams来正确处理数组参数
      const searchParams = new URLSearchParams()
      
      // 添加基础参数
      Object.keys(params).forEach(key => {
        if (params[key] !== '' && params[key] !== undefined && params[key] !== null) {
          searchParams.append(key, params[key])
        }
      })
      
      // 添加标签ID数组参数
      tagIds.forEach(tagId => {
        searchParams.append('tag_ids[]', tagId.toString())
      })
      
      console.log('发送的参数:', searchParams.toString())
      
      // 使用raw模式获取完整响应，包括pagination信息
      const response = await requestClient.get(`/influencer?${searchParams.toString()}`, { responseReturn: 'raw' })
      
      console.log('API完整响应数据:', response)
      
      // 处理标准的API响应格式
      if (response && response.data && response.data.code === 200) {
        const responseData = response.data
        
        // 标准API响应格式: { code: 200, message: "查询成功", data: [...], pagination: {...} }
        influencerData.value = responseData.data || []
        
        // 使用后端返回的完整分页信息
        if (responseData.pagination) {
          const paginationInfo = responseData.pagination
          pagination.page = paginationInfo.page || 1
          pagination.limit = paginationInfo.pageSize || 20  // 后端返回的是 pageSize
          pagination.total = paginationInfo.total || 0
          
          console.log('分页信息解析:', {
            原始分页数据: paginationInfo,
            解析后分页: pagination
          })
        }
      } else {
        console.error('API响应格式异常:', response)
        influencerData.value = []
        pagination.total = 0
      }
    } else {
      // 没有选中标签时，清理空值后正常发送
      Object.keys(params).forEach(key => {
        if (params[key] === '' || params[key] === undefined || (Array.isArray(params[key]) && params[key].length === 0)) {
          delete params[key]
        }
      })

      // 使用raw模式获取完整响应，包括pagination信息
      const response = await requestClient.get('/influencer', { params, responseReturn: 'raw' })
      
      console.log('API完整响应数据:', response)
      
      // 处理标准的API响应格式
      if (response && response.data && response.data.code === 200) {
        const responseData = response.data
        
        // 标准API响应格式: { code: 200, message: "查询成功", data: [...], pagination: {...} }
        influencerData.value = responseData.data || []
        
        // 使用后端返回的完整分页信息
        if (responseData.pagination) {
          const paginationInfo = responseData.pagination
          pagination.page = paginationInfo.page || 1
          pagination.limit = paginationInfo.pageSize || 20  // 后端返回的是 pageSize
          pagination.total = paginationInfo.total || 0
          
          console.log('分页信息解析:', {
            原始分页数据: paginationInfo,
            解析后分页: pagination
          })
        }
       } else {
         console.error('API响应格式异常:', response)
         influencerData.value = []
         pagination.total = 0
       }
     }
    
  } catch (error) {
    ElMessage.error('加载达人数据失败: ' + error.message)
    influencerData.value = []
    pagination.total = 0
  } finally {
    loading.value = false
  }
}

const applyFilters = () => {
  pagination.page = 1
  loadInfluencers()
}

const resetSearchForm = () => {
  Object.assign(searchForm, {
    search: '',
    author_type: undefined,
    gender: undefined,
    city: '',
    province: '',
    sort_by: 'created_at',
    sort_order: 'DESC',
  })
  pagination.page = 1
  loadInfluencers()
}

// 实时筛选相关方法
let searchTimer = null

const onSearchInput = () => {
  // 防抖处理，避免频繁请求
  if (searchTimer) {
    clearTimeout(searchTimer)
  }
  searchTimer = setTimeout(() => {
    pagination.page = 1
    loadInfluencers()
  }, 500) // 500ms 防抖
}

const onSearchClear = () => {
  pagination.page = 1
  loadInfluencers()
}

const onFilterChange = () => {
  pagination.page = 1
  loadInfluencers()
}

const onCityInput = () => {
  // 防抖处理
  if (searchTimer) {
    clearTimeout(searchTimer)
  }
  searchTimer = setTimeout(() => {
    pagination.page = 1
    loadInfluencers()
  }, 500)
}

const onProvinceInput = () => {
  // 防抖处理
  if (searchTimer) {
    clearTimeout(searchTimer)
  }
  searchTimer = setTimeout(() => {
    pagination.page = 1
    loadInfluencers()
  }, 500)
}

const onSortChange = () => {
  pagination.page = 1
  loadInfluencers()
}

const resetAllFilters = () => {
  // 重置搜索表单
  Object.assign(searchForm, {
    search: '',
    author_type: undefined,
    gender: undefined,
    city: '',
    province: '',
    sort_by: 'created_at',
    sort_order: 'DESC',
  })
  // 重置标签选择
  selected.value.clear()
  pagination.page = 1
  loadInfluencers()
}

const handleSizeChange = (size) => {
  pagination.limit = size
  pagination.page = 1 // 重置到第一页
  loadInfluencers()
}

const handleCurrentChange = (page) => {
  pagination.page = page
  loadInfluencers()
}

const handleSelectionChange = (selection) => {
  selectedRows.value = selection
}

const viewDetail = (influencer) => {
  selectedInfluencer.value = influencer
  detailDialogVisible.value = true
}

const contactInfluencer = (influencer) => {
  ElMessage.info(`联系达人"${influencer.nick_name}"功能待实现`)
}

// 新增方法
const exportData = () => {
  ElMessage.info('导出数据功能待实现')
}

const refreshData = () => {
  loadInfluencers()
}

const batchExport = () => {
  ElMessage.info(`批量导出${selectedRows.value.length}个达人数据功能待实现`)
}

const batchContact = () => {
  ElMessage.info(`批量联系${selectedRows.value.length}个达人功能待实现`)
}

// 工具函数
const formatNumber = (num) => {
  if (!num || num === '0') return '0'
  const numValue = typeof num === 'string' ? parseInt(num) : num
  if (numValue >= 10000) {
    return (numValue / 10000).toFixed(1) + 'w'
  }
  return numValue.toLocaleString()
}

const formatPrice = (price) => {
  if (!price || price === '0' || price === '0.0000') return '-'
  const priceValue = typeof price === 'string' ? parseFloat(price) : price
  return '¥' + priceValue.toLocaleString()
}

const formatDate = (date) => {
  if (!date) return '-'
  return new Date(date).toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

// 生命周期
onMounted(() => {
  reloadTags()
  loadInfluencers()
})
</script>

<style scoped>
.influencer-authors-page {
  padding: 16px;
  background: var(--el-bg-color-page);
}

/* 页面标题 */
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 24px;
  padding: 20px;
  background: var(--el-bg-color);
  border-radius: 8px;
  box-shadow: var(--el-box-shadow-light);
}

.page-title h2 {
  margin: 0 0 4px 0;
  font-size: 20px;
  font-weight: 600;
  color: var(--el-text-color-primary);
}

.page-title p {
  margin: 0;
  font-size: 14px;
  color: var(--el-text-color-regular);
}

.page-actions {
  display: flex;
  gap: 8px;
}

.filter-section {
  margin-bottom: 24px;
}

.toolbar {
  display: flex;
  gap: 12px;
  align-items: center;
  margin-bottom: 10px;
}

.toolbar-center {
  display: flex;
  gap: 12px;
  align-items: center;
  flex: 1;
  justify-content: center;
}

.toolbar-right {
  margin-left: auto;
}

.toolbar-select {
  width: 120px;
}

/* 已选条件 chips 区 */
.chips-bar {
  display: flex;
  align-items: center;
  gap: 12px;
  background: var(--el-bg-color);
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 8px;
  padding: 8px 12px;
  margin-bottom: 12px;
  box-shadow: var(--el-box-shadow-light);
}

.chips-left {
  font-weight: 600;
  color: var(--el-text-color-regular);
}

.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  flex: 1;
}

.group-market-filters table {
  width: 100%;
  border-collapse: separate;
  border-spacing: 0 8px;
}

.group-row th,
.group-row td {
  background: var(--el-bg-color);
}

.group-row th {
  width: 112px;
  text-align: right;
  color: var(--el-text-color-primary);
  font-weight: 600;
  padding: 12px 12px;
  border-radius: 8px 0 0 8px;
  border: 1px solid var(--el-border-color-lighter);
  border-right: 0;
}

.group-row td {
  padding: 10px 12px;
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 0 8px 8px 0;
  box-shadow: inset 0 0 0 1px var(--el-fill-color-lighter);
}

.primary-filters.one-line {
  display: grid;
  grid-template-columns: 100px 1fr;
  align-items: center;
  padding: 6px 0;
  border-bottom: 1px dashed var(--el-border-color-lighter);
  row-gap: 4px;
}

.primary-filters.one-line:last-child {
  border-bottom: 0;
}

.title-container {
  text-align: right;
  padding-right: 8px;
}

.title .text {
  font-size: 13px;
  color: var(--el-text-color-regular);
  font-weight: 600;
}

.filter-content.new {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 12px;
  align-items: flex-start;
}

.filter-btn {
  height: 28px;
  line-height: 28px;
  padding: 0 10px;
  border-radius: 14px;
  font-size: 13px;
  margin: 0;
  vertical-align: top;
  display: inline-flex;
  align-items: center;
}

.filter-btn .iconify {
  vertical-align: middle;
}

.filter-btn.is-all {
  color: var(--el-text-color-regular);
}

.filter-btn:hover {
  transform: none;
  box-shadow: none;
}

.level4 .filter-btn {
  height: 24px;
  line-height: 24px;
  padding: 0 10px;
  border-radius: 12px;
  font-size: 12px;
}

.dropdown-menu {
  padding: 12px 14px;
  background: var(--el-bg-color);
  border: 1px solid var(--el-border-color);
  border-radius: 10px;
  box-shadow: 0 10px 26px rgba(0, 0, 0, 0.12), 0 2px 8px rgba(0, 0, 0, 0.08);
}

.dropdown-menu.wide {
  padding: 12px 14px;
}

.level34 {
  display: grid;
  grid-template-columns: 1fr;
  gap: 10px;
  max-width: 600px;
}

.level3 {
  border-left: 2px solid var(--el-border-color);
  padding-left: 10px;
}

.l3-title {
  margin-bottom: 4px;
  cursor: pointer;
}

.level4 {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 8px;
  align-items: baseline;
}

.data-section {
  background: var(--el-bg-color);
  border-radius: 8px;
  padding: 16px;
  box-shadow: var(--el-box-shadow-light);
}

.search-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  padding-bottom: 16px;
  border-bottom: 1px solid var(--el-border-color-lighter);
}

.search-left {
  display: flex;
  gap: 12px;
  align-items: center;
  flex-wrap: wrap;
}

.search-right {
  display: flex;
  gap: 8px;
}

.stats-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  padding: 12px;
  background: var(--el-fill-color-lighter);
  border-radius: 6px;
}

.stats-left {
  display: flex;
  gap: 24px;
}

.stats-item {
  display: flex;
  align-items: center;
  gap: 4px;
}

.stats-label {
  color: var(--el-text-color-regular);
  font-size: 14px;
}

.stats-value {
  color: var(--el-color-primary);
  font-weight: 600;
}

.sort-controls {
  display: flex;
  align-items: center;
  gap: 8px;
}

.sort-label {
  color: var(--el-text-color-regular);
  font-size: 14px;
}

/* 表格样式 */
.table-container {
  margin-bottom: 16px;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.user-details {
  flex: 1;
  min-width: 0;
}

.user-details .nick-name {
  font-weight: 600;
  color: var(--el-text-color-primary);
  margin-bottom: 4px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.user-details .star-id {
  font-size: 12px;
  color: var(--el-text-color-regular);
}

.number-value {
  font-weight: 600;
  color: var(--el-color-primary);
}

.price-value {
  font-weight: 500;
  color: var(--el-text-color-primary);
}

.feature-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}

/* 批量操作栏 */
.batch-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  background: var(--el-color-primary-light-9);
  border: 1px solid var(--el-color-primary-light-7);
  border-radius: 6px;
  margin-bottom: 16px;
}

.batch-info {
  color: var(--el-text-color-primary);
  font-size: 14px;
}

.selected-count {
  color: var(--el-color-primary);
  font-weight: 600;
}

.batch-buttons {
  display: flex;
  gap: 8px;
}

.pagination-wrapper {
  display: flex;
  justify-content: center;
  margin-top: 16px;
}

.detail-content {
  padding: 16px 0;
}

@media (max-width: 768px) {
  .page-header {
    flex-direction: column;
    gap: 16px;
    align-items: stretch;
  }
  
  .primary-filters.one-line {
    grid-template-columns: 88px 1fr;
  }
  
  .search-toolbar {
    flex-direction: column;
    gap: 12px;
    align-items: stretch;
  }
  
  .search-left {
    flex-wrap: wrap;
  }
  
  .stats-bar {
    flex-direction: column;
    gap: 12px;
    align-items: stretch;
  }
  
  .stats-left {
    justify-content: space-between;
  }
  
  .batch-actions {
    flex-direction: column;
    gap: 12px;
    align-items: stretch;
  }
}
</style>