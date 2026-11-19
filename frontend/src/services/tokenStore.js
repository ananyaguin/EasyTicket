const key = 'easyticket.token'

export const tokenStore = {
  read() {
    return sessionStorage.getItem(key) || localStorage.getItem(key)
  },
  save(token, remember) {
    this.clear()
    const store = remember ? localStorage : sessionStorage
    store.setItem(key, token)
  },
  clear() {
    sessionStorage.removeItem(key)
    localStorage.removeItem(key)
  },
}
