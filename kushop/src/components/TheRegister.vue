<script setup>
import { ref } from "vue"
import axios from "axios"
import { useRouter } from "vue-router"

const router = useRouter()

// ใช้ gif หรือ jpg ใน public/image ได้เลย
const wallpaper = "image/de264887313d9814619b6b119d8b0b85.gif"
// ถ้าอยากใช้รูปนิ่งเปลี่ยนเป็น:
// const wallpaper = "/image/wp3737496.jpg"

const memEmail = ref("")
const memName = ref("")
const password = ref("")

const regist = ref(null)
const message = ref(null)
const loading = ref(false)
const showPassword = ref(false)

const handleSubmit = async () => {
  loading.value = true

  const members = {
    memEmail: memEmail.value,
    memName: memName.value,
    password: password.value
  }

  try {
    const res = await axios.post("http://localhost:3000/members", members)

    regist.value = res.data.regist
    message.value = res.data.message

    if (res.data.regist) {
      setTimeout(() => {
        router.push("/login")
      }, 1200)
    }
  } catch (err) {
    regist.value = false
    message.value = err.response?.data?.message || "เกิดข้อผิดพลาด"
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div
    class="register-page"
    :style="{
      backgroundImage: `linear-gradient(rgba(10,10,18,0.62), rgba(8,8,16,0.86)), url(${wallpaper})`
    }"
  >
    <div class="page-noise"></div>

    <div class="register-shell">
      <div class="register-frame">
        <div class="register-container">
          <div class="brand-chip">MODEL J SHOP ・ REGISTER</div>

          <h2 class="title">สมัครสมาชิก</h2>
          <p class="subtitle">
            สมัครเพื่อเข้าสู่โลกของฟิกเกอร์ โมเดล และของสะสมสไตล์ญี่ปุ่น
          </p>

          <form @submit.prevent="handleSubmit">
            <!-- Email -->
            <div class="form-group">
              <label>อีเมล</label>
              <div class="input-wrap">
                <span class="input-icon">✉️</span>
                <input
                  type="email"
                  class="big-input"
                  v-model="memEmail"
                  placeholder="กรอก Email"
                  required
                />
              </div>
            </div>

            <!-- Name -->
            <div class="form-group">
              <label>ชื่อผู้ใช้</label>
              <div class="input-wrap">
                <span class="input-icon">👤</span>
                <input
                  type="text"
                  class="big-input"
                  v-model="memName"
                  placeholder="กรอกชื่อ"
                  required
                />
              </div>
            </div>

            <!-- Password -->
            <div class="form-group">
              <label>รหัสผ่าน</label>
              <div class="input-wrap password-wrap">
                <span class="input-icon">🔒</span>
                <input
                  :type="showPassword ? 'text' : 'password'"
                  class="big-input"
                  v-model="password"
                  placeholder="กรอกรหัสผ่าน"
                  required
                />
                <span class="eye-btn" @click="showPassword = !showPassword">
                  {{ showPassword ? "🙈" : "👁️" }}
                </span>
              </div>
            </div>

            <div class="button-row">
              <router-link to="/login" class="nav-btn secondary-btn">
                ไปหน้า Login
              </router-link>

              <button class="nav-btn primary-btn" :disabled="loading">
                {{ loading ? "กำลังสมัคร..." : "สมัครสมาชิก" }}
              </button>
            </div>
          </form>

          <div class="status-box" v-if="message">
            <p v-if="regist" class="status success">
              {{ message }}
            </p>
            <p v-else class="status error">
              {{ message }}
            </p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.register-page {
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

.register-page::before {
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

.register-shell {
  width: 100%;
  max-width: 560px;
  position: relative;
  z-index: 1;
}

.register-frame {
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
    0 0 36px rgba(255, 140, 0, 0.10);
}

.register-container {
  position: relative;
  border-radius: 29px;
  padding: 32px 28px 26px;
  backdrop-filter: blur(18px);
  background: linear-gradient(180deg, rgba(10, 14, 28, 0.96), rgba(8, 11, 22, 0.90));
  color: white;
  overflow: hidden;
}

.register-container::before {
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

.title {
  text-align: center;
  font-size: 38px;
  font-weight: 900;
  margin-bottom: 8px;
  color: #ffffff;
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
}

.button-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
  margin-top: 24px;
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

@media (max-width: 560px) {
  .register-container {
    padding: 24px 18px 20px;
  }

  .title {
    font-size: 30px;
  }

  .button-row {
    grid-template-columns: 1fr;
  }
}
</style>