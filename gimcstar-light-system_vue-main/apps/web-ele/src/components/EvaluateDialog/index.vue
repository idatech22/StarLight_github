<script setup lang="ts">
import { ref } from 'vue'
import { IconifyIcon as Icon } from '@vben/icons'
import { ElMessage } from 'element-plus'

 withDefaults(defineProps<{
        visible: Boolean
    }>(), {
        visible: () => false
    })
    const emit = defineEmits<{
        (e: 'update:visible', value: boolean): void
    }>()

    const handleClose = () => {
        thumbsUpActive.value = false
        thumbsDownActive.value = false
        evaluateContent.value = ''
        costPerformance.value = ''
        degreeOfAdaptanility.value = ''
        emit('update:visible', false)
    }

    const thumbsUpActive = ref(false)
    const thumbsDownActive = ref(false)
    const handleClick = (type: string) => {
        if (type === 'thumbs-up') {
            thumbsUpActive.value = true
            thumbsDownActive.value = false
        } else if (type === 'thumbs-down') {
            thumbsDownActive.value = true
            thumbsUpActive.value = false
        }
    }

    const evaluateContent = ref('')
    const costPerformance = ref('')
    const degreeOfAdaptanility = ref('')
    const handleConfirm = () => {
        if (!thumbsUpActive.value && !thumbsDownActive.value) {
            ElMessage.warning('请选择评价')
            return
        }else {
            if(!evaluateContent.value && !costPerformance.value && !degreeOfAdaptanility.value) {
                ElMessage.warning('请至少输入一项评价内容')
                return
            }
        }
        handleClose()
    }
</script>

<template>
    <el-dialog
        title="评价"
        :model-value="visible"
        @update:model-value="handleClose"
        width="30%"
    >
        <div class="evaluate-dialog-btn">
            <Icon class="thumbs-up" icon="lucide:thumbs-up" @click="handleClick('thumbs-up')" :class="{'active': thumbsUpActive}" />
            <Icon class="thumbs-down" icon="lucide:thumbs-down" @click="handleClick('thumbs-down')" :class="{'active': thumbsDownActive}" />
        </div>
        <el-input v-model="evaluateContent" placeholder="请输入评价内容" type="textarea" :rows="2" />
        <br><br>
        <el-input v-model="costPerformance" placeholder="性价比" type="textarea" :rows="2" />
        <br><br>
        <el-input v-model="degreeOfAdaptanility" placeholder="配合度" type="textarea" :rows="2" />
        <template #footer>
            <div class="dialog-footer">
                <el-button type="danger" @click="handleClose">取消</el-button>
                <el-button type="primary" @click="handleConfirm">确认</el-button>
            </div>
        </template>
    </el-dialog>
</template>

<style scoped>
.evaluate-dialog-btn {
    display: flex;
    justify-content: center;
    align-items: center;
}
.thumbs-up, .thumbs-down {
    font-size: 42px;
    margin-right: 30px;
    margin-bottom: 10px;
    cursor: pointer;
}
.thumbs-up {
    margin-right: 0;
}
.thumbs-down {
    margin-left: 30px;
}

.active {
    color: #409eff;
}
</style>