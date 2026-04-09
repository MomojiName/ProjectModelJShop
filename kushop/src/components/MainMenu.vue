<script setup>
import { computed, onMounted } from "vue"
import { useRouter } from "vue-router"
import { useAuthStore } from "@/stores/authStore"
import CartInfo from "./CartInfo.vue"

const authStore = useAuthStore()
const router = useRouter()

onMounted(() => {
  authStore.fetchMember()   // ✅ ถูกต้องแล้ว
})

const login = computed(() => authStore.isLogin)

const memLogout = async () => {
  if (confirm("ต้องการออกจากระบบ?")) {
    await authStore.logout()
    router.push("/home")
  }
}
</script>

<template>
  <nav class="jp-navbar">
    <!-- ===== LEFT ===== -->
    <div class="nav-left">
      <RouterLink to="/home" class="brand">
        MODEL J SHOP </RouterLink>
      <RouterLink to="/home" class="nav-link">Home</RouterLink>
      <RouterLink to="/product" class="nav-link">Product</RouterLink>
    </div>

    <!-- ===== RIGHT ===== -->
    <div class="nav-right">
      <template v-if="login">
        <!-- 🛒 ตะกร้า -->
        <RouterLink to="/cartlist" class="cart-link">
          <span class="cart-text">ตะกร้า</span>
          <span class="cart-icon">
            🛒
            <CartInfo />
          </span>
        </RouterLink>
       <RouterLink to="/profile" class="member-box" v-if="login">

  <img
  v-if="authStore.member?.avatar"
  :src="'http://localhost:3000' + authStore.member.avatar + '?t=' + Date.now()"
  class="nav-avatar"
/>

  <div v-else class="nav-avatar default">👤</div>

  <div class="member-info">
    <div class="name">{{ authStore.member?.memName }}</div>
    <div class="id">ID: {{ authStore.member?.dutyId }}</div>
  </div>

</RouterLink>
        <span class="nav-link logout" @click="memLogout">Logout</span>
      </template>

      <template v-else>
        <!-- 🛒 ตะกร้า (ยังไม่ login) -->
        <RouterLink to="/cartlist" class="cart-link">
          <span class="cart-text">ตะกร้า</span>
          <span class="cart-icon">🛒</span>
        </RouterLink>

        <RouterLink to="/login" class="nav-link login">Login</RouterLink>
      </template>
    </div>
  </nav>
</template>

<style scoped>
/* ===== NAVBAR ===== */
.jp-navbar {
  position: fixed;
  top: 0;
  width: 100%;
  height: 70px;
  padding: 0 40px;
  display: flex;
  justify-content: space-between;
  align-items: center;

  background:
    linear-gradient(rgba(0,0,0,.6), rgba(0,0,0,.6)),
    url("image/thumb-1920-1238268.jpg") center / cover no-repeat;

  backdrop-filter: blur(8px);
  z-index: 999;
  box-shadow: 0 0 25px rgba(0,0,0,.5);
}

/* ===== BRAND ===== */
.brand{
  text-decoration:none;
  color:rgb(241, 36, 36);
  font-weight:bold;
  font-size:30px;
}

/* ===== NAV ===== */
.nav-left,
.nav-right {
  display: flex;
  gap: 22px;
  align-items: center;
}

.nav-link {
  color: #ddd;
  text-decoration: none;
  transition: .3s;
}

.nav-link:hover {
  color: #fff;
}

/* ===== CART LINK ===== */
.cart-link {
  display: flex;
  align-items: center;
  gap: 6px;
  color: #00ffff;
  text-decoration: none;
}

.cart-link:hover {
  color: #fff;
}

/* คำว่า "ตะกร้า" */
.cart-text {
  font-size: 14px;
}

/* ไอคอน 🛒 */
.cart-icon {
  position: relative;
  font-size: 22px;
  display: flex;
  align-items: center;
}

/* ===== STATE ===== */
.member { color: #00ffd5 }
.logout { color: #ff6b6b; cursor: pointer }
.login { color: #00ffff }
.member-box {
  background: rgba(0,0,0,0.6);
  border: 1px solid #333;
  padding: 6px 16px;
  border-radius: 20px;

  color: #00ffd5;
  font-size: 13px;

  white-space: nowrap;
  min-width: 140px;

  flex-shrink: 0;      /* 🔥 กันโดนบีบ */
  overflow: visible;   /* 🔥 กันข้อความหาย */
}

.member-name {
  color: #00ffd5;
  text-decoration: none;
  font-weight: 500;
}

.member-name:hover {
  color: #fff;
}



.member-box:hover {
  background: rgba(0,255,213,0.15);
  border-color: #00ffd5;
}

.member-info .name {
  color: #00ffd5;
  font-weight: bold;
}

.member-info .email {
  opacity: 0.8;
  font-size: 11px;
}

.member-info .id {
  color: #ffa500;
  font-size: 11px;
}
.nav-avatar {
  width: 35px;
  height: 35px;
  border-radius: 50%;
  object-fit: cover;
  margin-right: 8px;
}

.nav-avatar.default {
  display: flex;
  align-items: center;
  justify-content: center;
  background: #333;
  color: #fff;
}

.member-box {
  display: flex;
  align-items: center;
  gap: 8px;
}
.member-box {
  text-decoration: none;
  color: inherit;
  display: flex;
  align-items: center;
  gap: 8px;
}
</style>