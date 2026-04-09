<script setup>
import { ref, onMounted, onBeforeUnmount } from "vue"
import axios from "axios"
import { useAuthStore } from "@/stores/authStore"
import { useRouter } from "vue-router"

const authStore = useAuthStore()
const router = useRouter()

const name = ref("")
const password = ref("")
const file = ref(null)
const preview = ref(null)
const fileName = ref("")
const isSaving = ref(false)

// โหลดข้อมูล user มาใส่ input
onMounted(async () => {
  await authStore.fetchMember()
  name.value = authStore.member?.memName || ""
})

onBeforeUnmount(() => {
  if (preview.value) {
    URL.revokeObjectURL(preview.value)
  }
})

// เลือกรูป
const handleFile = (e) => {
  const selected = e.target.files[0]
  if (!selected) return

  file.value = selected
  fileName.value = selected.name

  if (preview.value) {
    URL.revokeObjectURL(preview.value)
  }

  preview.value = URL.createObjectURL(selected)
}

const updateProfile = async () => {
  try {
    isSaving.value = true

    const formData = new FormData()

    if (name.value) formData.append("name", name.value)
    if (password.value) formData.append("password", password.value)
    if (file.value) formData.append("avatar", file.value)

    formData.append("cusId", authStore.member.memId)

    const res = await axios.post(
      "http://localhost:3000/members/update-profile",
      formData,
      { withCredentials: true }
    )

    console.log(res.data)
    await authStore.fetchMember()
    alert("อัปเดตสำเร็จ!")
    router.push("/profile")
  } catch (err) {
    console.error(err)
    alert("เกิดข้อผิดพลาด")
  } finally {
    isSaving.value = false
  }
}

const goBack = () => {
  router.push("/profile")
}
</script>

<template>
  <div class="edit-page">
    <div class="page-noise"></div>

    <div class="edit-card">
      <div class="edit-inner">
        <div class="brand-badge">MODEL J SHOP ・ EDIT PROFILE</div>

        <div class="avatar-preview-box">
          <div class="avatar-ring">
            <img
              v-if="preview || authStore.member?.avatar"
              :src="preview || 'http://localhost:3000' + authStore.member.avatar"
              class="avatar-preview"
              alt="avatar"
            />
            <div v-else class="avatar-preview avatar-default">👤</div>
          </div>
        </div>

        <h2 class="title">แก้ไขโปรไฟล์</h2>
        <p class="subtitle">
          เปลี่ยนชื่อผู้ใช้ รหัสผ่าน และรูปโปรไฟล์ให้เข้ากับสไตล์ร้านของคุณ
        </p>

        <div class="form-group">
          <label>ชื่อผู้ใช้ใหม่</label>
          <input
            type="text"
            v-model="name"
            placeholder="ใส่ชื่อใหม่"
          />
        </div>

        <div class="form-group">
          <label>รหัสผ่านใหม่</label>
          <input
            type="password"
            v-model="password"
            placeholder="ใส่รหัสผ่านใหม่"
          />
          <small>เว้นว่างไว้ หากไม่ต้องการเปลี่ยนรหัสผ่าน</small>
        </div>

        <div class="form-group">
          <label>รูปโปรไฟล์ใหม่</label>

          <label class="choose-file">
            <span>📷 เลือกรูปภาพ</span>
            <input type="file" @change="handleFile" hidden />
          </label>

          <div class="file-name">
            {{ fileName || "ยังไม่ได้เลือกรูป" }}
          </div>
        </div>

        <div class="button-row">
          <button class="back-btn" @click="goBack">
            ↩ กลับ
          </button>

          <button class="save-btn" @click="updateProfile" :disabled="isSaving">
            {{ isSaving ? "กำลังบันทึก..." : "💾 บันทึกการแก้ไข" }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.edit-page {
  min-height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 40px 20px;
  position: relative;
  overflow: hidden;

  background:
    linear-gradient(rgba(10, 10, 18, 0.62), rgba(8, 8, 16, 0.84)),
    url("image/a12065b307fca0a2b2018efc702d7a3b.gif") center/cover no-repeat fixed;
  /* ถ้ายังไม่มี gif ใช้เป็น jpeg ได้:
     url("/image/1354199.jpeg") center/cover no-repeat fixed;
  */
}

.edit-page::before {
  content: "";
  position: absolute;
  inset: 0;
  background:
    radial-gradient(circle at 18% 22%, rgba(255, 85, 110, 0.20), transparent 28%),
    radial-gradient(circle at 82% 18%, rgba(0, 234, 255, 0.15), transparent 24%),
    radial-gradient(circle at 50% 92%, rgba(255, 180, 0, 0.14), transparent 30%);
  pointer-events: none;
}

.page-noise {
  position: absolute;
  inset: 0;
  opacity: 0.16;
  pointer-events: none;
  background-image:
    linear-gradient(rgba(255, 255, 255, 0.03) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255, 255, 255, 0.03) 1px, transparent 1px);
  background-size: 36px 36px;
}

.edit-card {
  position: relative;
  width: 100%;
  max-width: 520px;
  padding: 1px;
  border-radius: 32px;
  background: linear-gradient(
    145deg,
    rgba(255, 136, 58, 0.95),
    rgba(255, 72, 72, 0.48),
    rgba(0, 228, 255, 0.38),
    rgba(255, 255, 255, 0.10)
  );
  box-shadow:
    0 0 0 1px rgba(255,255,255,0.08),
    0 16px 55px rgba(0,0,0,0.48),
    0 0 40px rgba(255, 132, 0, 0.12);
  overflow: hidden;
  z-index: 1;
}

.edit-inner {
  position: relative;
  z-index: 1;
  border-radius: 31px;
  padding: 30px 28px 26px;
  background: linear-gradient(180deg, rgba(9, 14, 29, 0.96), rgba(8, 12, 24, 0.90));
  backdrop-filter: blur(18px);
}

.edit-inner::before {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: 31px;
  background:
    radial-gradient(circle at top, rgba(255, 255, 255, 0.05), transparent 30%),
    radial-gradient(circle at bottom right, rgba(0, 255, 213, 0.08), transparent 28%);
  pointer-events: none;
}

.brand-badge {
  display: inline-block;
  padding: 8px 14px;
  margin-bottom: 18px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 1px;
  color: #ffe6c7;
  background: rgba(255,255,255,0.06);
  border: 1px solid rgba(255,255,255,0.09);
}

.avatar-preview-box {
  display: flex;
  justify-content: center;
  margin-bottom: 18px;
}

.avatar-ring {
  padding: 7px;
  border-radius: 50%;
  background: linear-gradient(145deg, rgba(255, 123, 65, 0.92), rgba(0, 255, 213, 0.75));
  box-shadow:
    0 0 26px rgba(0, 255, 213, 0.20),
    0 0 16px rgba(255, 123, 65, 0.18);
}

.avatar-preview {
  width: 118px;
  height: 118px;
  border-radius: 50%;
  object-fit: cover;
  display: block;
  border: 4px solid rgba(12, 17, 30, 0.95);
  background: #111;
}

.avatar-default {
  display: flex;
  justify-content: center;
  align-items: center;
  font-size: 40px;
  color: #cbd3dd;
  background: #1a2233;
}

.title {
  margin: 0;
  text-align: center;
  font-size: 38px;
  font-weight: 900;
  color: #fff;
  line-height: 1.1;
  text-shadow: 0 3px 18px rgba(0,0,0,0.35);
}

.subtitle {
  margin: 10px 0 24px;
  text-align: center;
  color: #b7c2d2;
  font-size: 14px;
  line-height: 1.6;
}

.form-group {
  margin-bottom: 18px;
}

.form-group label {
  display: block;
  margin-bottom: 8px;
  color: #fff4e6;
  font-weight: 700;
  font-size: 15px;
}

.form-group input[type="text"],
.form-group input[type="password"] {
  width: 100%;
  padding: 14px 16px;
  border-radius: 16px;
  border: 1px solid rgba(255,255,255,0.10);
  outline: none;
  box-sizing: border-box;
  background: rgba(255,255,255,0.06);
  color: #ffffff;
  font-size: 16px;
  transition: 0.28s ease;
  box-shadow: inset 0 1px 0 rgba(255,255,255,0.03);
}

.form-group input[type="text"]::placeholder,
.form-group input[type="password"]::placeholder {
  color: #9fb0c3;
}

.form-group input[type="text"]:focus,
.form-group input[type="password"]:focus {
  border-color: rgba(0, 255, 213, 0.55);
  box-shadow:
    0 0 0 4px rgba(0, 255, 213, 0.08),
    0 0 14px rgba(0, 255, 213, 0.12);
}

.form-group small {
  display: block;
  margin-top: 8px;
  color: #aeb9c8;
  font-size: 12px;
}

.choose-file {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 48px;
  padding: 0 18px;
  border-radius: 14px;
  cursor: pointer;
  font-weight: 800;
  color: #0a1220;
  background: linear-gradient(145deg, #28dcff, #00c7ff);
  box-shadow:
    0 12px 24px rgba(0, 208, 255, 0.20),
    inset 0 1px 0 rgba(255,255,255,0.35);
  transition: 0.28s ease;
}

.choose-file:hover {
  transform: translateY(-2px);
}

.file-name {
  margin-top: 10px;
  padding: 12px 14px;
  border-radius: 14px;
  background: rgba(255,255,255,0.05);
  border: 1px solid rgba(255,255,255,0.08);
  color: #c8d2df;
  font-size: 13px;
  word-break: break-word;
}

.button-row {
  display: grid;
  grid-template-columns: 1fr 1.4fr;
  gap: 14px;
  margin-top: 24px;
}

.back-btn,
.save-btn {
  min-height: 56px;
  border: none;
  border-radius: 18px;
  font-weight: 800;
  font-size: 15px;
  cursor: pointer;
  transition: 0.28s ease;
}

.back-btn {
  color: #ffffff;
  background: linear-gradient(145deg, rgba(42, 45, 60, 0.96), rgba(23, 26, 39, 0.96));
  box-shadow: inset 0 0 0 1px rgba(255,255,255,0.05);
}

.save-btn {
  color: #fff8ee;
  background: linear-gradient(145deg, #ffb100, #ff6a00);
  box-shadow:
    0 14px 28px rgba(255, 123, 0, 0.24),
    inset 0 1px 0 rgba(255,255,255,0.25);
}

.back-btn:hover,
.save-btn:hover {
  transform: translateY(-2px);
}

.save-btn:disabled {
  opacity: 0.75;
  cursor: not-allowed;
  transform: none;
}

@media (max-width: 560px) {
  .edit-inner {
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