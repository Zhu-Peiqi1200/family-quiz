家庭智能刷题 App（iPhone 第一版）

重要说明
- 这是可在 iPhone Safari 使用并添加到主屏幕的网页 App，不是 App Store 应用，也不是 .ipa 安装包。
- 题库、成员和答题记录保存在当前 iPhone 的 Safari 网站本地存储中。
- 每部 iPhone 的数据彼此独立；要把题库给家人，请导出“只导出共享题库”，再通过 AirDrop/微信/文件发送，家人在自己的网页 App 中导入。
- 请定期导出完整备份。清除 Safari 网站数据、换浏览器或设备可能导致本地数据丢失。
- 第一版没有云同步、登录账号或 AI 自动评分。主观题由家长人工评分。

如何发布并安装（建议用 GitHub Pages，需先创建免费 GitHub 账号）
1. 在 iPhone Safari 打开 https://github.com 并登录/注册。
2. 新建一个 Public repository，仓库名例如 family-quiz，勾选 Add a README。
3. 打开仓库页面，选择 Add file > Upload files。
4. 先在 iPhone“文件”App 中解压收到的 ZIP，再把解压文件夹里的 index.html、app.js、style.css、manifest.json、sw.js 以及本说明文件上传到仓库根目录（不是上传外层文件夹）。
5. 提交上传（Commit changes）。
6. 在仓库 Settings > Pages，Build and deployment 选择 Deploy from a branch；Branch 选 main，文件夹选 /(root)，保存。
7. 等待 GitHub Pages 发布，页面会给出 https://你的用户名.github.io/family-quiz/ 这样的网址。
8. 用 iPhone Safari 打开该网址，点分享按钮 > 添加到主屏幕 > 添加。之后从主屏幕图标打开。

导入模板
Excel/CSV 第一行列名建议为：
题型 | 题目 | 选项A | 选项B | 选项C | 选项D | 答案 | 解析 | 知识点
题型填写：单选题、多选题、判断题、简答题、主观题。
答案：单选题填 A/B/C/D；多选题填 AC 等字母组合；判断题建议使用 A/B 或“正确/错误”前先在题库中使用 A/B 作为选项；简答/主观题填参考答案。
Word：每题一组段落，使用“题型：”“题目：”“A. ...”“答案：”“解析：”“知识点：”等格式。

注意
- Excel .xlsx 和 Word .docx 的解析依赖联网加载的开源浏览器组件；第一次导入时请保持网络连接。
- 当前判断题请按 A/B 两个选项编排；答案填 A 或 B，以保证自动判分准确。
- 目前只读取 Excel 第一个工作表。
- 建议先用几道测试题验证导入结果，并导出一份备份。
