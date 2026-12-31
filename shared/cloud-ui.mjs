// Learning Atlas — Reusable Vanilla DOM Cloud Sync Button & Account Dialog
// Used by ReasoningLab, Portal, and any future zero-build domain module.

import {
  initCloud,
  subscribeCloudState,
  signInWithGoogle,
  signOutCloud,
  configureSessionPreview,
  resetSessionPreviewConfig
} from './cloud-sync.mjs'
import { isValidFirebaseConfig, FIREBASE_CONFIG } from './firebase-config.mjs'

function el(tag, className = '', text = '') {
  const node = document.createElement(tag)
  if (className) node.className = className
  if (text) node.textContent = text
  return node
}

function attachLightDismiss(dialog) {
  dialog.addEventListener('close', () => { dialog.returnValue = '' })
  if ('closedBy' in HTMLDialogElement.prototype) return
  let downOutside = false
  const isOutside = e => {
    const r = dialog.getBoundingClientRect()
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom
  }
  dialog.addEventListener('pointerdown', e => { downOutside = isOutside(e) })
  dialog.addEventListener('pointerup', e => {
    if (downOutside && isOutside(e)) dialog.close()
  })
}

export function mountCloudAccountWidget(options = {}) {
  const {
    buttonEl,
    appLabel = 'Learning Atlas',
    onRefresh = null,
    onClearNotes = null,
    clearNotesLabel = '清空本模块全部云端笔记',
    getLegacySummary = null,
    onMigrateLegacy = null,
    onExportLegacy = null
  } = options

  if (!buttonEl) return { open: () => {}, refresh: () => {}, destroy: () => {} }

  const dialog = document.createElement('dialog')
  dialog.className = 'atlas-cloud-dialog'
  dialog.setAttribute('closedby', 'any')
  dialog.setAttribute('aria-label', '云端同步与账号设置')
  attachLightDismiss(dialog)
  document.body.append(dialog)

  let busy = false
  let confirmClearNotes = false
  let statusMsg = ''
  let statusTone = 'info' // 'info' | 'ok' | 'err'
  let latestState = null

  function readLegacySummary() {
    if (typeof getLegacySummary !== 'function') return null
    try {
      const res = getLegacySummary()
      return res && res.hasData ? res : null
    } catch {
      return null
    }
  }

  function updateButton(st) {
    if (!st) return
    const legacy = readLegacySummary()
    const hasLegacy = Boolean(legacy?.hasData)

    buttonEl.classList.add('atlas-cloud-btn')
    buttonEl.classList.remove('is-synced', 'is-error', 'is-signed-out', 'is-legacy')

    if (!st.configured) {
      buttonEl.classList.add('is-signed-out')
      buttonEl.textContent = '☁ 云同步设置'
      buttonEl.title = '配置 Firebase 以开启跨端笔记与数据同步'
      return
    }
    if (st.loading) {
      buttonEl.textContent = '☁ 连接中…'
      buttonEl.title = '正在连接 Firebase 云同步'
      return
    }
    if (st.syncState === 'error') {
      buttonEl.classList.add('is-error')
      buttonEl.textContent = st.user ? '☁ 同步异常' : '☁ 连接失败'
      buttonEl.title = st.lastError || '无法连接 Firebase，点击查看原因并重试'
      return
    }
    if (!st.user) {
      if (hasLegacy) {
        buttonEl.classList.add('is-legacy')
        buttonEl.textContent = '☁ 登录迁移旧数据'
        buttonEl.title = '检测到本机浏览器存有旧版数据（未丢失），登录后可一键迁移至云端'
      } else {
        buttonEl.classList.add('is-signed-out')
        buttonEl.textContent = '☁ 登录同步'
        buttonEl.title = '使用 Google 账号登录，跨端同步笔记与学习数据'
      }
      return
    }
    if (st.syncState === 'saving' || st.syncState === 'loading') {
      buttonEl.classList.add('is-synced')
      buttonEl.textContent = '☁ 同步中…'
      buttonEl.title = `${st.user.email} · 正在同步云端数据`
      return
    }
    if (hasLegacy) {
      buttonEl.classList.add('is-legacy')
      buttonEl.textContent = '● 待迁移旧数据'
      buttonEl.title = `${st.user.email} · 检测到本机旧数据，点击一键迁移至云端`
      return
    }
    buttonEl.classList.add('is-synced')
    buttonEl.textContent = '● 云端已同步'
    buttonEl.title = `${st.user.email} · 笔记与数据已云端互通`
  }

  function renderDialog() {
    if (!latestState) return
    const st = latestState
    const frag = document.createDocumentFragment()

    const head = el('div', 'atlas-cloud-head')
    const titleWrap = el('div', 'atlas-cloud-title-wrap')
    titleWrap.append(
      el('h2', 'atlas-cloud-title', 'Firebase 云端同步'),
      el('p', 'atlas-cloud-sub', `${appLabel} · 全站多端互通，笔记与个人数据不存本地`)
    )
    const closeBtn = el('button', 'atlas-cloud-close', '✕')
    closeBtn.type = 'button'
    closeBtn.setAttribute('aria-label', '关闭云同步弹窗')
    closeBtn.onclick = () => dialog.close()
    head.append(titleWrap, closeBtn)
    frag.append(head)

    const body = el('div', 'atlas-cloud-body')

    if (!st.configured) {
      const box = el('div', 'atlas-cloud-card')
      box.append(
        el('strong', 'atlas-cloud-card-title', '尚未填写 Firebase 公开配置'),
        el('p', 'atlas-cloud-desc', '请按仓库文档 docs/FIREBASE_CLOUD_SETUP.md 创建免费 Firebase 项目，并将 6 项公开配置填入 shared/firebase-config.mjs 后推送部署，所有设备即可直接 Google 一键登录同步。')
      )
      body.append(box)
    } else if (!st.user) {
      const box = el('div', 'atlas-cloud-card')
      box.append(
        el('strong', 'atlas-cloud-card-title', '使用 Google 账号登录'),
        el('p', 'atlas-cloud-desc', '登录后，你在任意页面划词创建的黄色高亮、笔记备注以及各模块个人数据将直接读写你的私人 Firestore 云端，换设备或清缓存自动恢复。')
      )
      const actions = el('div', 'atlas-cloud-actions')
      const loginBtn = el('button', 'atlas-cloud-primary', busy ? '正在打开 Google 登录…' : '使用 Google 账号登录')
      loginBtn.type = 'button'
      loginBtn.disabled = busy || st.loading
      loginBtn.onclick = async () => {
        busy = true
        statusMsg = ''
        renderDialog()
        try {
          await signInWithGoogle()
          statusTone = 'ok'
          statusMsg = '已成功登录云端同步。'
        } catch (err) {
          statusTone = 'err'
          statusMsg = err?.message || '登录失败，请检查代理后重试。'
        } finally {
          busy = false
          renderDialog()
        }
      }
      actions.append(loginBtn)
      box.append(actions)
      body.append(box)

      const legacyBeforeLogin = readLegacySummary()
      if (legacyBeforeLogin) {
        const migCard = el('div', 'atlas-cloud-card is-migration')
        migCard.append(
          el('strong', 'atlas-cloud-card-title', '检测到本机旧数据（未丢失）'),
          el('p', 'atlas-cloud-desc', legacyBeforeLogin.description + ' 请先点击上方 Google 账号登录，即可一键迁移至你的 Firebase 云端。')
        )
        if (typeof onExportLegacy === 'function') {
          const migActions = el('div', 'atlas-cloud-actions')
          const exportBtn = el('button', 'atlas-cloud-secondary', '先导出旧数据 JSON 备份')
          exportBtn.type = 'button'
          exportBtn.onclick = () => onExportLegacy()
          migActions.append(exportBtn)
          migCard.append(migActions)
        }
        body.append(migCard)
      }
    } else {
      const userCard = el('div', 'atlas-cloud-card is-connected')
      const userRow = el('div', 'atlas-cloud-user-row')
      const badge = el('span', 'atlas-cloud-avatar', (st.user.displayName || 'G').slice(0, 1).toUpperCase())
      const meta = el('div', 'atlas-cloud-user-meta')
      meta.append(
        el('strong', '', st.user.displayName),
        el('span', '', st.user.email || st.user.uid)
      )
      const pill = el(
        'span',
        'atlas-cloud-pill ' + (st.syncState === 'error' ? 'is-err' : 'is-ok'),
        st.syncState === 'error' ? '同步异常' : st.syncState === 'saving' || st.syncState === 'loading' ? '同步中…' : '云端已连接'
      )
      userRow.append(badge, meta, pill)
      userCard.append(userRow)

      if (st.lastSyncedAt) {
        const timeStr = new Date(st.lastSyncedAt).toLocaleTimeString('zh-CN', { hour12: false })
        userCard.append(el('p', 'atlas-cloud-meta-line', `最近云端同步时间：${timeStr}`))
      }

      const actions = el('div', 'atlas-cloud-actions')
      if (typeof onRefresh === 'function') {
        const refreshBtn = el('button', 'atlas-cloud-secondary', busy ? '刷新中…' : '立即从云端刷新')
        refreshBtn.type = 'button'
        refreshBtn.disabled = busy
        refreshBtn.onclick = async () => {
          busy = true
          statusMsg = ''
          renderDialog()
          try {
            await onRefresh()
            statusTone = 'ok'
            statusMsg = '已从云端拉取最新数据。'
          } catch (err) {
            statusTone = 'err'
            statusMsg = err?.message || '云端刷新失败。'
          } finally {
            busy = false
            renderDialog()
          }
        }
        actions.append(refreshBtn)
      }

      if (typeof onClearNotes === 'function') {
        const clearNotesBtn = el(
          'button',
          'atlas-cloud-danger',
          busy ? '清空中…' : confirmClearNotes ? '再点一次确认清空全部云端笔记' : clearNotesLabel
        )
        clearNotesBtn.type = 'button'
        clearNotesBtn.disabled = busy
        clearNotesBtn.addEventListener('click', async () => {
          if (!confirmClearNotes) {
            confirmClearNotes = true
            statusTone = 'info'
            statusMsg = '此操作将永久删除当前模块的全部云端划线与笔记，再点一次按钮即可确认清空。'
            renderDialog()
            return
          }
          busy = true
          confirmClearNotes = false
          statusMsg = ''
          renderDialog()
          try {
            const msg = await onClearNotes()
            statusTone = 'ok'
            statusMsg = msg || '已清空云端全部笔记。'
          } catch (err) {
            statusTone = 'err'
            statusMsg = err?.message || '清空笔记失败，请检查网络或代理后重试。'
          } finally {
            busy = false
            renderDialog()
          }
        })
        actions.append(clearNotesBtn)
      }

      const logoutBtn = el('button', 'atlas-cloud-danger', '退出登录')
      logoutBtn.type = 'button'
      logoutBtn.disabled = busy
      logoutBtn.onclick = async () => {
        busy = true
        confirmClearNotes = false
        statusMsg = ''
        renderDialog()
        try {
          await signOutCloud()
          statusTone = 'info'
          statusMsg = '已退出云端账号。'
        } catch (err) {
          statusTone = 'err'
          statusMsg = err?.message || '退出失败。'
        } finally {
          busy = false
          renderDialog()
        }
      }
      actions.append(logoutBtn)
      userCard.append(actions)
      body.append(userCard)

      // Legacy localStorage migration section (only shown if old local data is found)
      const legacy = readLegacySummary()
      if (legacy) {
        const migCard = el('div', 'atlas-cloud-card is-migration')
        migCard.append(
          el('strong', 'atlas-cloud-card-title', '检测到本机旧数据，可一键迁移至云端'),
          el('p', 'atlas-cloud-desc', legacy.description)
        )
        const migActions = el('div', 'atlas-cloud-actions')
        if (typeof onMigrateLegacy === 'function') {
          const migBtn = el('button', 'atlas-cloud-primary', busy ? '迁移中…' : '一键迁移到云端并清理本机缓存')
          migBtn.type = 'button'
          migBtn.disabled = busy
          migBtn.onclick = async () => {
            busy = true
            statusMsg = ''
            renderDialog()
            try {
              const msg = await onMigrateLegacy()
              statusTone = 'ok'
              statusMsg = msg || '旧数据已成功迁移到云端并清理本机缓存。'
            } catch (err) {
              statusTone = 'err'
              statusMsg = err?.message || '迁移失败，本机旧数据已保留未删。'
            } finally {
              busy = false
              updateButton(latestState)
              renderDialog()
            }
          }
          migActions.append(migBtn)
        }
        if (typeof onExportLegacy === 'function') {
          const exportBtn = el('button', 'atlas-cloud-secondary', '先导出 JSON 备份')
          exportBtn.type = 'button'
          exportBtn.disabled = busy
          exportBtn.onclick = () => onExportLegacy()
          migActions.append(exportBtn)
        }
        if (migActions.childElementCount > 0) {
          migCard.append(migActions)
        }
        body.append(migCard)
      }
    }

    // Optional temporary session preview config helper when shared/firebase-config.mjs is still blank
    if (!isValidFirebaseConfig(FIREBASE_CONFIG)) {
      const det = document.createElement('details')
      det.className = 'atlas-cloud-preview-box'
      if (!st.configured) det.open = true
      det.append(el('summary', '', '临时调试：在此粘贴 Firebase 配置 JSON（仅当前标签页会话有效）'))
      const inner = el('div', 'atlas-cloud-preview-inner')
      const ta = document.createElement('textarea')
      ta.rows = 5
      ta.className = 'atlas-cloud-textarea'
      ta.placeholder = '{"apiKey":"...","authDomain":"xxx.firebaseapp.com","projectId":"xxx","appId":"1:xxx:web:xxx"}'
      const row = el('div', 'atlas-cloud-actions')
      const applyBtn = el('button', 'atlas-cloud-primary', '应用并连接')
      applyBtn.type = 'button'
      applyBtn.onclick = async () => {
        try {
          const parsed = JSON.parse(ta.value.trim())
          await configureSessionPreview(parsed)
          statusTone = 'ok'
          statusMsg = '临时配置已生效，现在可以点击 Google 登录测试。正式长期使用请写入 shared/firebase-config.mjs。'
        } catch (err) {
          statusTone = 'err'
          statusMsg = err?.message || 'JSON 格式错误，请粘贴标准 Firebase 配置对象。'
        }
        renderDialog()
      }
      row.append(applyBtn)
      if (st.configured) {
        const clearBtn = el('button', 'atlas-cloud-secondary', '清除临时配置')
        clearBtn.type = 'button'
        clearBtn.onclick = async () => {
          await resetSessionPreviewConfig()
          statusTone = 'info'
          statusMsg = '已清除临时配置。'
          renderDialog()
        }
        row.append(clearBtn)
      }
      inner.append(ta, row)
      det.append(inner)
      body.append(det)
    }

    const activeErr = statusMsg || st.lastError
    if (activeErr) {
      const toneClass = statusMsg ? `is-${statusTone}` : 'is-err'
      const msgEl = el('p', `atlas-cloud-status ${toneClass}`, activeErr)
      msgEl.setAttribute('role', toneClass === 'is-err' ? 'alert' : 'status')
      body.append(msgEl)
    }

    frag.append(body)
    dialog.replaceChildren(frag)
  }

  const onButtonClick = () => {
    statusMsg = ''
    confirmClearNotes = false
    renderDialog()
    if (!dialog.open) dialog.showModal()
  }
  buttonEl.addEventListener('click', onButtonClick)

  const unsub = subscribeCloudState(st => {
    latestState = st
    updateButton(st)
    if (dialog.open) renderDialog()
  })

  void initCloud()

  return {
    open() {
      statusMsg = ''
      confirmClearNotes = false
      renderDialog()
      if (!dialog.open) dialog.showModal()
    },
    refresh() {
      if (latestState) updateButton(latestState)
      if (dialog.open) renderDialog()
    },
    destroy() {
      buttonEl.removeEventListener('click', onButtonClick)
      unsub()
      if (dialog.open) dialog.close()
      dialog.remove()
    }
  }
}
