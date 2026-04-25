<template>
  <div class="homework-container">
    <el-card shadow="hover">
      <template #header>
        <div class="card-header">
          <span>作业管理</span>
          <el-button type="primary" @click="$router.push('/homework/create')">
            <el-icon><Plus /></el-icon>
            创建作业
          </el-button>
        </div>
      </template>
      
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="班级">
          <el-select v-model="searchForm.classId" placeholder="全部班级" clearable style="width: 150px">
            <el-option
              v-for="item in classList"
              :key="item.id"
              :label="item.name"
              :value="item.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="全部状态" clearable style="width: 120px">
            <el-option label="草稿" value="draft" />
            <el-option label="已发布" value="published" />
            <el-option label="已关闭" value="closed" />
          </el-select>
        </el-form-item>
        <el-form-item label="关键词">
          <el-input
            v-model="searchForm.keyword"
            placeholder="作业标题"
            clearable
            style="width: 200px"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
      
      <el-table :data="homeworkList" v-loading="loading" style="width: 100%">
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="title" label="作业标题" min-width="200" />
        <el-table-column prop="className" label="班级" width="120" />
        <el-table-column prop="totalScore" label="总分" width="80">
          <template #default="scope">
            {{ scope.row.totalScore }}分
          </template>
        </el-table-column>
        <el-table-column prop="deadline" label="截止时间" width="180">
          <template #default="scope">
            <el-tag :type="isOverdue(scope.row.deadline) ? 'danger' : 'success'" size="small">
              {{ scope.row.deadline }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="scope">
            <el-tag :type="getStatusType(scope.row.status)" size="small">
              {{ getStatusText(scope.row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" width="180" />
        <el-table-column label="操作" fixed="right" width="280">
          <template #default="scope">
            <el-button
              v-if="scope.row.status === 'draft'"
              type="success"
              link
              @click="handlePublish(scope.row)"
            >
              发布
            </el-button>
            <el-button type="primary" link @click="handleView(scope.row)">查看</el-button>
            <el-button type="primary" link @click="handleEdit(scope.row)">编辑</el-button>
            <el-button type="warning" link @click="handleExport(scope.row)">导出</el-button>
            <el-button type="danger" link @click="handleDelete(scope.row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
      
      <el-pagination
        v-model:current-page="currentPage"
        v-model:page-size="pageSize"
        :total="total"
        :page-sizes="[10, 20, 50]"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="loadHomeworkList"
        @current-change="loadHomeworkList"
        style="margin-top: 20px; justify-content: flex-end"
      />
    </el-card>

    <el-dialog v-model="viewDialogVisible" title="作业详情" width="700px">
      <el-descriptions :column="2" border v-if="currentHomework">
        <el-descriptions-item label="作业标题">{{ currentHomework.title }}</el-descriptions-item>
        <el-descriptions-item label="所属班级">{{ currentHomework.className }}</el-descriptions-item>
        <el-descriptions-item label="总分">{{ currentHomework.totalScore }}分</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusType(currentHomework.status)">
            {{ getStatusText(currentHomework.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="截止时间" :span="2">{{ currentHomework.deadline }}</el-descriptions-item>
        <el-descriptions-item label="作业描述" :span="2">{{ currentHomework.description }}</el-descriptions-item>
      </el-descriptions>
      
      <el-divider>题目列表</el-divider>
      
      <el-table :data="currentHomework?.questions || []" style="width: 100%">
        <el-table-column prop="id" label="序号" width="80">
          <template #default="scope">
            第{{ scope.$index + 1 }}题
          </template>
        </el-table-column>
        <el-table-column prop="type" label="题型" width="100">
          <template #default="scope">
            {{ getQuestionTypeText(scope.row.type) }}
          </template>
        </el-table-column>
        <el-table-column prop="content" label="题目内容" />
        <el-table-column prop="score" label="分值" width="80">
          <template #default="scope">
            {{ scope.row.score }}分
          </template>
        </el-table-column>
      </el-table>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { mockGetHomeworks, mockGetAllClasses, mockPublishHomework, mockDeleteHomework, mockGetSubmissionStatistics } from '@/utils/mockData'
import type { Homework, Class } from '@/types'
import dayjs from 'dayjs'
import * as XLSX from 'xlsx'

const router = useRouter()

const loading = ref(false)
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)
const viewDialogVisible = ref(false)

const homeworkList = ref<Homework[]>([])
const classList = ref<Class[]>([])
const currentHomework = ref<Homework | null>(null)

const searchForm = reactive({
  classId: undefined as number | undefined,
  status: undefined as string | undefined,
  keyword: ''
})

const loadClassList = async () => {
  const result = await mockGetAllClasses()
  if (result.code === 200) {
    classList.value = result.data
  }
}

const loadHomeworkList = async () => {
  loading.value = true
  const result = await mockGetHomeworks(currentPage.value, pageSize.value, searchForm.classId, searchForm.status)
  loading.value = false
  
  if (result.code === 200) {
    let list = result.data.list
    if (searchForm.keyword) {
      list = list.filter(h => h.title.includes(searchForm.keyword))
    }
    homeworkList.value = list
    total.value = list.length
  }
}

const handleSearch = () => {
  currentPage.value = 1
  loadHomeworkList()
}

const handleReset = () => {
  searchForm.classId = undefined
  searchForm.status = undefined
  searchForm.keyword = ''
  currentPage.value = 1
  loadHomeworkList()
}

const isOverdue = (deadline: string) => {
  return dayjs().isAfter(dayjs(deadline))
}

const getStatusType = (status: string) => {
  const map: Record<string, string> = {
    draft: 'info',
    published: 'success',
    closed: 'danger'
  }
  return map[status] || 'info'
}

const getStatusText = (status: string) => {
  const map: Record<string, string> = {
    draft: '草稿',
    published: '已发布',
    closed: '已关闭'
  }
  return map[status] || status
}

const getQuestionTypeText = (type: string) => {
  const map: Record<string, string> = {
    single_choice: '单选题',
    multiple_choice: '多选题',
    fill_blank: '填空题',
    essay: '简答题',
    picture: '作图题'
  }
  return map[type] || type
}

const handleView = (row: Homework) => {
  currentHomework.value = row
  viewDialogVisible.value = true
}

const handleEdit = (row: Homework) => {
  router.push(`/homework/edit/${row.id}`)
}

const handlePublish = async (row: Homework) => {
  try {
    await ElMessageBox.confirm(`确定要发布作业「${row.title}」吗？发布后学生即可看到。`, '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    const result = await mockPublishHomework(row.id)
    if (result.code === 200) {
      ElMessage.success('发布成功')
      loadHomeworkList()
    } else {
      ElMessage.error(result.message)
    }
  } catch {
    // 用户取消
  }
}

const handleDelete = async (row: Homework) => {
  try {
    await ElMessageBox.confirm(`确定要删除作业「${row.title}」吗？`, '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    const result = await mockDeleteHomework(row.id)
    if (result.code === 200) {
      ElMessage.success('删除成功')
      loadHomeworkList()
    } else {
      ElMessage.error(result.message)
    }
  } catch {
    // 用户取消
  }
}

const handleExport = async (row: Homework) => {
  const statsResult = await mockGetSubmissionStatistics(row.id)
  if (statsResult.code !== 200) {
    ElMessage.error('获取统计数据失败')
    return
  }
  
  const stats = statsResult.data
  
  const exportData = [
    { '作业标题': row.title, '班级': row.className || '', '总分': row.totalScore + '分', '截止时间': row.deadline },
    {},
    { '统计信息': '' },
    { '已交': stats.submitted, '未交': stats.unsubmitted, '已批改': stats.graded, '未批改': stats.ungraded },
    { '平均分': stats.averageScore, '最高分': stats.maxScore, '最低分': stats.minScore },
    {},
    { '题目列表': '' },
    { '序号': '题型', '题目': '分值', '答案': '' }
  ]
  
  row.questions.forEach((q, index) => {
    exportData.push({
      '序号': `第${index + 1}题`,
      '题型': getQuestionTypeText(q.type),
      '题目': q.content,
      '分值': q.score + '分',
      '答案': q.answer || ''
    })
  })
  
  const worksheet = XLSX.utils.json_to_sheet(exportData)
  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, worksheet, '作业详情')
  XLSX.writeFile(workbook, `${row.title}_${new Date().toLocaleDateString()}.xlsx`)
  
  ElMessage.success('导出成功')
}

onMounted(() => {
  loadClassList()
  loadHomeworkList()
})
</script>

<style scoped>
.homework-container {
  width: 100%;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.search-form {
  margin-bottom: 20px;
}
</style>