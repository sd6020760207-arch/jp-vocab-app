<script setup>
import { ref ,onMounted} from 'vue';
import GamePage from './GamePage.vue';
import MenuPage from './MenuPage.vue';
import CardPage from './CardPage.vue';
let page = ref("menu");//控制頁面一打開來就是menu
let levels = ref([]);//存API抓來的單字資料
let selectedLevel = ref(null);//選關卡之後的單字
let reviewWord = ref(null);//儲存上一個關卡的單字
let mode = ref(null);//單字卡狀態
let gameState = ref(null);//遊戲暫停後狀態

onMounted(
async function loadLevels() {
  const response = await fetch("/levels.json");//從API那顛取得資料
  const data = await response.json();//等待資料拿到後六架json格式的東西放進變數data
  levels.value = data.levels;//把變數data裡面兩個關卡放進變數levels
});

function playSound(src) {
  const audio = new Audio(src);
  audio.volume = 0.3;
  audio.play();
}//播放音效

//Menu選了關卡後會回傳關卡物件進去跑這個涵式
let startLevel = function(level){
  selectedLevel.value = level;//選擇的關卡資料傳到selectedLevel.value
  page.value = "card";//頁面ID切斷成page
  mode.value = "study"//選擇關卡後的單字卡要能上下切換
  playSound("/sounds/button.mp3");
  };

let backCard = function(payload){
  page.value = "card"
  console.log(payload.lastWord);
  reviewWord.value = payload.lastWord;
  mode.value = "review"
  gameState.value = payload;
  console.log(gameState.value);
}

let backMenu = function(){
  page.value = 'menu'
  reviewWord.value = null;
  mode.value = null;
  gameState.value = null;
} 

let startGame = function(){
  playSound("/sounds/button.mp3");
  page.value='game';
}

</script>

<template>
  <nav class="app-wrap">
    <!--:levels="levels"
    左邊是連接MenuPage.vue
    裡面的levels: Array的levels
    右邊的是父層資料的levels-->
    <MenuPage
      v-if="page === 'menu'"
      :levels="levels"
      @start="startLevel"
    />

    <GamePage
      v-else-if="page === 'game'"
      :level="selectedLevel"
      :saveState="gameState" 
      @back="backMenu"
      @prevCard="backCard"
    />

    <CardPage
      v-else-if="page === 'card'"
      :level="selectedLevel"
      :lastWord="reviewWord"
      :cardState="mode"
      @back="backMenu"  
      @startGame="startGame"
      @backGame="page='game'"
    />
  </nav>
</template>
<style scoped>
.app-wrap {
  font-family: Arial, "Noto Sans TC", sans-serif;
  max-width: 720px;
  margin: 24px auto;
  padding: 0 16px;
}


</style>