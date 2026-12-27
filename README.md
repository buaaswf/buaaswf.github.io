# Wenfeng Song · 宋文凤个人科研成果网站

响应式中英双语个人学术主页，使用纯静态 HTML / CSS / JavaScript，可部署到 GitHub Pages，无需服务器或编译框架。

## 初始成果库（2026-12-27）
- 98 条已整理公开题录，包括期刊、会议、预印本和更正记录；基于 DBLP、OpenAlex、出版商和机构公开题录交叉整理。
- 79 条论文有 OpenAlex 引用次数；另有 1 条机构页面提供的 Scopus 引用数（单独标注）。缺失不视为 0，独立来源不混加。
- 24 篇论文有原始论文配图，21 篇有已核实的项目主页或代码链接。未归档的图片和链接不会虚构。
- Google Scholar 账号：BDfZbbEAAAAJ。完整 Scholar 清单未能直接读取；初始数据不声称与 Scholar 完全相同。可使用作者导出文件进行补全。

## 部署到 GitHub Pages（推荐 GitHub Actions）
1. 解压 ZIP。在 GitHub 创建个人主页仓库，例如 `buaaswf.github.io`（使用自己的 GitHub 用户名），或在现有网站仓库中备份原有内容后更新。本版本文件直接位于仓库根目录；包括隐藏的 `.github/workflows/academic-pages.yml` 和 `.nojekyll`。
2. 提交到默认分支 main（也支持 master）。在仓库 Settings → Pages → Build and deployment → Source 选择 **GitHub Actions**。
3. 确认 Actions 已启用，并允许工作流根据仓库规则写入提交内容。受保护分支可能需要管理员允许机器人写入或改为 PR 模式。
4. 仓库 Actions 中打开 **Update bibliography and deploy academic homepage**，点击 **Run workflow**。也可以先 push 到 main/master 触发不联网的数据构建及部署。
5. 当 GitHub Actions 成功结束后，Settings → Pages 会显示网站地址。个人站一般为 `https://<用户名>.github.io/`，项目站一般为 `https://<用户名>.github.io/<仓库名>/`。
6. 默认每周五 UTC 01:20（北京时间 09:20）尝试自动更新，可在 workflow 文件修改 cron。GitHub 的实际调度可能延迟；公开仓库长期无活动时需按 GitHub 规则重新启用调度。

GitHub 文档： https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages

## 自动更新机制
- `scripts/update_publications.py` 查询 OpenAlex 官方 API，用 DOI 或精确题名匹配现有论文，更新 OpenAlex 被引次数。新成果须同时满足 **OpenAlex 与 DBLP DOI 和标题一致，且作者身份和合作作者/单位证据相符** 方自动加入。
- 不确定的记录保存到 `data/new-publication-candidates.json`，由作者审核，绝不自动在网站上发布；可核实后复制到 `data/publications-curated.json`。该文件不进入部署产物，但公开仓库本身可见，请勿在审核文件中附私人资料。
- 工作流失败时保留上一次已发布版本，不将 API 请求失败当作 0 引用。自动同步**不抓取 Google Scholar**，也不会自动下载原论文配图或猜测代码链接。
- OpenAlex 有访问额度与鉴权要求，可在 OpenAlex 注册 API key，在 GitHub 仓库 Settings → Secrets and variables → Actions → New repository secret 添加 `OPENALEX_API_KEY`。不要将 API key 放进代码。
- 初始快照已构建，但未在您的 GitHub 账户实际部署或执行网络更新。作者完成 GitHub 设置后才会生效。

OpenAlex API 文档： https://docs.openalex.org/

## 导入 Google Scholar 完整论文清单与引用情况
从您自己的 Google Scholar 个人主页选择论文并导出 BibTeX（若有完整 CSV 也可以导入）。BibTeX 通常**不包含逐篇引用次数**，需要另外从个人主页整理引用数，填入 `data/scholar-import-template.csv` 的 `google_scholar_citations` 列。保留导出日期。
```bash
python scripts/import_scholar.py /path/to/scholar.bib --as-of 2026-12-27 --complete
python scripts/import_scholar.py /path/to/scholar-citations.csv --as-of 2026-12-27
```
仅当导出确实涵盖全部论文时使用 `--complete`。脚本按 DOI 或归一化题名匹配现有记录，合并新题录并将 Scholar 引用数存到独立 JSON；不覆盖已核验的图片、项目链接或 OpenAlex 引用。手工再次导入可更新 Scholar 数值。若题名与 DOI 有版本差异，需检查并手工合并；导入后网站保留其他已核验题录，不删除公开成果库中额外记录。

## 数据与论文原图
- `data/publications-curated.json`：维护题录、作者、年份、期刊会议、DOI、项目、代码、原图地址和来源；其中 topic 使用 motion/avatar/scene/embodied/vision/medical/other。
- `data/publications-auto.json`：经交叉验证自动加入的成果；`data/citations-openalex.json`、`data/citations-scholar.json`、`data/citations-other.json` 分别存不同来源引用快照。
- `assets/images/`：论文原图和个人照片；添加原图时在相应条目设置 `image`、`imageSource`、`imageCaption`，支持放大查看和来源链接。原图版权归原作者及出版方所有；作者发布网站前请确认公开展示权限。
- `assets/data.js`：个人简介、研究方向、新闻、基金、荣誉、教育与培养。
- `scripts/build_publications.py`：生成 `assets/publications.generated.js`，不直接改生成文件。
- 本地无需网络的预览：
```bash
python scripts/build_publications.py
python -m http.server 8000
```
访问 http://localhost:8000/，或者双击 index.html。中文页面可点右上角中文（或追加 ?lang=zh）。
- 单文件 HTML 是静态快照，便于离线浏览；不会自行更新。需要自动更新请部署完整 ZIP。
