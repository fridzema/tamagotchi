<script setup lang="ts">
</script>

<template>
  <div id="game">
    <h1>Tamagotchi</h1>
  </div>
</template>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: 'Courier New', monospace;
  background: #1a1a2e;
  color: #eee;
  min-height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
}

#game {
  width: 100%;
  max-width: 420px;
  min-height: 100vh;
  background: #16213e;
  position: relative;
  overflow: hidden;
}
</style>
