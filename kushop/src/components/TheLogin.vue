<template>
  <div
    :class="['login-page', theme]"
    :style="{
      backgroundImage: `linear-gradient(rgba(10,10,18,0.62), rgba(8,8,16,0.86)), url(${wallpaper})`
    }"
  >
    <div class="page-noise"></div>

    <!-- Theme Switch -->
    <div class="theme-switch">
      <button
        type="button"
        :class="{ active: theme === 'dark' }"
        @click="setTheme('dark')"
      >
        🌙
      </button>
      <button
        type="button"
        :class="{ active: theme === 'neon' }"
        @click="setTheme('neon')"
      >
        ⚡
      </button>
      <button
        type="button"
        :class="{ active: theme === 'anime' }"
        @click="setTheme('anime')"
      >
        🎀
      </button>
    </div>

    <div class="login-shell">
      <div class="login-frame">
        <div class="login-container">
          <div class="brand-chip">MODEL J SHOP ・ LOGIN</div>

          <h2 class="brand-title">Model J Shop</h2>
          <p class="subtitle">
            Welcome back to Japanese figures, anime goods and collectible models
          </p>

          <form @submit.prevent="handleSubmit">
            <!-- Email -->
            <div class="form-group">
              <label>Gmail</label>
              <div class="input-wrap">
                <span class="input-icon">✉️</span>
                <input
                  class="big-input"
                  type="email"
                  v-model="loginName"
                  placeholder="กรอกอีเมล"
                  required
                />
              </div>
            </div>

            <!-- Password -->
            <div class="form-group">
              <label>Password</label>
              <div class="input-wrap password-wrap">
                <span class="input-icon">🔒</span>
                <input
                  class="big-input"
                  :type="showPassword ? 'text' : 'password'"
                  v-model="password"
                  placeholder="กรอกรหัสผ่าน"
                  required
                />
                <span class="eye-btn" @click="showPassword = !showPassword">
                  {{ showPassword ? "🙈" : "👁️" }}
                </span>
              </div>
            </div>

            <!-- Remember -->
            <div class="remember-row">
              <label class="remember-box">
                <input type="checkbox" v-model="rememberMe" />
                <span>Remember me</span>
              </label>
            </div>

            <!-- Buttons -->
            <div class="button-row">
              <router-link to="/register" class="nav-btn secondary-btn">
                สมัครสมาชิก
              </router-link>

              <button class="nav-btn primary-btn" :disabled="loading">
                {{ loading ? "Loading..." : "Login" }}
              </button>
            </div>
          </form>

          <!-- Status -->
          <div class="status-box" v-if="message">
            <p v-if="login" class="status success">
              เข้าระบบสำเร็จ - {{ message }}
            </p>
            <p v-else class="status error">
              เข้าระบบผิดพลาด - {{ message }}
            </p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted, ref } from "vue"
import axios from "axios"
import { useRouter } from "vue-router"
import { useAuthStore } from "@/stores/authStore"

axios.defaults.withCredentials = true

const router = useRouter()
const authStore = useAuthStore()

// ใช้ gif ได้เลย ถ้าไฟล์อยู่ใน public/image
const wallpaper = "image/download.gif"
// ถ้าจะใช้รูปนิ่ง:
// const wallpaper = "/image/wp3737496.jpg"

const loginName = ref("")
const password = ref("")

const login = ref(null)
const message = ref(null)
const loading = ref(false)

const showPassword = ref(false)
const rememberMe = ref(false)
const theme = ref("dark")

onMounted(async () => {
  await getMember()

  if (login.value) {
    await authStore.fetchMember()
    router.push("/")
  }

  const savedEmail = localStorage.getItem("loginName")
  if (savedEmail) {
    loginName.value = savedEmail
    rememberMe.value = true
  }

  const savedTheme = localStorage.getItem("theme")
  if (savedTheme) theme.value = savedTheme
})

const setTheme = (t) => {
  theme.value = t
  localStorage.setItem("theme", t)
}

const getMember = async () => {
  try {
    const res = await axios.get("http://localhost:3000/members/detail", {
      withCredentials: true
    })
    login.value = res.data.login
  } catch (err) {
    console.log(err.message)
  }
}

const handleSubmit = async () => {
  loading.value = true

  const members = {
    loginName: loginName.value,
    password: password.value
  }

  try {
    const response = await axios.post(
      "http://localhost:3000/members/login",
      members,
      { withCredentials: true }
    )

    login.value = response.data.login
    message.value = response.data.message

    if (login.value) {
      if (rememberMe.value) {
        localStorage.setItem("loginName", loginName.value)
      } else {
        localStorage.removeItem("loginName")
      }

      await authStore.fetchMember()
      router.push("/")
    }
  } catch (err) {
    login.value = false
    message.value = err.response?.data?.message || "Login error"
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 40px 20px;
  position: relative;
  overflow: hidden;
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  background-attachment: fixed;
}

.login-page::before {
  content: "";
  position: absolute;
  inset: 0;
  background:
    radial-gradient(circle at 18% 20%, rgba(255, 77, 109, 0.18), transparent 28%),
    radial-gradient(circle at 82% 18%, rgba(0, 229, 255, 0.14), transparent 25%),
    radial-gradient(circle at 50% 92%, rgba(255, 170, 0, 0.12), transparent 30%);
  pointer-events: none;
}

.page-noise {
  position: absolute;
  inset: 0;
  opacity: 0.14;
  pointer-events: none;
  background-image:
    linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px);
  background-size: 34px 34px;
}

.login-shell {
  width: 100%;
  max-width: 560px;
  position: relative;
  z-index: 1;
}

.login-frame {
  padding: 1px;
  border-radius: 30px;
  background: linear-gradient(
    145deg,
    rgba(255, 140, 58, 0.95),
    rgba(255, 78, 78, 0.45),
    rgba(0, 228, 255, 0.35),
    rgba(255, 255, 255, 0.10)
  );
  box-shadow:
    0 0 0 1px rgba(255,255,255,0.08),
    0 18px 55px rgba(0,0,0,0.48),
    0 0 36px rgba(0, 255, 213, 0.10);
}

.login-container {
  position: relative;
  border-radius: 29px;
  padding: 32px 28px 26px;
  backdrop-filter: blur(18px);
  background: linear-gradient(180deg, rgba(10, 14, 28, 0.96), rgba(8, 11, 22, 0.90));
  color: white;
  overflow: hidden;
}

.login-container::before {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: 29px;
  background:
    radial-gradient(circle at top, rgba(255,255,255,0.05), transparent 32%),
    radial-gradient(circle at bottom right, rgba(0,255,213,0.08), transparent 28%);
  pointer-events: none;
}

.brand-chip {
  display: inline-block;
  margin-bottom: 18px;
  padding: 8px 14px;
  border-radius: 999px;
  background: rgba(255,255,255,0.06);
  border: 1px solid rgba(255,255,255,0.09);
  color: #ffe8c8;
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 1px;
}

.brand-title {
  text-align: center;
  font-size: 38px;
  font-weight: 900;
  color: #ffffff;
  margin-bottom: 8px;
  text-shadow: 0 4px 16px rgba(0,0,0,0.35);
}

.subtitle {
  text-align: center;
  color: #b6c2d0;
  font-size: 14px;
  margin-bottom: 28px;
  line-height: 1.6;
}

.form-group {
  margin-bottom: 18px;
}

.form-group label {
  display: block;
  margin-bottom: 8px;
  font-weight: 700;
  color: #fff2df;
}

.input-wrap {
  position: relative;
}

.input-icon {
  position: absolute;
  left: 14px;
  top: 50%;
  transform: translateY(-50%);
  font-size: 17px;
  opacity: 0.85;
}

.big-input {
  width: 100%;
  height: 58px;
  padding: 0 48px 0 46px;
  font-size: 16px;
  border-radius: 16px;
  border: 1px solid rgba(255,255,255,0.10);
  outline: none;
  background: rgba(255,255,255,0.06);
  color: #fff;
  box-sizing: border-box;
  transition: 0.25s ease;
}

.big-input::placeholder {
  color: #9fb0c3;
}

.big-input:focus {
  border-color: rgba(0,255,213,0.55);
  box-shadow:
    0 0 0 4px rgba(0,255,213,0.08),
    0 0 14px rgba(0,255,213,0.12);
}

.password-wrap .big-input {
  padding-right: 52px;
}

.eye-btn {
  position: absolute;
  right: 15px;
  top: 50%;
  transform: translateY(-50%);
  cursor: pointer;
  color: #00e5ff;
  font-size: 18px;
  user-select: none;
}

.remember-row {
  margin-top: 2px;
  margin-bottom: 22px;
}

.remember-box {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  color: #d8e1ec;
  font-size: 14px;
  cursor: pointer;
}

.remember-box input {
  width: 16px;
  height: 16px;
  accent-color: #00d9ff;
}

.button-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
  margin-top: 6px;
}

.nav-btn {
  min-height: 54px;
  border-radius: 16px;
  border: none;
  display: inline-flex;
  justify-content: center;
  align-items: center;
  text-decoration: none;
  font-weight: 800;
  transition: 0.28s ease;
}

.nav-btn:hover {
  transform: translateY(-2px);
}

.secondary-btn {
  background: linear-gradient(145deg, rgba(42, 45, 60, 0.96), rgba(23, 26, 39, 0.96));
  color: #ffffff;
  box-shadow: inset 0 0 0 1px rgba(255,255,255,0.05);
}

.primary-btn {
  background: linear-gradient(145deg, #28dcff, #007bff);
  color: white;
  box-shadow:
    0 14px 28px rgba(0, 140, 255, 0.24),
    inset 0 1px 0 rgba(255,255,255,0.22);
}

.primary-btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
  transform: none;
}

.status-box {
  margin-top: 20px;
}

.status {
  margin: 0;
  padding: 14px 16px;
  border-radius: 14px;
  font-weight: 700;
  font-size: 14px;
}

.success {
  background: rgba(30, 180, 110, 0.16);
  border: 1px solid rgba(30, 180, 110, 0.35);
  color: #7dffbf;
}

.error {
  background: rgba(255, 80, 80, 0.14);
  border: 1px solid rgba(255, 80, 80, 0.30);
  color: #ffb3b3;
}

.theme-switch {
  position: absolute;
  top: 22px;
  right: 22px;
  z-index: 2;
  display: flex;
  gap: 8px;
}

.theme-switch button {
  width: 42px;
  height: 42px;
  border: none;
  border-radius: 12px;
  cursor: pointer;
  background: rgba(10, 16, 30, 0.72);
  color: #fff;
  backdrop-filter: blur(10px);
  box-shadow:
    inset 0 0 0 1px rgba(255,255,255,0.08),
    0 10px 20px rgba(0,0,0,0.18);
  transition: 0.25s ease;
}

.theme-switch button:hover,
.theme-switch button.active {
  transform: translateY(-2px);
  box-shadow:
    inset 0 0 0 1px rgba(255,255,255,0.12),
    0 0 16px rgba(0,229,255,0.20);
}

.login-page.dark .brand-title {
  color: #ffffff;
}

.login-page.neon .brand-title {
  color: #73f3ff;
  text-shadow: 0 0 18px rgba(0,255,255,0.35);
}

.login-page.anime .brand-title {
  color: #ffd4ea;
  text-shadow: 0 0 18px rgba(255,140,200,0.28);
}

.login-page.neon .primary-btn {
  background: linear-gradient(145deg, #00ffd5, #00aaff);
}

.login-page.anime .primary-btn {
  background: linear-gradient(145deg, #ff8ac2, #ff6a9a);
}

@media (max-width: 560px) {
  .login-container {
    padding: 24px 18px 20px;
  }

  .brand-title {
    font-size: 30px;
  }

  .button-row {
    grid-template-columns: 1fr;
  }

  .theme-switch {
    top: 14px;
    right: 14px;
  }
}
</style>