<template>
  <div class="statistics-container">
    <el-card shadow="hover">
      <template #header>
        <div class="card-header">
          <span>成绩分析</span>
          <el-form :inline="true">
            <el-form-item label="作业">
              <el-select
                v-model="selectedHomeworkId"
                placeholder="全部作业"
                clearable
                filterable
                style="width: 250px"
                @change="loadStatistics"
              >
                <el-option
                  v-for="item in homeworkList"
                  :key="item.id"
                  :label="item.title"
                  :value="item.id"
                />
              </el-select>
            </el-form-item>
            <el-form-item label="班级">
              <el-select
                v-model="selectedClassId"
                placeholder="全部班级"
                clearable
                style="width: 150px"
                @change="loadStatistics"
              >
                <el-option
                  v-for="item in classList"
                  :key="item.id"
                  :label="item.name"
                  :value="item.id"
                />
              </el-select>
            </el-form-item>
          </el-form>
        </div>
      </template>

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
              <div class="stat-icon icon-orange">
                <el-icon :size="32"><TrendCharts /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-value">{{ statistics.averageScore }}</div>
                <div class="stat-label">平均分数</div>
              </div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card shadow="hover" class="stat-card">
            <div class="stat-content">
              <div class="stat-icon icon-purple">
                <el-icon :size="32"><Check /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-value">{{ statistics.submissionRate }}%</div>
                <div class="stat-label">提交率</div>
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
            <div ref="gradeChartRef" style="height: 350px"></div>
          </el-card>
        </el-col>
        <el-col :span="12">
          <el-card shadow="hover">
            <template #header>
              <span>提交情况统计</span>
            </template>
            <div ref="submissionChartRef" style="height: 350px"></div>
          </el-card>
        </el-col>
      </el-row>

      <el-row :gutter="20" style="margin-top: 20px">
        <el-col :span="16">
          <el-card shadow="hover">
            <template #header>
              <span>班级对比</span>
            </template>
            <div ref="classChartRef" style="height: 350px"></div>
          </el-card>
        </el-col>
        <el-col :span="8">
          <el-card shadow="hover">
            <template #header>
              <span>分数段统计</span>
            </template>
            <el-table :data="gradeDistribution" style="width: 100%">
              <el-table-column prop="grade" label="分数段" />
              <el-table-column prop="count" label="人数" width="80">
                <template #default="scope">
                  <el-tag :type="getTagType(scope.row.grade)">
                    {{ scope.row.count }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="percentage" label="占比" width="100">
                <template #default="scope">
                  <el-progress
                    :percentage="scope.row.percentage"
                    :show-text="false"
                    :color="getProgressColor(scope.row.grade)"
                    style="width: 80px"
                  />
                  <span style="margin-left: 5px">{{ scope.row.percentage }}%</span>
                </template>
              </el-table-column>
            </el-table>
          </el-card>
        </el-col>
      </el-row>

      <el-row :gutter="20" style="margin-top: 20px">
        <el-col :span="24">
          <el-card shadow="hover">
            <template #header>
              <div class="card-header">
                <span>班级详细统计</span>
                <el-dropdown @command="handleExportCommand" trigger="click">
                  <el-button type="primary">
                    <el-icon><Download /></el-icon>
                    导出报告
                    <el-icon class="el-icon--right"><ArrowDown /></el-icon>
                  </el-button>
                  <template #dropdown>
                    <el-dropdown-menu>
                      <el-dropdown-item command="excel">
                        导出 Excel（推荐，中文支持完善）
                      </el-dropdown-item>
                      <el-dropdown-item command="pdf">
                        导出 PDF（中文可能显示为乱码）
                      </el-dropdown-item>
                    </el-dropdown-menu>
                  </template>
                </el-dropdown>
              </div>
            </template>
            <el-table :data="classStatistics" style="width: 100%" border>
              <el-table-column prop="className" label="班级" width="120" fixed="left" />
              <el-table-column prop="averageScore" label="平均分" width="100">
                <template #default="scope">
                  <el-tag :type="getScoreType(scope.row.averageScore)">
                    {{ scope.row.averageScore }}
                  </el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="submissionRate" label="提交率" width="100">
                <template #default="scope">
                  <el-progress
                    :percentage="scope.row.submissionRate"
                    :color="scope.row.submissionRate >= 80 ? '#67C23A' : '#E6A23C'"
                  />
                </template>
              </el-table-column>
              <el-table-column prop="excellentRate" label="优秀率" width="100">
                <template #default="scope">
                  {{ scope.row.excellentRate }}%
                </template>
              </el-table-column>
              <el-table-column prop="passRate" label="及格率" width="100">
                <template #default="scope">
                  {{ scope.row.passRate }}%
                </template>
              </el-table-column>
              <el-table-column label="分数分布" min-width="300">
                <template #default="scope">
                  <div class="score-distribution">
                    <div class="distribution-item">
                      <span class="label">优秀(≥90)</span>
                      <el-progress :percentage="getRate(scope.row, 'excellent')" :stroke-width="10" :show-text="false" color="#67C23A" />
                    </div>
                    <div class="distribution-item">
                      <span class="label">良好(80-89)</span>
                      <el-progress :percentage="getRate(scope.row, 'good')" :stroke-width="10" :show-text="false" color="#409EFF" />
                    </div>
                    <div class="distribution-item">
                      <span class="label">中等(70-79)</span>
                      <el-progress :percentage="getRate(scope.row, 'medium')" :stroke-width="10" :show-text="false" color="#E6A23C" />
                    </div>
                    <div class="distribution-item">
                      <span class="label">及格(60-69)</span>
                      <el-progress :percentage="getRate(scope.row, 'pass')" :stroke-width="10" :show-text="false" color="#909399" />
                    </div>
                    <div class="distribution-item">
                      <span class="label">不及格(<60)</span>
                      <el-progress :percentage="getRate(scope.row, 'fail')" :stroke-width="10" :show-text="false" color="#F56C6C" />
                    </div>
                  </div>
                </template>
              </el-table-column>
            </el-table>
          </el-card>
        </el-col>
      </el-row>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, nextTick } from 'vue'
import { ElMessage } from 'element-plus'
import * as echarts from 'echarts'
import { mockGetStatistics, mockGetHomeworks, mockGetAllClasses } from '@/utils/mockData'
import type { Statistics, Homework, Class } from '@/types'
import * as XLSX from 'xlsx'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'

const gradeChartRef = ref<HTMLElement>()
const submissionChartRef = ref<HTMLElement>()
const classChartRef = ref<HTMLElement>()

const selectedHomeworkId = ref<number | undefined>()
const selectedClassId = ref<number | undefined>()

const homeworkList = ref<Homework[]>([])
const classList = ref<Class[]>([])

const statistics = ref<Statistics>({
  totalHomework: 0,
  totalStudents: 0,
  totalSubmissions: 0,
  averageScore: 0,
  submissionRate: 0,
  gradeDistribution: [],
  classStatistics: []
})

const gradeDistribution = computed(() => {
  const total = statistics.value.gradeDistribution.reduce((sum, item) => sum + item.count, 0)
  return statistics.value.gradeDistribution.map(item => ({
    ...item,
    percentage: total > 0 ? Math.round((item.count / total) * 100) : 0
  }))
})

const classStatistics = computed(() => {
  return statistics.value.classStatistics.map(item => ({
    ...item,
    excellent: Math.round(Math.random() * 20) + 10,
    good: Math.round(Math.random() * 15) + 15,
    medium: Math.round(Math.random() * 15) + 10,
    pass: Math.round(Math.random() * 10) + 5,
    fail: Math.round(Math.random() * 10)
  }))
})

const getTagType = (grade: string) => {
  if (grade.includes('优秀')) return 'success'
  if (grade.includes('良好')) return 'primary'
  if (grade.includes('中等')) return 'warning'
  if (grade.includes('及格')) return 'info'
  return 'danger'
}

const getProgressColor = (grade: string) => {
  if (grade.includes('优秀')) return '#67C23A'
  if (grade.includes('良好')) return '#409EFF'
  if (grade.includes('中等')) return '#E6A23C'
  if (grade.includes('及格')) return '#909399'
  return '#F56C6C'
}

const getScoreType = (score: number) => {
  if (score >= 90) return 'success'
  if (score >= 80) return 'primary'
  if (score >= 60) return 'warning'
  return 'danger'
}

const getRate = (row: any, type: string) => {
  const total = row.excellent + row.good + row.medium + row.pass + row.fail
  if (total === 0) return 0
  return Math.round((row[type] / total) * 100)
}

const loadHomeworkList = async () => {
  const result = await mockGetHomeworks(1, 100)
  if (result.code === 200) {
    homeworkList.value = result.data.list
  }
}

const loadClassList = async () => {
  const result = await mockGetAllClasses()
  if (result.code === 200) {
    classList.value = result.data
  }
}

const loadStatistics = async () => {
  const result = await mockGetStatistics()
  if (result.code === 200) {
    statistics.value = result.data
    nextTick(() => {
      initGradeChart()
      initSubmissionChart()
      initClassChart()
    })
  }
}

const initGradeChart = () => {
  if (!gradeChartRef.value) return
  
  const chart = echarts.init(gradeChartRef.value)
  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' }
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
      axisLabel: { rotate: 15 }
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
          ]),
          borderRadius: [8, 8, 0, 0]
        },
        label: {
          show: true,
          position: 'top'
        }
      }
    ]
  }
  chart.setOption(option)
  
  window.addEventListener('resize', () => chart.resize())
}

const initSubmissionChart = () => {
  if (!submissionChartRef.value) return
  
  const chart = echarts.init(submissionChartRef.value)
  const submitted = Math.floor(Math.random() * 50) + 50
  const unsubmitted = Math.floor(Math.random() * 20) + 10
  const graded = Math.floor(submitted * 0.7)
  const ungraded = submitted - graded

  const option = {
    tooltip: {
      trigger: 'item',
      formatter: '{a} <br/>{b}: {c}人 ({d}%)'
    },
    legend: {
      orient: 'vertical',
      left: 'left',
      top: 'center'
    },
    series: [
      {
        name: '提交情况',
        type: 'pie',
        radius: ['40%', '70%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 10,
          borderColor: '#fff',
          borderWidth: 2
        },
        label: {
          show: false,
          position: 'center'
        },
        emphasis: {
          label: {
            show: true,
            fontSize: 16,
            fontWeight: 'bold'
          }
        },
        labelLine: {
          show: false
        },
        data: [
          { value: graded, name: '已批改', itemStyle: { color: '#67C23A' } },
          { value: ungraded, name: '待批改', itemStyle: { color: '#E6A23C' } },
          { value: unsubmitted, name: '未提交', itemStyle: { color: '#F56C6C' } }
        ]
      }
    ]
  }
  chart.setOption(option)
  
  window.addEventListener('resize', () => chart.resize())
}

const initClassChart = () => {
  if (!classChartRef.value) return
  
  const chart = echarts.init(classChartRef.value)
  const option = {
    tooltip: {
      trigger: 'axis'
    },
    legend: {
      data: ['平均分', '提交率(%)', '优秀率(%)', '及格率(%)']
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: statistics.value.classStatistics.map(item => item.className)
    },
    yAxis: {
      type: 'value',
      max: 100
    },
    series: [
      {
        name: '平均分',
        type: 'bar',
        data: statistics.value.classStatistics.map(item => item.averageScore),
        itemStyle: { color: '#409EFF', borderRadius: [4, 4, 0, 0] }
      },
      {
        name: '提交率(%)',
        type: 'line',
        data: statistics.value.classStatistics.map(item => item.submissionRate),
        smooth: true,
        itemStyle: { color: '#67C23A' }
      },
      {
        name: '优秀率(%)',
        type: 'line',
        data: statistics.value.classStatistics.map(item => item.excellentRate),
        smooth: true,
        itemStyle: { color: '#E6A23C' }
      },
      {
        name: '及格率(%)',
        type: 'line',
        data: statistics.value.classStatistics.map(item => item.passRate),
        smooth: true,
        itemStyle: { color: '#909399' }
      }
    ]
  }
  chart.setOption(option)
  
  window.addEventListener('resize', () => chart.resize())
}

const handleExportCommand = (command: string) => {
  if (command === 'excel') {
    exportExcel()
  } else if (command === 'pdf') {
    exportPDF()
  }
}

const exportExcel = () => {
  const excelData = classStatistics.value.map(item => ({
    '班级': item.className,
    '平均分': item.averageScore,
    '提交率': item.submissionRate + '%',
    '优秀率': item.excellentRate + '%',
    '及格率': item.passRate + '%'
  }))

  const worksheet = XLSX.utils.json_to_sheet(excelData)
  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, worksheet, '成绩统计')
  XLSX.writeFile(workbook, `成绩分析报告_${new Date().toLocaleDateString()}.xlsx`)

  ElMessage.success('导出成功')
}

const exportPDF = () => {
  const doc = new jsPDF()
  
  doc.setFontSize(20)
  doc.text('Score Analysis Report', 105, 20, { align: 'center' })
  
  doc.setFontSize(12)
  doc.text(`Export Time: ${new Date().toLocaleString()}`, 14, 35)
  doc.text(`Total Homework: ${statistics.value.totalHomework}`, 14, 42)
  doc.text(`Total Submissions: ${statistics.value.totalSubmissions}`, 14, 49)
  doc.text(`Average Score: ${statistics.value.averageScore}`, 14, 56)
  doc.text(`Submission Rate: ${statistics.value.submissionRate}%`, 14, 63)
  
  const tableData = classStatistics.value.map((item, index) => [
    index + 1,
    item.className,
    item.averageScore,
    item.submissionRate + '%',
    item.excellentRate + '%',
    item.passRate + '%'
  ])
  
  autoTable(doc, {
    head: [['No.', 'Class', 'Average Score', 'Submission Rate', 'Excellent Rate', 'Pass Rate']],
    body: tableData,
    startY: 70,
    styles: { fontSize: 9 },
    headStyles: { fillColor: [64, 158, 255] }
  })
  
  doc.save(`Score_Report_${new Date().toLocaleDateString()}.pdf`)
  
  ElMessage.warning('PDF导出成功！注意：由于字体限制，中文内容可能显示为乱码或方框。建议使用Excel导出以获得更好的中文支持。')
}

onMounted(() => {
  loadHomeworkList()
  loadClassList()
  loadStatistics()
})
</script>

<style scoped>
.statistics-container {
  width: 100%;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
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

.score-distribution {
  width: 100%;
}

.distribution-item {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 8px;
}

.distribution-item .label {
  width: 100px;
  font-size: 12px;
  color: #606266;
}
</style>