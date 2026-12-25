/**
 * Phase 2.3 · 纯前端直连 GitHub Contents REST API 多端云同步
 * - PAT Token 仅保存在当前设备浏览器的 localStorage，绝不写入任何仓库文件
 * - 手机 / 电脑均可直连写回 `data/portfolio/ledger.json` 与 `data/concepts.json`
 * - 支持直接从 GitHub 拉取最新账本（无需等待 GitHub Pages 构建延迟）
 */

export type GitHubSyncConfig = {
  enabled: boolean;
  owner: string;
  repo: string;
  branch: string;
  token: string;
};

const LS_GH_SYNC_KEY = 'macropulse:github-sync-config:v1';

export const DEFAULT_GITHUB_SYNC_CONFIG: GitHubSyncConfig = {
  enabled: false,
  owner: 'SamWon',
  repo: 'macro-pulse',
  branch: 'main',
  token: '',
};

export function loadGitHubSyncConfig(): GitHubSyncConfig {
  try {
    const raw = localStorage.getItem(LS_GH_SYNC_KEY);
    if (!raw) return DEFAULT_GITHUB_SYNC_CONFIG;
    return { ...DEFAULT_GITHUB_SYNC_CONFIG, ...(JSON.parse(raw) as Partial<GitHubSyncConfig>) };
  } catch {
    return DEFAULT_GITHUB_SYNC_CONFIG;
  }
}

export function saveGitHubSyncConfig(cfg: GitHubSyncConfig): void {
  try {
    localStorage.setItem(LS_GH_SYNC_KEY, JSON.stringify(cfg));
  } catch {
    // ignore
  }
}

export function isGitHubSyncReady(cfg = loadGitHubSyncConfig()): boolean {
  return Boolean(cfg.enabled && cfg.owner.trim() && cfg.repo.trim() && cfg.token.trim());
}

function utf8ToBase64(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function base64ToUtf8(b64: string): string {
  const clean = b64.replace(/\s/g, '');
  const binary = atob(clean);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

function buildHeaders(token: string): Record<string, string> {
  return {
    Accept: 'application/vnd.github+json',
    Authorization: `Bearer ${token.trim()}`,
    'X-GitHub-Api-Version': '2022-11-28',
    'Content-Type': 'application/json',
  };
}

/** 从 GitHub 仓库拉取指定 JSON 文件（支持无缓存读取最新 commit） */
export async function pullJsonFromGitHub<T>(
  repoPath: string,
  cfg = loadGitHubSyncConfig(),
): Promise<{ data: T; sha: string } | null> {
  if (!cfg.owner.trim() || !cfg.repo.trim()) return null;
  const url = `https://api.github.com/repos/${encodeURIComponent(cfg.owner.trim())}/${encodeURIComponent(cfg.repo.trim())}/contents/${repoPath}?ref=${encodeURIComponent(cfg.branch.trim() || 'main')}&_=${Date.now()}`;
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
  };
  if (cfg.token.trim()) {
    headers.Authorization = `Bearer ${cfg.token.trim()}`;
  }

  const res = await fetch(url, { headers, cache: 'no-store' });
  if (res.status === 404) return null;
  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`GitHub 拉取失败 (${res.status}): ${errText.slice(0, 120)}`);
  }
  const json = (await res.json()) as { content?: string; sha: string };
  if (!json.content) return null;
  const text = base64ToUtf8(json.content);
  return {
    data: JSON.parse(text) as T,
    sha: json.sha,
  };
}

const pushChains = new Map<string, Promise<unknown>>();

async function enqueueByPath<T>(repoPath: string, task: () => Promise<T>): Promise<T> {
  const prev = pushChains.get(repoPath) ?? Promise.resolve();
  const next = prev.catch(() => undefined).then(task);
  pushChains.set(repoPath, next);
  try {
    return await next;
  } finally {
    if (pushChains.get(repoPath) === next) {
      pushChains.delete(repoPath);
    }
  }
}

/** 将 JSON 文件直接写回 GitHub 仓库（同路径串行队列 + 自动获取最新 SHA + 409 冲突重试，防止丢失更新） */
export async function pushJsonToGitHub(
  repoPath: string,
  payload: unknown,
  commitMessage: string,
  cfg = loadGitHubSyncConfig(),
  options?: { knownBaseUpdatedAt?: string },
): Promise<{ ok: true; commitSha?: string }> {
  if (!isGitHubSyncReady(cfg)) {
    throw new Error('尚未开启并配置 GitHub 云端同步');
  }

  return enqueueByPath(repoPath, async () => {
    const baseUrl = `https://api.github.com/repos/${encodeURIComponent(cfg.owner.trim())}/${encodeURIComponent(cfg.repo.trim())}/contents/${repoPath}`;
    const branch = cfg.branch.trim() || 'main';
    const headers = buildHeaders(cfg.token);

    for (let attempt = 0; attempt < 2; attempt += 1) {
      // 先查现有文件 SHA（若不存在则新建），并在提供 knownBaseUpdatedAt 时检查是否被 CI/他端更新
      let existingSha: string | undefined;
      const getRes = await fetch(`${baseUrl}?ref=${encodeURIComponent(branch)}&_=${Date.now()}`, {
        headers,
        cache: 'no-store',
      });
      if (getRes.ok) {
        const meta = (await getRes.json()) as { sha?: string; content?: string };
        existingSha = meta.sha;
        if (options?.knownBaseUpdatedAt && meta.content) {
          try {
            const remoteObj = JSON.parse(base64ToUtf8(meta.content)) as { updatedAt?: string };
            if (remoteObj?.updatedAt && remoteObj.updatedAt > options.knownBaseUpdatedAt) {
              throw new Error(
                '检测到云端账本已有更新记录（如每日自动撮合或其他设备修改），已中止覆盖写入，请先点「拉取云端最新」同步！',
              );
            }
          } catch (err) {
            if (err instanceof Error && err.message.includes('检测到云端账本')) throw err;
          }
        }
      } else if (getRes.status !== 404) {
        const errText = await getRes.text().catch(() => '');
        throw new Error(`读取远端文件失败 (${getRes.status}): ${errText.slice(0, 120)}`);
      }

      const content = utf8ToBase64(`${JSON.stringify(payload, null, 2)}\n`);
      const putBody: Record<string, string> = {
        message: commitMessage,
        content,
        branch,
      };
      if (existingSha) putBody.sha = existingSha;

      const putRes = await fetch(baseUrl, {
        method: 'PUT',
        headers,
        body: JSON.stringify(putBody),
      });

      if (putRes.status === 409 && attempt === 0) {
        continue;
      }

      if (!putRes.ok) {
        const errText = await putRes.text().catch(() => '');
        throw new Error(`GitHub 写回失败 (${putRes.status}): ${errText.slice(0, 160)}`);
      }

      const result = (await putRes.json()) as { commit?: { sha?: string } };
      return { ok: true as const, commitSha: result.commit?.sha };
    }

    throw new Error('GitHub 写回冲突重试失败，请稍后手动同步');
  });
}

/** 测试 GitHub Token、仓库写权限与目标分支是否存在 */
export async function testGitHubSyncConnection(cfg: GitHubSyncConfig): Promise<{
  ok: boolean;
  message: string;
}> {
  if (!cfg.owner.trim() || !cfg.repo.trim() || !cfg.token.trim()) {
    return { ok: false, message: '请先填写仓库所有者、仓库名和 Fine-grained PAT。' };
  }
  const owner = encodeURIComponent(cfg.owner.trim());
  const repo = encodeURIComponent(cfg.repo.trim());
  const branch = cfg.branch.trim() || 'main';
  try {
    const res = await fetch(`https://api.github.com/repos/${owner}/${repo}`, {
      headers: buildHeaders(cfg.token),
      cache: 'no-store',
    });
    if (!res.ok) {
      return { ok: false, message: `连接失败（HTTP ${res.status}），请检查 Token 是否有效及仓库名是否正确。` };
    }
    const repoInfo = (await res.json()) as { permissions?: { push?: boolean }; full_name?: string };
    if (repoInfo.permissions && repoInfo.permissions.push === false) {
      return { ok: false, message: 'Token 仅有只读权限，请在 GitHub 授予该仓库 Contents: Read and write 权限。' };
    }
    const branchRes = await fetch(
      `https://api.github.com/repos/${owner}/${repo}/branches/${encodeURIComponent(branch)}`,
      { headers: buildHeaders(cfg.token), cache: 'no-store' },
    );
    if (!branchRes.ok) {
      return {
        ok: false,
        message: `仓库连接成功，但分支「${branch}」不存在（HTTP ${branchRes.status}），请核对分支名。`,
      };
    }
    return { ok: true, message: `连接成功！已就绪同步至 ${repoInfo.full_name} (${branch})` };
  } catch (err) {
    return { ok: false, message: `网络请求异常：${err instanceof Error ? err.message : String(err)}` };
  }
}
