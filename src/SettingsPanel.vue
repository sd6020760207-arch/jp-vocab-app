<script setup>
import { useAppStore } from './stores/appStore'

const appStore = useAppStore()
const emit = defineEmits(['close'])

</script>

<template>
  <div class="panel-mask" @click="emit('close')">
    <div class="settings-panel" @click.stop>
      <div class="panel-header">
        <h2>設定</h2>
        <button class="close-btn" @click="emit('close')">×</button>
      </div>

      <div class="setting-section">
        <h3>資料管理</h3>
          <button
            class="danger-btn"
            @click="appStore.clearFavoriteWords()"
            >
            清除收藏愛心
          </button>

          <button
            class="danger-btn"
            @click="appStore.clearLevelRecords()"
            >
            清除關卡進度
          </button>
      </div>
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

.settings-panel {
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

.setting-section {
  margin-top: 18px;
}


.setting-section h3 {
  margin: 0 0 12px;
  font-size: 16px;
  color: #3d352f;
}


.danger-btn {
  width: 100%;
  border: none;
  border-radius: 16px;
  background: #fff0f0;
  color: #c94b4b;
  padding: 14px 16px;
  margin-bottom: 10px;
  font-size: 15px;
  font-weight: 700;
  cursor: pointer;
  border: 1px solid #ffd0d0;
}


.danger-btn:active {
  transform: scale(0.98);
}
</style>
