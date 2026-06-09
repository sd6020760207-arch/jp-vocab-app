<script setup>
import { useAppStore } from './stores/appStore'


const appStore = useAppStore()


const emit = defineEmits(['close'])


async function selectVillage(jlpt) {//選擇村莊等級資料
  await appStore.changeJlpt(jlpt)
  emit('close')//關掉這個頁面返回主選單
}
</script>


<template>
  <div class="panel-mask" @click="emit('close')">
    <div class="village-panel" @click.stop>
      <div class="panel-header">
        <h2>選擇村莊</h2>
        <button class="close-btn" @click="emit('close')">×</button>
      </div>


      <button
        class="village-option"
        :class="{ active: appStore.selectedJlpt === 'N5' }"
        @click="selectVillage('N5')"
      >
        <div class="village-name">N5 村莊</div>
        <div class="village-desc">基礎單字區</div>
      </button>


      <button
        class="village-option"
        :class="{ active: appStore.selectedJlpt === 'N4' }"
        @click="selectVillage('N4')"
      >
        <div class="village-name">N4 村莊</div>
        <div class="village-desc">初中級單字區</div>
      </button>
    </div>
  </div>
</template>


<style scoped>
.panel-mask {
  position: absolute;
  inset: 0;
  z-index: 50;
  background: rgba(0, 0, 0, 0.28);
  display: flex;
  align-items: flex-end;
  justify-content: center;
}


.village-panel {
  width: 100%;
  background: #fffdf8;
  border-radius: 24px 24px 0 0;
  padding: 20px;
  box-sizing: border-box;
  box-shadow: 0 -8px 28px rgba(0, 0, 0, 0.16);
}


.panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}


.panel-header h2 {
  margin: 0;
  font-size: 22px;
  color: #3d352f;
}


.close-btn {
  width: 36px;
  height: 36px;
  border: none;
  border-radius: 50%;
  background: #f0ece5;
  color: #555;
  font-size: 26px;
  cursor: pointer;
}


.village-option {
  width: 100%;
  border: 1px solid #e6e0d8;
  border-radius: 16px;
  background: #fff;
  padding: 16px;
  margin-bottom: 12px;
  text-align: left;
  cursor: pointer;
}


.village-option.active {
  border-color: #2d9fb0;
  background: #edf9fb;
}


.village-name {
  font-size: 20px;
  color: #2d9fb0;
  margin-bottom: 6px;
}


.village-desc {
  font-size: 14px;
  color: #777;
}
</style>

