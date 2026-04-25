<template>
  <div class="dashboard-container">
    <el-row :gutter="20">
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-content">
            <div class="stat-icon icon-blue">
              <el-icon :size="32"><Document /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ statistics.totalHomework }}</div>
              <div class="stat-label">作业总数</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-content">
            <div class="stat-icon icon-green">
              <el-icon :size="32"><User /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ statistics.totalStudents }}</div>
              <div class="stat-label">学生总数</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-content">
            <div class="stat-icon icon-orange">
              <el-icon :size="32"><List /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ statistics.totalSubmissions }}</div>
              <div class="stat-label">提交总数</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover" class="stat-card">
          <div class="stat-content">
            <div class="stat-icon icon-purple">
              <el-icon :size="32"><TrendCharts /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ statistics.averageScore }}</div>
              <div class="stat-label">平均分数</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" style="margin-top: 20px">
      <el-col :span="12">
        <el-card shadow="hover">
          <template #header>
            <span>成绩分布</span>
          </template>
          <div ref="gradeChartRef" style="height: 300px"></div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card shadow="hover">
          <template #header>
            <span>班级统计</span>
          </template>
          <el-table :data="statistics.classStatistics" style="width: 100%">
            <el-table-column prop="className" label="班级" width="120" />
            <el-table-column prop="averageScore" label="平均分">
              <template #default="scope">
                <el-tag :type="getScoreType(scope.row.averageScore)">
                  {{ scope.row.averageScore }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="submissionRate" label="提交率">
              <template #default="scope">
                {{ scope.row.submissionRate }}%
              </template>
            </el-table-column>
            <el-table-column prop="passRate" label="及格率">
              <template #default="scope">
                {{ scope.row.passRate }}%
              </template>
            </el-table-column>
            <el-table-column prop="excellentRate" label="优秀率">
              <template #default="scope">
                {{ scope.row.excellentRate }}%
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" style="margin-top: 20px">
      <el-col :span="16">
        <el-card shadow="hover">
          <template #header>
            <div class="card-header">
              <span>最近作业</span>
              <el-button type="primary" link @click="$router.push('/homework')">查看全部</el-button>
            </div>
          </template>
          <el-table :data="recentHomeworks" style="width: 100%">
            <el-table-column prop="title" label="作业标题" />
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
          </el-table>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card shadow="hover">
          <template #header>
            <div class="card-header">
              <span>待批改作业</span>
              <el-badge :value="pendingCount" class="item">
                <el-button type="primary" link @click="$router.push('/submission')">查看全部</el-button>
              </el-badge>
            </div>
          </template>
          <el-timeline>
            <el-timeline-item
              v-for="item in pendingSubmissions"
              :key="item.id"
              :timestamp="item.submitTime"
              placement="top"
            >
              <el-card shadow="hover" class="timeline-card">
                <h4>{{ item.studentName }}</h4>
                <p>{{ item.homeworkTitle }}</p>
                <el-button type="primary" link size="small" @click="goToGrading(item.id)">
                  去批改
                </el-button>
              </el-card>
            </el-timeline-item>
          </el-timeline>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import * as echarts from 'echarts'
import { mockGetStatistics, mockGetHomeworks, mockGetSubmissions } from '@/utils/mockData'
import type { Statistics, Homework, Submission } from '@/types'
import dayjs from 'dayjs'

const router = useRouter()

const gradeChartRef = ref<HTMLElement>()
const statistics = ref<Statistics>({
  totalHomework: 0,
  totalStudents: 0,
  totalSubmissions: 0,
  averageScore: 0,
  submissionRate: 0,
  gradeDistribution: [],
  classStatistics: []
})

const recentHomeworks = ref<Homework[]>([])
const pendingSubmissions = ref<Submission[]>([])
const pendingCount = ref(0)

const loadStatistics = async () => {
  const result = await mockGetStatistics()
  if (result.code === 200) {
    statistics.value = result.data
    nextTick(() => {
      initChart()
    })
  }
}

const loadRecentHomeworks = async () => {
  const result = await mockGetHomeworks(1, 5)
  if (result.code === 200) {
    recentHomeworks.value = result.data.list
  }
}

const loadPendingSubmissions = async () => {
  const result = await mockGetSubmissions(1, 5, undefined, 'submitted')
  if (result.code === 200) {
    pendingSubmissions.value = result.data.list
    pendingCount.value = result.data.total
  }
}

const initChart = () => {
  if (!gradeChartRef.value) return
  
  const chart = echarts.init(gradeChartRef.value)
  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: statistics.value.gradeDistribution.map(item => item.grade),
      axisLabel: {
        rotate: 15
      }
    },
    yAxis: {
      type: 'value',
      name: '人数'
    },
    series: [
      {
        name: '人数',
        type: 'bar',
        data: statistics.value.gradeDistribution.map(item => item.count),
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#667eea' },
            { offset: 1, color: '#764ba2' }
          ])
        }
      }
    ]
  }
  chart.setOption(option)
  
  window.addEventListener('resize', () => chart.resize())
}

const getScoreType = (score: number) => {
  if (score >= 90) return 'success'
  if (score >= 80) return 'primary'
  if (score >= 60) return 'warning'
  return 'danger'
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

const goToGrading = (id: number) => {
  router.push(`/grading/${id}`)
}

onMounted(() => {
  loadStatistics()
  loadRecentHomeworks()
  loadPendingSubmissions()
})
</script>

<style scoped>
.dashboard-container {
  width: 100%;
}

.stat-card {
  margin-bottom: 20px;
}

.stat-content {
  display: flex;
  align-items: center;
  gap: 20px;
}

.stat-icon {
  width: 60px;
  height: 60px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
}

.icon-blue {
  background: linear-gradient(135deg, #409EFF 0%, #66b1ff 100%);
}

.icon-green {
  background: linear-gradient(135deg, #67C23A 0%, #85ce61 100%);
}

.icon-orange {
  background: linear-gradient(135deg, #E6A23C 0%, #ebb563 100%);
}

.icon-purple {
  background: linear-gradient(135deg, #909399 0%, #a6a9ad 100%);
}

.stat-info {
  flex: 1;
}

.stat-value {
  font-size: 28px;
  font-weight: bold;
  color: #303133;
}

.stat-label {
  font-size: 14px;
  color: #909399;
  margin-top: 5px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.timeline-card {
  padding: 10px;
}

.timeline-card h4 {
  margin: 0 0 5px 0;
  font-size: 14px;
}

.timeline-card p {
  margin: 0;
  font-size: 12px;
  color: #909399;
}
</style>