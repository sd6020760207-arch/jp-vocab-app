<script setup>
import { ref ,onMounted} from 'vue';

const props = defineProps({
    levels: Array
});//接收傳進來的資料

const emit = defineEmits(["start"]);

</script>

<template>

    <div  class="menu-card">
      <h1 class="title">單字三選一</h1>
      <p class="subtitle">選一個關卡開始。答錯會丟到隊尾，逃不掉。</p>

      <div class="level-list">
        <button
          v-for="level in props.levels"
          :key="level.id"
          class="level-btn"
          @click="emit('start',level)"
        >
          {{ level.title }}
        </button>
      </div>
    </div>

</template>
<style scoped>

.menu-card {
  border: 1px solid #ddd;
  border-radius: 16px;
  padding: 24px;
  background: #fff;
}

.title {
  font-size: 32px;
  font-weight: 700;
  text-align: center;
  margin: 0 0 8px;
}

.subtitle {
  text-align: center;
  color: #666;
  margin: 0 0 24px;
}

.level-list {
  display: grid;
  gap: 12px;
}

.level-btn {
  width: 100%;
  padding: 14px 16px;
  border: 1px solid #ccc;
  border-radius: 12px;
  background: #f8f8f8;
  font-size: 16px;
  cursor: pointer;
  text-align: left;
}

.level-btn:hover {
  background: #efefef;
}
</style>