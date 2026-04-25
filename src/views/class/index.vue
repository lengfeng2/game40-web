<template>
  <div class="class-container">
    <el-card shadow="hover">
      <template #header>
        <div class="card-header">
          <span>班级管理</span>
          <el-button type="primary" @click="handleAdd">
            <el-icon><Plus /></el-icon>
            新增班级
          </el-button>
        </div>
      </template>
      
      <el-table :data="classList" v-loading="loading" style="width: 100%">
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="name" label="班级名称" />
        <el-table-column prop="grade" label="年级" width="100" />
        <el-table-column prop="teacherName" label="班主任" width="120" />
        <el-table-column prop="studentCount" label="学生人数" width="120" />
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
        :page-sizes="[10, 20, 50]"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="loadClassList"
        @current-change="loadClassList"
        style="margin-top: 20px; justify-content: flex-end"
      />
    </el-card>

    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑班级' : '新增班级'"
      width="500px"
      :close-on-click-modal="false"
    >
      <el-form
        ref="formRef"
        :model="formData"
        :rules="rules"
        label-width="80px"
      >
        <el-form-item label="班级名称" prop="name">
          <el-input v-model="formData.name" placeholder="请输入班级名称" />
        </el-form-item>
        <el-form-item label="年级" prop="grade">
          <el-select v-model="formData.grade" placeholder="请选择年级" style="width: 100%">
            <el-option label="高一" value="高一" />
            <el-option label="高二" value="高二" />
            <el-option label="高三" value="高三" />
            <el-option label="初一" value="初一" />
            <el-option label="初二" value="初二" />
            <el-option label="初三" value="初三" />
          </el-select>
        </el-form-item>
        <el-form-item label="班主任" prop="teacherId">
          <el-select v-model="formData.teacherId" placeholder="请选择班主任" style="width: 100%">
            <el-option label="张老师" :value="2" />
            <el-option label="李老师" :value="3" />
          </el-select>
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
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'
import { mockGetClasses, mockCreateClass, mockUpdateClass, mockDeleteClass } from '@/utils/mockData'
import type { Class } from '@/types'

const loading = ref(false)
const submitLoading = ref(false)
const dialogVisible = ref(false)
const isEdit = ref(false)
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

const classList = ref<Class[]>([])
const formRef = ref<FormInstance>()

const formData = reactive({
  id: 0,
  name: '',
  grade: '',
  teacherId: 0,
  teacherName: ''
})

const rules: FormRules = {
  name: [{ required: true, message: '请输入班级名称', trigger: 'blur' }],
  grade: [{ required: true, message: '请选择年级', trigger: 'change' }],
  teacherId: [{ required: true, message: '请选择班主任', trigger: 'change' }]
}

const loadClassList = async () => {
  loading.value = true
  const result = await mockGetClasses(currentPage.value, pageSize.value)
  loading.value = false
  
  if (result.code === 200) {
    classList.value = result.data.list
    total.value = result.data.total
  }
}

const resetForm = () => {
  formData.id = 0
  formData.name = ''
  formData.grade = ''
  formData.teacherId = 0
  formData.teacherName = ''
  formRef.value?.resetFields()
}

const handleAdd = () => {
  isEdit.value = false
  resetForm()
  dialogVisible.value = true
}

const handleEdit = (row: Class) => {
  isEdit.value = true
  formData.id = row.id
  formData.name = row.name
  formData.grade = row.grade
  formData.teacherId = row.teacherId
  formData.teacherName = row.teacherName || ''
  dialogVisible.value = true
}

const handleDelete = async (row: Class) => {
  try {
    await ElMessageBox.confirm(`确定要删除班级「${row.name}」吗？`, '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    const result = await mockDeleteClass(row.id)
    if (result.code === 200) {
      ElMessage.success('删除成功')
      loadClassList()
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
      
      const teacherMap: Record<number, string> = {
        2: '张老师',
        3: '李老师'
      }
      
      const data = {
        name: formData.name,
        grade: formData.grade,
        teacherId: formData.teacherId,
        teacherName: teacherMap[formData.teacherId] || ''
      }
      
      let result
      if (isEdit.value) {
        result = await mockUpdateClass(formData.id, data)
      } else {
        result = await mockCreateClass(data as any)
      }
      
      submitLoading.value = false
      
      if (result.code === 200) {
        ElMessage.success(isEdit.value ? '编辑成功' : '创建成功')
        dialogVisible.value = false
        loadClassList()
      } else {
        ElMessage.error(result.message)
      }
    }
  })
}

onMounted(() => {
  loadClassList()
})
</script>

<style scoped>
.class-container {
  width: 100%;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>