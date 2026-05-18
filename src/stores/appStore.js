import { ref } from 'vue'
import { defineStore } from 'pinia'

export const useAppStore = defineStore('app', () => {
  let page = ref("menu");//控制頁面一打開來就是menu
  let levels = ref([]);//存API抓來的單字資料
  let selectedLevel = ref(null);//選關卡之後的單字
  let mode = ref(null);//單字卡狀態
  let reviewWord = ref(null);//儲存上一個關卡的單字
  let gameState = ref(null);//遊戲暫停後狀態
  let lastWord = ref(null);


  let backCard = function(payload){
  page.value = "card"
  reviewWord.value = payload.lastWord;
  mode.value = "review"
  gameState.value = payload;
}

  let backMenu = function(){
  page.value = 'menu'
  reviewWord.value = null;
  mode.value = null;
  gameState.value = null;
  lastWord.value = null;
} 

  let startGame = function(){
  playSound("/sounds/button.mp3");
  page.value='game';
}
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

  return { 
    page, levels, selectedLevel, mode, reviewWord, gameState, lastWord,
    startLevel, startGame, backMenu, backCard}
})
