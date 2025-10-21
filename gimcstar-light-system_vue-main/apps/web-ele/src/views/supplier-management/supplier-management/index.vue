<template>
  <div class="supplier-management">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-left">
        <h1 class="page-title">供应商管理</h1>
        <p class="page-description">管理供应商信息和合作关系</p>
      </div>
      <div class="header-right">
        <el-button type="primary" @click="handleAdd">
          <el-icon><Plus /></el-icon>
          新增供应商
        </el-button>

        <el-upload
          ref="uploadExcelRef"
          :on-change="uploadFile"
          :auto-upload="false"
          :limit="1"
        >
          <el-button>
            <el-icon><Download /></el-icon>
            导入供应商
          </el-button>
        </el-upload>

        <el-button  @click="">
          <el-icon><Upload /></el-icon>
          导出供应商
        </el-button>
      </div>
    </div>

    <!-- 搜索筛选区域 -->
    <el-card class="search-card" shadow="never">
      <el-form :model="searchForm" inline>
        <el-form-item label="供应商名称">
          <el-input
            v-model="searchForm.name"
            placeholder="请输入供应商名称"
            clearable
            style="width: 200px"
          />
        </el-form-item>
        <el-form-item label="供应商等级">
          <el-select
            v-model="searchForm.level"
            placeholder="请选择等级"
            clearable
            style="width: 150px"
          >
            <el-option label="金牌" value="GOLD" />
            <el-option label="银牌" value="SILVER" />
            <el-option label="铜牌" value="BRONZE" />
          </el-select>
        </el-form-item>
        <el-form-item label="供应商类型">
          <el-select
            v-model="searchForm.type"
            placeholder="请选择类型"
            clearable
            style="width: 150px"
          >
            <el-option label="制造商" value="MANUFACTURER" />
            <el-option label="分销商" value="DISTRIBUTOR" />
            <el-option label="代理商" value="AGENT" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select
            v-model="searchForm.status"
            placeholder="请选择状态"
            clearable
            style="width: 120px"
          >
            <el-option label="正常" value="ACTIVE" />
            <el-option label="禁用" value="INACTIVE" />
            <el-option label="暂停" value="SUSPENDED" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon>
            搜索
          </el-button>
          <el-button @click="handleReset">
            <el-icon><Refresh /></el-icon>
            重置
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 批量操作工具栏 -->
    <div v-if="selectedSuppliers.length > 0" class="batch-toolbar">
      <div class="batch-info">
        <span>已选择 {{ selectedSuppliers.length }} 个供应商</span>
        <el-button text type="primary" @click="clearSelection">取消选择</el-button>
      </div>
      <div class="batch-actions">
        <el-button type="primary" @click="handleBatchView">
          <el-icon><View /></el-icon>
          批量查看
        </el-button>
        <el-button type="warning" @click="handleBatchEdit" :disabled="selectedSuppliers.length !== 1">
          <el-icon><Edit /></el-icon>
          编辑（单选）
        </el-button>
        <el-button type="danger" @click="handleBatchDelete">
          <el-icon><Delete /></el-icon>
          批量删除
        </el-button>
      </div>
    </div>

    <!-- 供应商列表 -->
    <el-card class="table-card" shadow="never">
      <el-table
        v-loading="loading"
        :data="suppliers"
        stripe
        style="width: 100%"
        @selection-change="handleSelectionChange"
        @row-click="handleRowClick"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="name" label="供应商名称" min-width="150" />
        <el-table-column prop="level" label="等级" width="100">
          <template #default="{ row }">
            <el-tag :type="getLevelType(row.level)" size="small">
              {{ getLevelText(row.level) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="type" label="类型" width="120">
          <template #default="{ row }">
            {{ getTypeText(row.type) }}
          </template>
        </el-table-column>
        <el-table-column label="合作政策" width="120" align="center">
          <template #default="{ row }">
            <el-tooltip effect="light" placement="top" trigger="hover">
              <template #content>
                <div class="policy-tooltip">
                  <h4>合作政策详情</h4>
                  <p><strong>返点比例：</strong>{{ getPolicyInfo(row).returnRate }}</p>
                  <p><strong>资源支持：</strong>{{ getPolicyInfo(row).resourceSupport }}</p>
                  <p><strong>项目自主性：</strong>{{ getPolicyInfo(row).projectAutonomy }}</p>
                  <p><strong>政策描述：</strong>{{ getPolicyInfo(row).description }}</p>
                </div>
              </template>
              <div class="policy-stars">
                <el-rate
                  :model-value="getPolicyInfo(row).stars"
                  disabled
                  :max="5"
                  size="small"
                />
              </div>
            </el-tooltip>
          </template>
        </el-table-column>
        <el-table-column label="合作情况" width="150" align="center">
          <template #default="{ row }">
            <div class="cooperation-status">
              <div class="cooperation-level">
                <el-tag :type="getCooperationLevelType(row.cooperationStatus?.level)" size="small">
                  {{ getCooperationLevelLabel(row.cooperationStatus?.level) }}
                </el-tag>
              </div>
              <div class="cooperation-stats" v-if="row.cooperationStatus">
                <span class="cooperation-amount">总价值: {{ formatAmount(row.cooperationStatus.totalAmount) }}</span>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="联系信息" min-width="180">
          <template #default="{ row }">
            <div>{{ row.contactPerson }}</div>
            <div class="contact-detail">{{ row.contactPhone }}</div>
          </template>
        </el-table-column>
        <el-table-column prop="address" label="地址" min-width="200" show-overflow-tooltip />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)" size="small">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="创建时间" width="160">
          <template #default="{ row }">
            {{ formatDate(row.createdAt) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="handleView(row)">
              查看
            </el-button>
            <el-button link type="primary" @click="handleEdit(row)">
              编辑
            </el-button>
            <el-button link type="success" @click="handleEvaluation(row)">
              评价
            </el-button>
            <el-button link type="danger" @click="handleDelete(row)">
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-wrapper">
        <el-pagination
          :current-page="pagination.page"
          :page-size="pagination.pageSize"
          :total="pagination.total"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>

    <!-- 供应商详情/编辑对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="80%"
      :close-on-click-modal="!isViewDetail"
      @close="handleDialogClose"
    >
      <div v-if="isViewDetail">
        <!-- 详情模式：只读展示 -->
        <div class="detail-content">
          <div class="detail-section">
            <h3>基本信息</h3>
            <el-row :gutter="24">
              <el-col :span="8">
                <div class="detail-item">
                  <span class="detail-label">供应商名称：</span>
                  <span class="detail-value">{{ form.name }}</span>
                </div>
              </el-col>
              <el-col :span="8">
                <div class="detail-item">
                  <span class="detail-label">等级：</span>
                  <el-tag :type="getLevelType(form.level)" size="small">
                    {{ getLevelText(form.level) }}
                  </el-tag>
                </div>
              </el-col>
              <el-col :span="8">
                <div class="detail-item">
                  <span class="detail-label">类型：</span>
                  <span class="detail-value">{{ getTypeText(form.type) }}</span>
                </div>
              </el-col>
            </el-row>
            <el-row :gutter="24">
              <el-col :span="8">
                <div class="detail-item">
                  <span class="detail-label">联系人：</span>
                  <span class="detail-value">{{ form.contactPerson }}</span>
                </div>
              </el-col>
              <el-col :span="8">
                <div class="detail-item">
                  <span class="detail-label">联系电话：</span>
                  <span class="detail-value">{{ form.contactPhone }}</span>
                </div>
              </el-col>
              <el-col :span="8">
                <div class="detail-item">
                  <span class="detail-label">邮箱：</span>
                  <span class="detail-value">{{ form.contactEmail }}</span>
                </div>
              </el-col>
            </el-row>
            <el-row :gutter="24">
              <el-col :span="24">
                <div class="detail-item">
                  <span class="detail-label">地址：</span>
                  <span class="detail-value">{{ form.address }}</span>
                </div>
              </el-col>
            </el-row>
            <el-row :gutter="24">
              <el-col :span="24">
                <div class="detail-item">
                  <span class="detail-label">供应商描述：</span>
                  <span class="detail-value">{{ form.description }}</span>
                </div>
              </el-col>
            </el-row>
          </div>
        </div>
      </div>
      <div v-else>
        <!-- 编辑模式：表单 -->
        <el-form
          ref="formRef"
          :model="form"
          :rules="formRules"
          label-width="120px"
        >
          <el-row :gutter="24">
            <el-col :span="12">
              <el-form-item label="供应商名称" prop="name">
                <el-input v-model="form.name" placeholder="请输入供应商名称" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="供应商等级" prop="level">
                <el-select v-model="form.level" placeholder="请选择等级" style="width: 100%">
                  <el-option label="金牌" value="GOLD" />
                  <el-option label="银牌" value="SILVER" />
                  <el-option label="铜牌" value="BRONZE" />
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="24">
            <el-col :span="12">
              <el-form-item label="供应商类型" prop="type">
                <el-select v-model="form.type" placeholder="请选择类型" style="width: 100%">
                  <el-option label="制造商" value="MANUFACTURER" />
                  <el-option label="分销商" value="DISTRIBUTOR" />
                  <el-option label="代理商" value="AGENT" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="状态" prop="status">
                <el-select v-model="form.status" placeholder="请选择状态" style="width: 100%">
                  <el-option label="正常" value="ACTIVE" />
                  <el-option label="禁用" value="INACTIVE" />
                  <el-option label="暂停" value="SUSPENDED" />
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="24">
            <el-col :span="8">
              <el-form-item label="联系人" prop="contactPerson">
                <el-input v-model="form.contactPerson" placeholder="请输入联系人" />
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="联系电话" prop="contactPhone">
                <el-input v-model="form.contactPhone" placeholder="请输入联系电话" />
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="邮箱" prop="contactEmail">
                <el-input v-model="form.contactEmail" placeholder="请输入邮箱" />
              </el-form-item>
            </el-col>
          </el-row>
          <el-form-item label="地址" prop="address">
            <el-input v-model="form.address" placeholder="请输入地址" />
          </el-form-item>
          <el-form-item label="供应商描述">
            <el-input
              v-model="form.description"
              type="textarea"
              :rows="4"
              placeholder="请输入供应商描述"
            />
          </el-form-item>
        </el-form>
      </div>
      <template #footer v-if="!isViewDetail">
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSubmit">确定</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Search, Refresh, View, Edit, Delete, Upload, Download } from '@element-plus/icons-vue'
import { Excel, mapExcelSupplier } from '#/utils/excel'

// 响应式数据
const loading = ref(false)
const dialogVisible = ref(false)
const dialogTitle = ref('')
const isViewDetail = ref(false)
const selectedSuppliers = ref([])

const searchForm = reactive({
  name: '',
  level: '',
  type: '',
  status: ''
})

const pagination = reactive({
  page: 1,
  pageSize: 20,
  total: 0
})

const form = reactive({
  id: null,
  name: '',
  level: '',
  type: '',
  status: 'ACTIVE',
  contactPerson: '',
  contactPhone: '',
  contactEmail: '',
  address: '',
  description: ''
})

const formRules = {
  name: [{ required: true, message: '请输入供应商名称', trigger: 'blur' }],
  level: [{ required: true, message: '请选择供应商等级', trigger: 'change' }],
  type: [{ required: true, message: '请选择供应商类型', trigger: 'change' }],
  contactPerson: [{ required: true, message: '请输入联系人', trigger: 'blur' }],
  contactPhone: [{ required: true, message: '请输入联系电话', trigger: 'blur' }]
}

// 模拟数据
const suppliers = ref([
  {
    id: 1,
    name: '优质供应商A',
    level: 'GOLD',
    type: 'MANUFACTURER',
    status: 'ACTIVE',
    contactPerson: '张三',
    contactPhone: '13800138000',
    contactEmail: 'zhangsan@example.com',
    address: '北京市朝阳区xxx街道xxx号',
    description: '专业的制造商，产品质量优良',
    createdAt: '2024-01-15',
    cooperationStatus: {
      level: 'key',
      totalAmount: 1500000
    }
  },
  {
    id: 2,
    name: '可靠供应商B',
    level: 'SILVER',
    type: 'DISTRIBUTOR',
    status: 'ACTIVE',
    contactPerson: '李四',
    contactPhone: '13800138001',
    contactEmail: 'lisi@example.com',
    address: '上海市浦东新区xxx路xxx号',
    description: '经验丰富的分销商',
    createdAt: '2024-01-20',
    cooperationStatus: {
      level: 'normal',
      totalAmount: 800000
    }
  }
])

// 方法
const handleAdd = () => {
  dialogTitle.value = '新增供应商'
  isViewDetail.value = false
  resetForm()
  dialogVisible.value = true
}

const handleSearch = () => {
  ElMessage.info('搜索功能')
}

const handleReset = () => {
  searchForm.name = ''
  searchForm.level = ''
  searchForm.type = ''
  searchForm.status = ''
  ElMessage.success('重置成功')
}

const handleSelectionChange = (selection: any[]) => {
  selectedSuppliers.value = selection
}

const clearSelection = () => {
  selectedSuppliers.value = []
}

const handleBatchView = () => {
  if (selectedSuppliers.value.length === 0) {
    ElMessage.warning('请先选择要查看的供应商')
    return
  }
  handleView(selectedSuppliers.value[0])
}

const handleBatchEdit = () => {
  if (selectedSuppliers.value.length !== 1) {
    ElMessage.warning('编辑操作只能选择一个供应商')
    return
  }
  handleEdit(selectedSuppliers.value[0])
}

const handleBatchDelete = () => {
  if (selectedSuppliers.value.length === 0) {
    ElMessage.warning('请先选择要删除的供应商')
    return
  }
  
  const supplierNames = selectedSuppliers.value.map(s => s.name).join('、')
  ElMessageBox.confirm(
    `确定要删除选中的 ${selectedSuppliers.value.length} 个供应商吗？\n${supplierNames}`,
    '删除确认',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    ElMessage.success(`成功删除 ${selectedSuppliers.value.length} 个供应商`)
    selectedSuppliers.value = []
  })
}

const handleRowClick = (row: any) => {
  // 行点击处理
}

const handleView = (row: any) => {
  dialogTitle.value = '供应商详情'
  isViewDetail.value = true
  Object.assign(form, row)
  dialogVisible.value = true
}

const handleEdit = (row: any) => {
  dialogTitle.value = '编辑供应商'
  isViewDetail.value = false
  Object.assign(form, row)
  dialogVisible.value = true
}

const handleEvaluation = (row: any) => {
  ElMessage.info(`跳转到供应商 ${row.name} 的评价页面`)
}

const handleDelete = (row: any) => {
  ElMessageBox.confirm(`确定要删除供应商 "${row.name}" 吗？`, '删除确认', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    ElMessage.success('删除成功')
  })
}

const handleSizeChange = (size: number) => {
  pagination.pageSize = size
}

const handleCurrentChange = (page: number) => {
  pagination.page = page
}

const handleDialogClose = () => {
  resetForm()
}

const handleSubmit = () => {
  ElMessage.success('保存成功')
  dialogVisible.value = false
}

const resetForm = () => {
  form.id = null
  form.name = ''
  form.level = ''
  form.type = ''
  form.status = 'ACTIVE'
  form.contactPerson = ''
  form.contactPhone = ''
  form.contactEmail = ''
  form.address = ''
  form.description = ''
}

// 工具方法
const getLevelType = (level: string) => {
  const typeMap: Record<string, string> = {
    GOLD: 'warning',
    SILVER: 'info',
    BRONZE: 'success'
  }
  return typeMap[level] || 'info'
}

const getLevelText = (level: string) => {
  const textMap: Record<string, string> = {
    GOLD: '金牌',
    SILVER: '银牌',
    BRONZE: '铜牌'
  }
  return textMap[level] || level
}

const getTypeText = (type: string) => {
  const textMap: Record<string, string> = {
    MANUFACTURER: '制造商',
    DISTRIBUTOR: '分销商',
    AGENT: '代理商'
  }
  return textMap[type] || type
}

const getStatusType = (status: string) => {
  const typeMap: Record<string, string> = {
    ACTIVE: 'success',
    INACTIVE: 'info',
    SUSPENDED: 'danger'
  }
  return typeMap[status] || 'info'
}

const getStatusText = (status: string) => {
  const textMap: Record<string, string> = {
    ACTIVE: '正常',
    INACTIVE: '禁用',
    SUSPENDED: '暂停'
  }
  return textMap[status] || status
}

const getPolicyInfo = (supplier: any) => {
  // 根据供应商等级和类型生成默认政策
  const level = supplier.level
  const type = supplier.type
  
  if (level === 'GOLD') {
    return {
      returnRate: '8-12%',
      resourceSupport: '全面支持',
      projectAutonomy: '高度自主',
      description: '战略供应商，优惠返点+资源支持+高度自主',
      stars: 5
    }
  } else if (level === 'SILVER') {
    return {
      returnRate: '5-8%',
      resourceSupport: '部分支持',
      projectAutonomy: '中等自主',
      description: '优质供应商，根据业务量分层返点+对应资源',
      stars: 4
    }
  } else {
    return {
      returnRate: '3-5%',
      resourceSupport: '基础支持',
      projectAutonomy: '标准自主',
      description: '合作供应商，标准返点+部分资源共享',
      stars: 3
    }
  }
}

const getCooperationLevelType = (level: string) => {
  const typeMap: Record<string, string> = {
    key: 'primary',
    normal: 'success',
    potential: 'warning'
  }
  return typeMap[level] || 'info'
}

const getCooperationLevelLabel = (level: string) => {
  const labelMap: Record<string, string> = {
    key: '重点供应商',
    normal: '普通供应商',
    potential: '潜在供应商'
  }
  return labelMap[level] || '未知'
}

const formatAmount = (amount: number) => {
  return `¥${(amount / 10000).toFixed(1)}万`
}

const formatDate = (dateStr: string) => {
  return new Date(dateStr).toLocaleDateString('zh-CN')
}


// 导入数据
const uploadExcelRef = ref()
 const uploadFile = async (file: any) => {
  // 表头字段数组
  const header = Object.values(mapExcelSupplier);
  if (file.raw?.type !== 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' 
      && file.raw?.type !== 'application/vnd.ms-excel') {
    ElMessage.error('文件格式错误，请重新上传！')
    // 移除上传的文件
     uploadExcelRef.value!.handleRemove(file)
    return false
  }
  // 对excel文件进行处理
  try {
    const excel = new Excel(file.raw);
    // 导入文件获取数据
    const res = await excel.importExcel({ header });
    res.shift()
    console.log(res);
  } catch (err) {
    console.log(err);
  }finally{
    ElMessage.success('导入成功')
    uploadExcelRef.value!.handleRemove(file)
  }
}

onMounted(() => {
  pagination.total = suppliers.value.length
})
</script>

<style scoped>
.supplier-management {
  padding: 20px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 24px;
  padding-bottom: 16px;
  border-bottom: 1px solid #e4e7ed;
}

.header-left {
  flex: 1;
}

.page-title {
  font-size: 24px;
  font-weight: 600;
  color: #303133;
  margin: 0 0 8px 0;
}

.page-description {
  color: #606266;
  margin: 0;
}

.header-right {
  display: flex;
  gap: 12px;
}

.search-card,
.table-card {
  margin-bottom: 20px;
  border: 1px solid #e4e7ed;
}

.batch-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  background: #f5f7fa;
  border-radius: 6px;
  margin-bottom: 16px;
}

.batch-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.batch-actions {
  display: flex;
  gap: 8px;
}

.contact-detail {
  font-size: 12px;
  color: #909399;
}

.cooperation-status {
  text-align: center;
}

.cooperation-level {
  margin-bottom: 4px;
}

.cooperation-amount {
  font-size: 12px;
  color: #606266;
}

.policy-stars {
  display: flex;
  justify-content: center;
}

.policy-tooltip h4 {
  margin: 0 0 8px 0;
  color: #303133;
}

.policy-tooltip p {
  margin: 4px 0;
  font-size: 13px;
  color: #606266;
}

.pagination-wrapper {
  display: flex;
  justify-content: center;
  margin-top: 20px;
}

.detail-content {
  padding: 16px 0;
}

.detail-section {
  margin-bottom: 24px;
}

.detail-section h3 {
  margin: 0 0 16px 0;
  color: #303133;
  font-size: 16px;
  border-bottom: 1px solid #e4e7ed;
  padding-bottom: 8px;
}

.detail-item {
  margin-bottom: 12px;
}

.detail-label {
  font-weight: 600;
  color: #606266;
  margin-right: 8px;
}

.detail-value {
  color: #303133;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}
</style>