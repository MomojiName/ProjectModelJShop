<script setup>
import { ref, onMounted, onBeforeUnmount } from "vue"
import axios from "axios"
import { useAuthStore } from "@/stores/authStore"
import { useRouter } from "vue-router"

const authStore = useAuthStore()
const router = useRouter()

const preview = ref(null)
const selectedFile = ref(null)

onMounted(async () => {
  await authStore.fetchMember()
})

onBeforeUnmount(() => {
  if (preview.value) {
    URL.revokeObjectURL(preview.value)
  }
})

// เลือกรูป
const onFileChange = (e) => {
  const file = e.target.files[0]
  if (!file) return

  selectedFile.value = file

  if (preview.value) {
    URL.revokeObjectURL(preview.value)
  }

  preview.value = URL.createObjectURL(file)
}

// upload รูป
const upload = async () => {
  try {
    if (!selectedFile.value) return alert("กรุณาเลือกรูปก่อน")

    const formData = new FormData()
    formData.append("avatar", selectedFile.value)

    await axios.post("http://localhost:3000/members/upload-avatar", formData, {
      withCredentials: true
    })

    await authStore.fetchMember()
    alert("อัปโหลดสำเร็จ!")
  } catch (error) {
    console.error(error)
    alert("อัปโหลดไม่สำเร็จ")
  }
}

// ไปหน้าแก้ไข
const goEdit = () => {
  router.push("/profile-edit")
}
</script>

<template>
  <div class="profile-page">
    <div class="page-noise"></div>

    <div class="profile-card">
      <div class="card-inner">
        <div class="brand-badge">MODEL J SHOP ・ MEMBER</div>

        <div class="avatar-box">
          <div class="avatar-ring">
            <img
              v-if="preview || authStore.member?.avatar"
              :src="preview || 'http://localhost:3000' + authStore.member.avatar"
              class="avatar"
              alt="avatar"
            />
            <div v-else class="avatar default">👤</div>
          </div>
        </div>

        <h2 class="member-name">
          {{ authStore.member?.memName || "Member" }}
        </h2>

        <p class="member-subtitle">
          Japanese Figure • Hobby • Collectibles
        </p>

        <div class="divider">
          <span></span>
          <small>プロフィール</small>
          <span></span>
        </div>

        <div class="profile-menu">
          <label class="file-label">
            <span class="btn-icon">📷</span>
            <span>เลือกรูป</span>
            <input type="file" @change="onFileChange" hidden />
          </label>

          <button class="upload-btn" @click="upload">
            <span class="btn-icon">🚀</span>
            <span>Upload</span>
          </button>
        </div>

        <button class="edit-btn" @click="goEdit">
          <span class="btn-icon">🔑</span>
          <span>เปลี่ยนรหัส / แก้ไขข้อมูล</span>
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.profile-page {
  min-height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 40px 20px;
  position: relative;
  overflow: hidden;

  background:
    linear-gradient(rgba(10, 10, 18, 0.62), rgba(8, 8, 16, 0.82)),
    url("image/86e3ef2fa76864edc307bcbe31cb4a4a.gif") center/cover no-repeat fixed;
  /* ถ้ายังไม่มี gif ใช้เป็น jpeg ได้:
     url("/image/1354199.jpeg") center/cover no-repeat fixed;
  */
}

.profile-page::before {
  content: "";
  position: absolute;
  inset: 0;
  background:
    radial-gradient(circle at 20% 20%, rgba(255, 65, 108, 0.20), transparent 28%),
    radial-gradient(circle at 80% 25%, rgba(0, 224, 255, 0.18), transparent 24%),
    radial-gradient(circle at 50% 85%, rgba(255, 170, 0, 0.16), transparent 28%);
  pointer-events: none;
}

.page-noise {
  position: absolute;
  inset: 0;
  opacity: 0.18;
  pointer-events: none;
  background-image:
    linear-gradient(rgba(255, 255, 255, 0.03) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255, 255, 255, 0.03) 1px, transparent 1px);
  background-size: 36px 36px;
}

.profile-card {
  position: relative;
  width: 100%;
  max-width: 360px;
  padding: 1px;
  border-radius: 30px;
  background: linear-gradient(
    145deg,
    rgba(255, 136, 58, 0.95),
    rgba(255, 85, 85, 0.55),
    rgba(0, 229, 255, 0.45),
    rgba(255, 255, 255, 0.12)
  );
  box-shadow:
    0 0 0 1px rgba(255, 255, 255, 0.08),
    0 16px 50px rgba(0, 0, 0, 0.45),
    0 0 45px rgba(0, 255, 213, 0.15);
  overflow: hidden;
  z-index: 1;
}

.card-inner {
  position: relative;
  z-index: 1;
  border-radius: 29px;
  padding: 28px 22px 24px;
  text-align: center;
  background:
    linear-gradient(180deg, rgba(9, 14, 29, 0.95), rgba(7, 10, 22, 0.88));
  backdrop-filter: blur(18px);
}

.card-inner::before {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: 29px;
  background:
    radial-gradient(circle at top, rgba(0, 255, 213, 0.10), transparent 34%),
    radial-gradient(circle at bottom right, rgba(255, 120, 70, 0.12), transparent 30%);
  pointer-events: none;
}

.brand-badge {
  display: inline-block;
  padding: 8px 14px;
  margin-bottom: 18px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 1.1px;
  color: #ffe7c5;
  background: rgba(255, 255, 255, 0.07);
  border: 1px solid rgba(255, 255, 255, 0.10);
  box-shadow: inset 0 0 12px rgba(255, 255, 255, 0.03);
}

.avatar-box {
  display: flex;
  justify-content: center;
  margin-bottom: 18px;
}

.avatar-ring {
  padding: 8px;
  border-radius: 50%;
  background:
    linear-gradient(145deg, rgba(255, 131, 76, 0.9), rgba(0, 255, 213, 0.75));
  box-shadow:
    0 0 35px rgba(0, 255, 213, 0.30),
    0 0 18px rgba(255, 120, 65, 0.24);
}

.avatar {
  width: 150px;
  height: 150px;
  border-radius: 50%;
  object-fit: cover;
  display: block;
  background: #101010;
  border: 5px solid rgba(10, 16, 28, 0.95);
}

.default {
  width: 150px;
  height: 150px;
  border-radius: 50%;
  display: flex;
  justify-content: center;
  align-items: center;
  font-size: 52px;
  background: #1b2233;
  color: #c9d1da;
  border: 5px solid rgba(10, 16, 28, 0.95);
}

.member-name {
  margin: 0;
  font-size: 30px;
  font-weight: 900;
  color: #ffffff;
  line-height: 1.15;
  text-shadow: 0 3px 18px rgba(0, 0, 0, 0.35);
}

.member-subtitle {
  margin: 8px 0 18px;
  font-size: 13px;
  color: #b7c2d2;
  letter-spacing: 0.5px;
}

.divider {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 18px 0 22px;
}

.divider span {
  flex: 1;
  height: 1px;
  background: linear-gradient(90deg, transparent, rgba(255,255,255,0.22), transparent);
}

.divider small {
  color: #e7d8bb;
  font-size: 11px;
  letter-spacing: 2px;
  font-weight: 700;
}

.profile-menu {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
  margin-bottom: 14px;
}

.file-label,
.upload-btn,
.edit-btn {
  border: none;
  border-radius: 18px;
  cursor: pointer;
  font-weight: 800;
  transition: 0.28s ease;
  position: relative;
  overflow: hidden;
}

.file-label,
.upload-btn {
  min-height: 88px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: 6px;
  font-size: 15px;
}

.file-label {
  color: #ffffff;
  background: linear-gradient(145deg, rgba(33, 30, 43, 0.92), rgba(22, 20, 31, 0.92));
  box-shadow:
    inset 0 0 0 1px rgba(255,255,255,0.04),
    0 10px 20px rgba(0,0,0,0.18);
}

.upload-btn {
  color: #08111f;
  background: linear-gradient(145deg, #28dcff, #00c2ff);
  box-shadow:
    0 10px 25px rgba(0, 208, 255, 0.28),
    inset 0 1px 0 rgba(255,255,255,0.35);
}

.edit-btn {
  width: 100%;
  min-height: 72px;
  padding: 14px 18px;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 10px;
  color: #fff8ef;
  font-size: 16px;
  background: linear-gradient(145deg, #ffb000, #ff6a00);
  box-shadow:
    0 14px 28px rgba(255, 123, 0, 0.26),
    inset 0 1px 0 rgba(255,255,255,0.25);
}

.file-label:hover,
.upload-btn:hover,
.edit-btn:hover {
  transform: translateY(-3px);
}

.btn-icon {
  font-size: 20px;
  line-height: 1;
}

@media (max-width: 420px) {
  .card-inner {
    padding: 24px 18px 20px;
  }

  .member-name {
    font-size: 26px;
  }

  .avatar,
  .default {
    width: 132px;
    height: 132px;
  }

  .profile-menu {
    grid-template-columns: 1fr 1fr;
  }
}
</style>