import { defineStore } from "pinia"
import { ref } from "vue"
import axios from "axios"

axios.defaults.withCredentials = true

export const useAuthStore = defineStore("auth", () => {

  const isLogin = ref(false)
  const member = ref(null)

  // ✅ โหลดข้อมูล user
  const fetchMember = async () => {
    try {
      const res = await axios.get("http://localhost:3000/members/detail")

      if (res.data.login) {
        member.value = res.data
        isLogin.value = true
      } else {
        member.value = null
        isLogin.value = false
      }

    } catch (err) {
      console.log(err.message)
      member.value = null
      isLogin.value = false
    }
  }

  // 🔥 แทน login()
  const setLogin = async () => {
    await fetchMember()   // 👈 ดึงข้อมูลทันที
  }

  // logout
  const logout = async () => {
    await axios.get("http://localhost:3000/members/logout")
    isLogin.value = false
    member.value = null
  }

  return {
    isLogin,
    member,
    fetchMember,
    setLogin,   // 👈 ใช้ตัวนี้แทน
    logout
  }
})