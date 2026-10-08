# SoftDiary → Codemagic（自托管 GitLab）

## Repository

| 用途 | 地址 |
|------|------|
| **Codemagic 克隆（HTTP）** | `http://ns.abdgame.com:8929/root/riji2.git` |
| SSH（局域网） | `ssh://git@192.168.31.74:2424/root/riji2.git` |
| GitLab Web | http://ns.abdgame.com:8929/root/riji2 |

仓库根目录已有 `codemagic.yaml`。

---

## 在 Codemagic 添加应用（推荐 SSH Deploy Key）

参考官方文档：[Adding apps](https://docs.codemagic.io/getting-started/adding-apps/) → **Other** → clone from URL。

### 1. GitLab 添加 Deploy Key

1. 打开 http://ns.abdgame.com:8929/root/riji2/-/settings/repository  
2. **Deploy keys** → Add key  
3. Title: `Codemagic`  
4. Key: 粘贴本机文件内容  
   `~/.ssh/codemagic_riji2.pub`  
5. 勾选 **Grant write permissions**（若只需拉取构建可不勾）→ Add key  

查看公钥：

```bash
cat ~/.ssh/codemagic_riji2.pub
```

### 2. Codemagic 添加 Application

1. 打开 https://codemagic.io/apps → **Add application**  
2. Git provider 选 **Other** → Next  
3. Repository URL（SSH 格式，Codemagic 常用）：

   ```text
   ssh://git@ns.abdgame.com:2424/root/riji2.git
   ```

   若 2424 外网不通，改用 HTTP（见下一节）。

4. Upload SSH **private key**：`~/.ssh/codemagic_riji2`（私钥，无密码）  
5. Project type：选 **software** / 能识别 `codemagic.yaml` 的类型（或 Other）  
6. **Finish: Add application**

### 3. 或用 HTTP + Token（备用）

1. GitLab → Preferences → Access Tokens  
   - 创建 `read_repository`（或 `api`）的 Personal Access Token  
2. Codemagic → Add application → **Other**  
3. Repository URL：

   ```text
   http://ns.abdgame.com:8929/root/riji2.git
   ```

4. Username: 你的 GitLab 用户名（如 `root`）  
5. Password: 粘贴 **Personal Access Token**（不要用登录密码）  
6. Finish  

---

## 构建所需文件（仓库已包含）

| 文件 | 作用 |
|------|------|
| `codemagic.yaml` | Codemagic 工作流（Debug / App Store） |
| `project.yml` | XcodeGen 工程定义（CI 会自动 `xcodegen generate`） |
| `SoftDiary.xcodeproj/.../SoftDiary.xcscheme` | 共享 Scheme，供 `-scheme SoftDiary` |

## 构建

添加成功后：

1. 打开应用 → 选分支 `main` → **Check for configuration file**（识别 `codemagic.yaml`）  
2. **Start new build** → 先选 **SoftDiary iOS Debug**（无需证书）  
3. 若 clone 失败，检查防火墙是否放行 Codemagic IP  

App Store IPA 需先在 Codemagic 上传 Distribution 证书 + App Store Profile（Bundle ID：`com.softdiary.app`）。

---

## 防火墙注意

若 `ns.abdgame.com` 仅内网可访问，Codemagic 云端拉不了代码。需：

- 保证 **8929（HTTP）或 2424（SSH）** 对公网开放，或  
- 按 Codemagic 文档把其出口 IP 加入白名单：  
  https://docs.codemagic.io/getting-started/adding-apps/

---

## 本地推送更新

```bash
cd "/Users/zhoujie/MyPoject/工具/马甲/空2"
git add -A
git commit -m "update"
git push riji2 main
```

---

## Support URLs（App Store）

- https://softdiary-support.454071867.workers.dev  
- https://softdiary-support.454071867.workers.dev/privacy  
- https://softdiary-support.454071867.workers.dev/terms  
