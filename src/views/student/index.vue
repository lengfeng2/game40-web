<template>
  <div class="student-container">
    <el-card shadow="hover">
      <template #header>
        <div class="card-header">
          <span>学生管理</span>
          <div class="header-actions">
            <el-button type="primary" @click="handleAdd">
              <el-icon><Plus /></el-icon>
              新增学生
            </el-button>
            <el-upload
              :auto-upload="false"
              :show-file-list="false"
              accept=".xlsx,.xls"
              @change="handleImport"
            >
              <el-button type="success">
                <el-icon><Upload /></el-icon>
                导入学生
              </el-button>
            </el-upload>
            <el-button type="warning" @click="handleExport">
              <el-icon><Download /></el-icon>
              导出学生
            </el-button>
          </div>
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
        <el-form-item label="关键词">
          <el-input
            v-model="searchForm.keyword"
            placeholder="姓名/学号"
            clearable
            style="width: 200px"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
      
      <el-table :data="studentList" v-loading="loading" style="width: 100%">
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="studentNo" label="学号" width="150" />
        <el-table-column prop="name" label="姓名" width="100" />
        <el-table-column prop="gender" label="性别" width="80">
          <template #default="scope">
            <el-tag :type="scope.row.gender === 'male' ? 'primary' : 'danger'" size="small">
              {{ scope.row.gender === 'male' ? '男' : '女' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="className" label="班级" width="120" />
        <el-table-column prop="email" label="邮箱" />
        <el-table-column prop="createTime" label="创建时间" width="180" />
        <el-table-column label="操作" fixed="right" width="200">
          <template #default="scope">
            <el-button type="primary" link @click="handleEdit(scope.row)">编辑</el-button>
            <el-button type="danger" link @click="handleDelete(scope.row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
      
      <el-pagination
        v-model:current-page="currentPage"
        v-model:page-size="pageSize"
        :total="total"
        :page-sizes="[10, 20, 50, 100]"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="loadStudentList"
        @current-change="loadStudentList"
        style="margin-top: 20px; justify-content: flex-end"
      />
    </el-card>

    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑学生' : '新增学生'"
      width="500px"
      :close-on-click-modal="false"
    >
      <el-form
        ref="formRef"
        :model="formData"
        :rules="rules"
        label-width="80px"
      >
        <el-form-item label="学号" prop="studentNo">
          <el-input v-model="formData.studentNo" placeholder="请输入学号" />
        </el-form-item>
        <el-form-item label="姓名" prop="name">
          <el-input v-model="formData.name" placeholder="请输入姓名" />
        </el-form-item>
        <el-form-item label="性别" prop="gender">
          <el-radio-group v-model="formData.gender">
            <el-radio value="male">男</el-radio>
            <el-radio value="female">女</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="班级" prop="classId">
          <el-select v-model="formData.classId" placeholder="请选择班级" style="width: 100%">
            <el-option
              v-for="item in classList"
              :key="item.id"
              :label="item.name"
              :value="item.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="邮箱" prop="email">
          <el-input v-model="formData.email" placeholder="请输入邮箱" />
        </el-form-item>
        <el-form-item label="手机号" prop="phone">
          <el-input v-model="formData.phone" placeholder="请输入手机号" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitLoading" @click="handleSubmit">
          确定
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox, type FormInstance, type FormRules, type UploadFile } from 'element-plus'
import { mockGetStudents, mockGetAllClasses, mockCreateStudent, mockUpdateStudent, mockDeleteStudent, mockImportStudents, type ImportStudentData, type ImportResult } from '@/utils/mockData'
import type { Student, Class } from '@/types'
import * as XLSX from 'xlsx'

const loading = ref(false)
const submitLoading = ref(false)
const dialogVisible = ref(false)
const isEdit = ref(false)
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

const studentList = ref<Student[]>([])
const classList = ref<Class[]>([])
const formRef = ref<FormInstance>()

const searchForm = reactive({
  classId: undefined as number | undefined,
  keyword: ''
})

const formData = reactive({
  id: 0,
  studentNo: '',
  name: '',
  gender: 'male' as 'male' | 'female',
  classId: 0,
  className: '',
  email: '',
  phone: ''
})

const rules: FormRules = {
  studentNo: [{ required: true, message: '请输入学号', trigger: 'blur' }],
  name: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
  gender: [{ required: true, message: '请选择性别', trigger: 'change' }],
  classId: [{ required: true, message: '请选择班级', trigger: 'change' }]
}

const loadClassList = async () => {
  const result = await mockGetAllClasses()
  if (result.code === 200) {
    classList.value = result.data
  }
}

const loadStudentList = async () => {
  loading.value = true
  const result = await mockGetStudents(currentPage.value, pageSize.value, searchForm.classId)
  loading.value = false
  
  if (result.code === 200) {
    let list = result.data.list
    if (searchForm.keyword) {
      list = list.filter(s => 
        s.name.includes(searchForm.keyword) || 
        s.studentNo.includes(searchForm.keyword)
      )
    }
    studentList.value = list
    total.value = list.length
  }
}

const resetForm = () => {
  formData.id = 0
  formData.studentNo = ''
  formData.name = ''
  formData.gender = 'male'
  formData.classId = 0
  formData.className = ''
  formData.email = ''
  formData.phone = ''
  formRef.value?.resetFields()
}

const handleSearch = () => {
  currentPage.value = 1
  loadStudentList()
}

const handleReset = () => {
  searchForm.classId = undefined
  searchForm.keyword = ''
  currentPage.value = 1
  loadStudentList()
}

const handleAdd = () => {
  isEdit.value = false
  resetForm()
  dialogVisible.value = true
}

const handleEdit = (row: Student) => {
  isEdit.value = true
  formData.id = row.id
  formData.studentNo = row.studentNo
  formData.name = row.name
  formData.gender = row.gender
  formData.classId = row.classId
  formData.className = row.className || ''
  formData.email = row.email || ''
  formData.phone = row.phone || ''
  dialogVisible.value = true
}

const handleDelete = async (row: Student) => {
  try {
    await ElMessageBox.confirm(`确定要删除学生「${row.name}」吗？`, '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    const result = await mockDeleteStudent(row.id)
    if (result.code === 200) {
      ElMessage.success('删除成功')
      loadStudentList()
    } else {
      ElMessage.error(result.message)
    }
  } catch {
    // 用户取消
  }
}

const handleSubmit = async () => {
  if (!formRef.value) return
  
  await formRef.value.validate(async (valid) => {
    if (valid) {
      submitLoading.value = true
      
      const selectedClass = classList.value.find(c => c.id === formData.classId)
      const data = {
        studentNo: formData.studentNo,
        name: formData.name,
        gender: formData.gender,
        classId: formData.classId,
        className: selectedClass?.name || '',
        email: formData.email,
        phone: formData.phone
      }
      
      let result
      if (isEdit.value) {
        result = await mockUpdateStudent(formData.id, data)
      } else {
        result = await mockCreateStudent(data as any)
      }
      
      submitLoading.value = false
      
      if (result.code === 200) {
        ElMessage.success(isEdit.value ? '编辑成功' : '创建成功')
        dialogVisible.value = false
        currentPage.value = 1
        loadStudentList()
      } else {
        ElMessage.error(result.message)
      }
    }
  })
}

const importing = ref(false)

const handleImport = async (file: UploadFile) => {
  const fileName = file.name || ''
  const validExtensions = ['.xlsx', '.xls']
  const isValid = validExtensions.some(ext => fileName.toLowerCase().endsWith(ext))
  
  if (!isValid) {
    ElMessage.error('文件格式错误，请上传 .xlsx 或 .xls 格式的文件')
    return
  }

  if (!file.raw) {
    ElMessage.error('文件读取失败，请重试')
    return
  }

  const reader = new FileReader()
  
  reader.onload = async (e) => {
    try {
      importing.value = true
      
      const data = e.target?.result
      const workbook = XLSX.read(data, { type: 'binary' })
      
      if (workbook.SheetNames.length === 0) {
        ElMessage.error('Excel文件中没有工作表')
        importing.value = false
        return
      }
      
      const firstSheetName = workbook.SheetNames[0]
      const worksheet = workbook.Sheets[firstSheetName]
      const jsonData = XLSX.utils.sheet_to_json(worksheet) as ImportStudentData[]
      
      if (jsonData.length === 0) {
        ElMessage.warning('Excel文件中没有有效数据')
        importing.value = false
        return
      }
      
      const requiredColumns = ['学号', '姓名', '班级']
      const firstRow = jsonData[0]
      const firstRowObj = firstRow as Record<string, any>
      const missingColumns = requiredColumns.filter(col => !(col in firstRowObj))
      
      if (missingColumns.length > 0) {
        ElMessage.error(`Excel文件缺少必要的列：${missingColumns.join('、')}\n请确保包含：学号、姓名、班级 列`)
        importing.value = false
        return
      }
      
      const result = await mockImportStudents(jsonData)
      
      importing.value = false
      
      if (result.code === 200) {
        const importResult = result.data
        let message = `导入完成！\n新增：${importResult.success} 条\n更新：${importResult.updated} 条`
        
        if (importResult.failed > 0) {
          message += `\n失败：${importResult.failed} 条`
          ElMessage.warning({
            message: message,
            dangerouslyUseHTMLString: false,
            duration: 5000
          })
          
          if (importResult.errors.length > 0) {
            console.error('导入错误:', importResult.errors)
          }
        } else {
          ElMessage.success(message)
        }
        
        currentPage.value = 1
        loadStudentList()
      } else {
        ElMessage.error(result.message)
      }
      
      console.log('导入结果:', result.data)
    } catch (error) {
      importing.value = false
      console.error('Excel解析错误:', error)
      ElMessage.error('文件解析失败，请检查文件格式是否正确')
    }
  }
  
  reader.onerror = () => {
    importing.value = false
    ElMessage.error('文件读取失败，请重试')
  }
  
  reader.readAsBinaryString(file.raw)
}

const handleExport = () => {
  const exportData = studentList.value.map(item => ({
    '学号': item.studentNo,
    '姓名': item.name,
    '性别': item.gender === 'male' ? '男' : '女',
    '班级': item.className,
    '邮箱': item.email || '',
    '创建时间': item.createTime
  }))
  
  const worksheet = XLSX.utils.json_to_sheet(exportData)
  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, worksheet, '学生列表')
  XLSX.writeFile(workbook, `学生列表_${new Date().toLocaleDateString()}.xlsx`)
  
  ElMessage.success('导出成功')
}

onMounted(() => {
  loadClassList()
  loadStudentList()
})
</script>

<style scoped>
.student-container {
  width: 100%;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-actions {
  display: flex;
  gap: 10px;
}

.search-form {
  margin-bottom: 20px;
}
</style>