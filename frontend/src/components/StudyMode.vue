<template>
  <div class="space-y-4">
    <!-- 总进度概览 -->
    <div class="grid grid-cols-3 gap-4">
      <div class="bg-slate-800 rounded-lg p-4 border border-slate-700 text-center">
        <div class="text-2xl font-bold text-cyan-400">{{ study.allCards.length }}</div>
        <div class="text-xs text-slate-500 mt-1">卡片总数</div>
      </div>
      <div class="bg-slate-800 rounded-lg p-4 border border-slate-700 text-center">
        <div class="text-2xl font-bold text-green-400">{{ study.masteredCount }}</div>
        <div class="text-xs text-slate-500 mt-1">已掌握</div>
      </div>
      <div class="bg-slate-800 rounded-lg p-4 border border-slate-700 text-center">
        <div class="text-2xl font-bold text-red-400">{{ study.wrongCards.length }}</div>
        <div class="text-xs text-slate-500 mt-1">待复习错题</div>
      </div>
    </div>

    <div class="grid lg:grid-cols-3 gap-4">
      <!-- 学习区 -->
      <div class="lg:col-span-2 bg-slate-800 rounded-lg p-4 border border-slate-700">
        <!-- 未开始 -->
        <div v-if="!study.deck.length || (study.sessionDone === false && !study.currentCard)" class="text-center py-16">
          <div class="text-4xl mb-4">🃏</div>
          <p class="text-slate-400 text-sm mb-6">根据词义回忆词根与同源词，点击卡片翻面核对答案</p>
          <div class="flex justify-center gap-3">
            <button @click="study.startSession(false)" class="px-5 py-2 bg-cyan-600 hover:bg-cyan-500 rounded text-sm font-bold">开始学习</button>
            <button @click="study.startSession(true)" :disabled="!study.wrongCards.length"
              class="px-5 py-2 bg-orange-600 hover:bg-orange-500 rounded text-sm font-bold disabled:opacity-40 disabled:cursor-not-allowed">
              错题重练 ({{ study.wrongCards.length }})
            </button>
          </div>
        </div>

        <!-- 本轮完成 -->
        <div v-else-if="study.sessionDone" class="text-center py-12">
          <div class="text-4xl mb-4">🎉</div>
          <h3 class="text-lg font-bold mb-2">本轮学习完成</h3>
          <p class="text-sm text-slate-400 mb-1">
            {{ study.reviewMode ? '错题重练' : '全量学习' }} · 共 {{ study.progress.total }} 张
          </p>
          <p class="text-sm mb-6">
            <span class="text-green-400 font-bold">答对 {{ study.sessionCorrect }}</span>
            <span class="text-slate-500 mx-2">/</span>
            <span class="text-red-400 font-bold">答错 {{ study.sessionWrong }}</span>
            <span class="text-slate-500 ml-2">正确率 {{ Math.round(study.sessionCorrect / study.progress.total * 100) }}%</span>
          </p>
          <div class="flex justify-center gap-3">
            <button @click="study.startSession(false)" class="px-5 py-2 bg-cyan-600 hover:bg-cyan-500 rounded text-sm font-bold">再来一轮</button>
            <button v-if="study.wrongCards.length" @click="study.startSession(true)" class="px-5 py-2 bg-orange-600 hover:bg-orange-500 rounded text-sm font-bold">重练错题 ({{ study.wrongCards.length }})</button>
          </div>
        </div>

        <!-- 学习中 -->
        <div v-else>
          <div class="flex items-center justify-between mb-3">
            <h3 class="text-sm font-bold text-slate-400">
              {{ study.reviewMode ? '错题重练' : '学习任务' }} · 第 {{ study.progress.done + 1 }} / {{ study.progress.total }} 张
            </h3>
            <div class="text-xs text-slate-500">
              <span class="text-green-400">✓ {{ study.sessionCorrect }}</span>
              <span class="text-red-400 ml-2">✗ {{ study.sessionWrong }}</span>
            </div>
          </div>
          <div class="w-full h-1.5 bg-slate-700 rounded mb-4">
            <div class="h-1.5 bg-cyan-500 rounded transition-all" :style="{ width: (study.progress.done / study.progress.total * 100) + '%' }"></div>
          </div>

          <!-- 记忆卡片 -->
          <div @click="study.flip()" class="cursor-pointer select-none bg-slate-900 border-2 rounded-lg p-8 min-h-56 flex flex-col items-center justify-center transition-colors"
            :class="study.flipped ? 'border-cyan-600' : 'border-slate-600 hover:border-cyan-700'">
            <template v-if="!study.flipped">
              <div class="text-xs text-slate-500 mb-2">词义</div>
              <div class="text-2xl font-bold text-cyan-300">{{ study.currentCard.meaning }}</div>
              <div class="text-xs text-slate-600 mt-4">点击卡片查看答案</div>
            </template>
            <template v-else>
              <div class="text-xs text-slate-500 mb-1">原始词根</div>
              <div class="text-xl font-mono font-bold text-yellow-400 mb-4">{{ study.currentCard.root }}</div>
              <div class="flex flex-wrap justify-center gap-2">
                <span v-for="(word, lang) in study.currentCard.languages" :key="lang"
                  class="bg-slate-800 rounded px-2 py-1 text-xs">
                  <span class="text-slate-500">{{ lang }} </span><span class="font-mono text-cyan-300">{{ word }}</span>
                </span>
              </div>
            </template>
          </div>

          <div class="flex justify-center gap-4 mt-4">
            <button @click="study.answer(false)" :disabled="!study.flipped"
              class="px-8 py-2 bg-red-600/80 hover:bg-red-500 rounded text-sm font-bold disabled:opacity-40 disabled:cursor-not-allowed">✗ 不认识</button>
            <button @click="study.answer(true)" :disabled="!study.flipped"
              class="px-8 py-2 bg-green-600/80 hover:bg-green-500 rounded text-sm font-bold disabled:opacity-40 disabled:cursor-not-allowed">✓ 认识</button>
          </div>
        </div>
      </div>

      <!-- 错题回看 -->
      <div class="bg-slate-800 rounded-lg p-4 border border-slate-700">
        <div class="flex items-center justify-between mb-3">
          <h3 class="text-sm font-bold text-slate-400">错题回看</h3>
          <button v-if="study.wrongCards.length" @click="showWrong = !showWrong" class="text-xs text-cyan-400 hover:text-cyan-300">
            {{ showWrong ? '收起' : '展开' }}
          </button>
        </div>
        <div v-if="!study.wrongCards.length" class="text-xs text-slate-600 py-6 text-center">暂无错题，继续保持！</div>
        <div v-else-if="showWrong" class="space-y-2 max-h-96 overflow-y-auto">
          <div v-for="c in study.wrongCards" :key="c.id" class="bg-slate-900 rounded p-2 border border-red-900/50">
            <div class="flex items-center justify-between">
              <span class="font-mono text-sm text-yellow-400 font-bold">{{ c.root }}</span>
              <span class="text-xs text-slate-500">错 {{ study.records[c.id].wrong }} 次</span>
            </div>
            <div class="text-xs text-slate-400 mt-1">{{ c.meaning }}</div>
            <div class="flex flex-wrap gap-x-3 gap-y-0.5 mt-1">
              <span v-for="(word, lang) in c.languages" :key="lang" class="text-xs">
                <span class="text-slate-600">{{ lang }}</span> <span class="font-mono text-cyan-300">{{ word }}</span>
              </span>
            </div>
          </div>
        </div>
        <div v-else class="text-xs text-slate-500 py-2">{{ study.wrongCards.length }} 张错题待复习</div>
        <button v-if="Object.keys(study.records).length" @click="confirmReset" class="mt-3 w-full text-xs text-slate-600 hover:text-red-400 py-1">清空学习记录</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useStudyStore } from '../store/study'

const study = useStudyStore()
const showWrong = ref(true)

function confirmReset() {
  if (confirm('确定清空全部学习记录吗？')) study.resetRecords()
}
</script>
