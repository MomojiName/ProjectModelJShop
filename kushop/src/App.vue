<script setup>
import MainMenu from "@/components/MainMenu.vue"
import { onMounted } from "vue"
import { useAuthStore } from "@/stores/authStore"

const authStore = useAuthStore()

onMounted(() => {
  authStore.fetchMember()
})
</script>

<template>
  <MainMenu />
  <main class="page-content">
    <RouterView />
  </main>
</template>

<style>
html,
body,
#app {
  min-height: 100%;
  margin: 0;
}

html,
body {
  overflow-x: hidden;
}

body {
  background:
    linear-gradient(rgba(10, 10, 18, 0.75), rgba(8, 8, 16, 0.90)),
    url("image/386a5f8769d7e14aa82aed01b7c79fd2.gif") center/cover no-repeat fixed;
  font-family: "Segoe UI", Tahoma, Geneva, Verdana, sans-serif;
}

#app {
  min-height: 100vh;
}

.page-content {
  min-height: 100vh;
}
</style>