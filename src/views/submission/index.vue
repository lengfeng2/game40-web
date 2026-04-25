<template>
  <div class="submission-container">
    <el-card shadow="hover">
      <template #header>
        <div class="card-header">
          <span>提交列表</span>
          <div>
            <el-dropdown @command="handleExportCommand" trigger="click">
              <el-button type="warning">
                <el-icon><Download /></el-icon>
                导出成绩
                <el-icon class="el-icon--right"><ArrowDown /></el-icon>
              </el-button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item command="selected" :disabled="selectedSubmissions.length === 0">
                    导出已选择 ({{ selectedSubmissions.length }}条)
                  </el-dropdown-item>
                  <el-dropdown-item command="all" :disabled="submissionList.length === 0">
                    导出全部 ({{ submissionList.length }}条)
                  </el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </div>
        </div>
      </template>
      
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="作业">
          <el-select v-model="searchForm.homeworkId" placeholder="全部作业" clearable filterable style="width: 250px">
            <el-option
              v-for="item in homeworkList"
              :key="item.id"
              :label="item.title"
              :value="item.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="全部状态" clearable style="width: 120px">
            <el-option label="已提交" value="submitted" />
            <el-option label="批改中" value="grading" />
            <el-option label="已批改" value="graded" />
            <el-option label="已退回" value="returned" />
          </el-select>
        </el-form-item>
        <el-form-item label="关键词">
          <el-input
            v-model="searchForm.keyword"
            placeholder="学生姓名/学号"
            clearable
            style="width: 200px"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
      
      <el-table 
        :data="submissionList" 
        v-loading="loading" 
        style="width: 100%"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="50" align="center" />
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="studentNo" label="学号" width="150" />
        <el-table-column prop="studentName" label="学生姓名" width="100" />
        <el-table-column prop="homeworkTitle" label="作业标题" min-width="200" />
        <el-table-column prop="totalScore" label="得分" width="100">
          <template #default="scope">
            <el-tag v-if="scope.row.status === 'graded'" :type="getScoreType(scope.row.totalScore)">
              {{ scope.row.totalScore }}分
            </el-tag>
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="scope">
            <el-tag :type="getStatusType(scope.row.status)" size="small">
              {{ getStatusText(scope.row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="submitTime" label="提交时间" width="180" />
        <el-table-column prop="gradingTime" label="批改时间" width="180">
          <template #default="scope">
            {{ scope.row.gradingTime || '-' }}
          </template>
        </el-table-column>
        <el-table-column label="操作" fixed="right" width="200">
          <template #default="scope">
            <el-button
              v-if="['submitted', 'grading'].includes(scope.row.status)"
              type="primary"
              link
              @click="handleGrading(scope.row)"
            >
              去批改
            </el-button>
            <el-button
              v-else
              type="primary"
              link
              @click="handleView(scope.row)"
            >
              查看详情
            </el-button>
            <el-button
              v-if="scope.row.status === 'graded'"
              type="danger"
              link
              @click="handleReturn(scope.row)"
            >
              退回重做
            </el-button>
          </template>
        </el-table-column>
      </el-table>
      
      <el-pagination
        v-model:current-page="currentPage"
        v-model:page-size="pageSize"
        :total="total"
        :page-sizes="[10, 20, 50, 100]"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="loadSubmissionList"
        @current-change="loadSubmissionList"
        style="margin-top: 20px; justify-content: flex-end"
      />
    </el-card>

    <el-dialog v-model="returnDialogVisible" title="退回重做" width="500px">
      <el-form :model="returnForm" label-width="80px">
        <el-form-item label="退回原因">
          <el-input
            v-model="returnForm.comment"
            type="textarea"
            :rows="4"
            placeholder="请输入退回原因"
            maxlength="500"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="returnDialogVisible = false">取消</el-button>
        <el-button type="danger" :loading="returnLoading" @click="confirmReturn">
          确认退回
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { mockGetSubmissions, mockGetHomeworks, mockReturnSubmission, mockGetHomeworkById } from '@/utils/mockData'
import type { Submission, Homework } from '@/types'
import * as XLSX from 'xlsx'

const router = useRouter()

const loading = ref(false)
const returnLoading = ref(false)
const returnDialogVisible = ref(false)
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

const submissionList = ref<Submission[]>([])
const homeworkList = ref<Homework[]>([])
const currentSubmission = ref<Submission | null>(null)
const selectedSubmissions = ref<Submission[]>([])

const searchForm = reactive({
  homeworkId: undefined as number | undefined,
  status: undefined as string | undefined,
  keyword: ''
})

const returnForm = reactive({
  comment: ''
})

const loadHomeworkList = async () => {
  const result = await mockGetHomeworks(1, 100)
  if (result.code === 200) {
    homeworkList.value = result.data.list
  }
}

const loadSubmissionList = async () => {
  loading.value = true
  const result = await mockGetSubmissions(currentPage.value, pageSize.value, searchForm.homeworkId, searchForm.status)
  loading.value = false
  
  if (result.code === 200) {
    let list = result.data.list
    if (searchForm.keyword) {
      list = list.filter(s => 
        s.studentName?.includes(searchForm.keyword) || 
        s.studentNo?.includes(searchForm.keyword)
      )
    }
    submissionList.value = list
    total.value = list.length
  }
}

const handleSearch = () => {
  currentPage.value = 1
  loadSubmissionList()
}

const handleReset = () => {
  searchForm.homeworkId = undefined
  searchForm.status = undefined
  searchForm.keyword = ''
  currentPage.value = 1
  loadSubmissionList()
}

const getScoreType = (score: number) => {
  if (score >= 90) return 'success'
  if (score >= 80) return 'primary'
  if (score >= 60) return 'warning'
  return 'danger'
}

const getStatusType = (status: string) => {
  const map: Record<string, string> = {
    submitted: 'warning',
    grading: 'primary',
    graded: 'success',
    returned: 'danger'
  }
  return map[status] || 'info'
}

const getStatusText = (status: string) => {
  const map: Record<string, string> = {
    submitted: '已提交',
    grading: '批改中',
    graded: '已批改',
    returned: '已退回'
  }
  return map[status] || status
}

const handleGrading = (row: Submission) => {
  router.push(`/grading/${row.id}`)
}

const handleView = (row: Submission) => {
  router.push(`/grading/${row.id}`)
}

const handleReturn = (row: Submission) => {
  currentSubmission.value = row
  returnForm.comment = ''
  returnDialogVisible.value = true
}

const handleSelectionChange = (selection: Submission[]) => {
  selectedSubmissions.value = selection
}

const confirmReturn = async () => {
  if (!currentSubmission.value) return
  
  if (!returnForm.comment.trim()) {
    ElMessage.warning('请输入退回原因')
    return
  }
  
  returnLoading.value = true
  const result = await mockReturnSubmission(currentSubmission.value.id, returnForm.comment)
  returnLoading.value = false
  
  if (result.code === 200) {
    ElMessage.success('退回成功')
    returnDialogVisible.value = false
    loadSubmissionList()
  } else {
    ElMessage.error(result.message)
  }
}

const handleExportCommand = (command: string) => {
  if (command === 'selected') {
    if (selectedSubmissions.value.length === 0) {
      ElMessage.warning('请先选择要导出的数据')
      return
    }
    handleExport(selectedSubmissions.value)
  } else if (command === 'all') {
    handleExport(submissionList.value)
  }
}

const handleExport = async (exportData: Submission[]) => {
  if (exportData.length === 0) {
    ElMessage.warning('没有可导出的数据')
    return
  }

  const uniqueHomeworkIds = [...new Set(exportData.map(s => s.homeworkId))]
  
  if (uniqueHomeworkIds.length === 1 && searchForm.homeworkId) {
    const homeworkResult = await mockGetHomeworkById(searchForm.homeworkId)
    if (homeworkResult.code === 200) {
      const homework = homeworkResult.data
      
      const excelData = exportData.map(item => ({
        '学号': item.studentNo || '',
        '姓名': item.studentName || '',
        '作业': homework.title,
        '总分': homework.totalScore + '分',
        '得分': item.status === 'graded' ? item.totalScore + '分' : '未批改',
        '状态': getStatusText(item.status),
        '提交时间': item.submitTime,
        '评语': item.comment || ''
      }))
      
      const worksheet = XLSX.utils.json_to_sheet(excelData)
      const workbook = XLSX.utils.book_new()
      XLSX.utils.book_append_sheet(workbook, worksheet, '成绩列表')
      XLSX.writeFile(workbook, `成绩列表_${homework.title}_${new Date().toLocaleDateString()}.xlsx`)
      
      ElMessage.success(`成功导出 ${exportData.length} 条数据`)
      return
    }
  }
  
  const excelData = exportData.map(item => ({
    '学号': item.studentNo || '',
    '姓名': item.studentName || '',
    '作业': item.homeworkTitle || '',
    '得分': item.status === 'graded' ? item.totalScore + '分' : '未批改',
    '状态': getStatusText(item.status),
    '提交时间': item.submitTime,
    '评语': item.comment || ''
  }))
  
  const worksheet = XLSX.utils.json_to_sheet(excelData)
  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, worksheet, '成绩列表')
  XLSX.writeFile(workbook, `成绩列表_${new Date().toLocaleDateString()}.xlsx`)
  
  ElMessage.success(`成功导出 ${exportData.length} 条数据`)
}

onMounted(() => {
  loadHomeworkList()
  loadSubmissionList()
})
</script>

<style scoped>
.submission-container {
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