<script setup>
import { ref } from 'vue'
import { IconifyIcon as Icon } from '@vben/icons'
import EvaluateDialog from '#/components/EvaluateDialog/index.vue'

const avatar = ref('https://via.placeholder.com/84.png?text=AV')
const filter = ref({ showAdvert: false, range: '30' })

const works = ref([
  { img: 'https://via.placeholder.com/360x480?text=1', title: '千万粉热剧带来情感共鸣，亿级播放', views: '3,216.3w', likes: '107.3w', comments: '3.4w', tag: '个人爆文' },
  { img: 'https://via.placeholder.com/360x480?text=2', title: '爱永远变迁，月永远更圆', views: '3,252.8w', likes: '143.7w', comments: '2.7w', tag: '剧情类商单爆文' },
  { img: 'https://via.placeholder.com/360x480?text=3', title: '我们都在过着遥远的时光', views: '1,424.6w', likes: '62.9w', comments: '1.4w', tag: '代表视频' },
  { img: 'https://via.placeholder.com/360x480?text=4', title: '苦恼与快乐并存，我们在成长', views: '630.8w', likes: '20.6w', comments: '3,876', tag: '最新视频' },
])

// 评价达人
const evaluateDialogVisible = ref(false)
const handleEvaluate = (row) => {
  evaluateDialogVisible.value = true
}
</script>


<template>
  <div class="page-root">
    <div class="container">
      <!-- 左侧列（多个卡片） -->
      <aside class="left-col">
        <!-- 面包屑 / 返回 -->
        <div class="card breadcrumb">
          <div class="crumb">通用短视频主页</div>
        </div>

        <!-- 个人信息卡 -->
        <div class="card profile-card">
          <div class="profile-top">
            <div class="avatar-wrap">
              <img src="https://ss0.bdstatic.com/70cFvXSh_Q1YnxGkpoWK1HF6hhy/it/u=1152107840,119779555&fm=253&gp=0.jpg" alt="avatar" class="avatar"/>
              <div>
                  <div class="p-name">赵万权之火</div>
                <div class="p-id">星图ID：7425618843545894921</div>
              </div>
            </div>
          </div>
            <div class="stats-card">
                <div class="grid">
                    <div class="cell">
                        <div class="label">月连接用户数</div>
                        <div class="value">1,641.8w</div>
                    </div>
                    <div class="cell">
                        <div class="label">月深度用户数</div>
                        <div class="value">712w</div>
                    </div>
                    <div class="cell">
                        <div class="label">粉丝数</div>
                        <div class="value">309.4w</div>
                    </div>
                    <div class="cell">
                        <div class="label">月涨粉率</div>
                        <div class="value">0.58%</div>
                    </div>
                </div>
            </div>

            
          <div class="profile-tags">
            <div class="row"><span>达人类型</span><strong>剧情搞笑</strong></div>
            <div class="row"><span>内容偏好</span><strong>有趣剧情创造/情感短剧</strong></div>
            <div class="row"><span>行业标签</span><strong>汽车/物流/美妆</strong></div>
          </div>
         
    <div class="info-rows">

    <div class="info-row infos">
      <div class="item">
        <div class="label">性别</div>
        <div class="values">男</div>
      </div>
      <div class="item">
        <div class="label">地区</div>
        <div class="values">福州</div>
      </div>
    </div>

    <!-- <div class="info-row"> -->
      <div class="item">
        <div class="label">MCN</div>
        <div class="values">四街传媒</div>
      </div>
      <div class="item">
        <div class="label">介绍</div>
        <div class="values">商务V：iicelin</div>
      </div>
    <!-- </div> -->
  </div>


          <div class="profile-actions">
            <div class=" primary">
              <Icon icon="lucide:user-minus"></Icon>
              <span>入库</span>
            </div>
            <div class=" primary">
              <Icon icon="lucide:message-circle-more"></Icon>
              <span>联系</span>
            </div>
          </div>
        </div>

        <!-- 达人服务报价卡 -->
        <div class="card price-card">
          <div class="card-title">达人服务报价</div>
          <ul class="price-list">
            <li><span>1–20短视频</span><strong>¥80,000</strong></li>
            <li><span>21–60短视频</span><strong>¥160,000</strong></li>
            <li><span>60以上短视频</span><strong>¥250,000</strong></li>
            <li><span>短期推广</span><strong>¥280,000</strong></li>
          </ul>
          <div class="price-note">达人还支持抖音短视频合集任务等其他2报价方式</div>
          <div class="evaluate-btn">
            <el-button type="primary" @click="handleEvaluate">评价</el-button>
          </div>
        </div>

      </aside>

      <!-- 右侧主区：所有内容均为卡片 -->
      <main class="right-col">
        <!-- 顶部选项卡（卡片）-->
        <div class="card top-tabs">
          <div class="tabs-left">
            <div class="tab active">达人概览</div>
            <div class="tab">内容表现</div>
            <div class="tab">连接用户</div>
            <div class="tab">商业能力</div>
          </div>
        </div>

        <!-- 商业能力（大卡片，包含网状图占位与右侧表格） -->
        <div class="card business-card">
          <div class="card-header">
            <div class="title-left">
              <div class="title">商业能力</div>
            </div>
            <div class="title-right">
              <el-select class="industry-select" placeholder="行业：不限">
                <el-option label="行业：不限" value=""></el-option>
              </el-select>
              <a class="more-link" href="#">查看更多 &gt;</a>
            </div>
          </div>

          <div class="business-body">
            <!-- 左侧：网状图占位卡片（实际图表请替换） -->
            <div class="card inner-card radar-wrap">
              <div class="radar-head">达人指数对比</div>
              <div class="radar-visual">
                <!-- 占位：请在这里替换为真实网状图（ECharts / 图片） -->
                <svg viewBox="0 0 220 220" class="radar-placeholder" preserveAspectRatio="xMidYMid meet">
                  <rect width="100%" height="100%" fill="#fbfdff" rx="10" ry="10"></rect>
                  <g transform="translate(110,110)">
                    <circle r="90" fill="#fff" stroke="#e9f3ff"/>
                    <circle r="64" fill="none" stroke="#f2f7ff"/>
                    <!-- 五轴示意 -->
                    <g stroke="#eef6ff">
                      <line x1="0" y1="-90" x2="0" y2="90"/>
                      <line x1="-90" y1="0" x2="90" y2="0"/>
                      <line x1="-64" y1="-64" x2="64" y2="64"/>
                      <line x1="-64" y1="64" x2="64" y2="-64"/>
                    </g>
                    <!-- 占位多边形 -->
                    <polygon points="0,-58 40,-28 28,36 -22,40 -52,-8" fill="#f5f9ff" stroke="#9fc5ff"/>
                  </g>
                </svg>
              </div>
            </div>

            <!-- 右侧：指标表格卡片 -->
            <div class="card inner-card table-wrap">
              <table class="指标表">
                <thead>
                  <tr><th>指标名称</th><th>指数值</th><th>30天环比</th><th>行业均值</th></tr>
                </thead>
                <tbody>
                  <tr><td>传播指数</td><td>87.4</td><td class="down">-6.6%</td><td>53</td></tr>
                  <tr><td>种草指数</td><td>84.9</td><td class="down">-9.1%</td><td>53</td></tr>
                  <tr><td>转化指数</td><td>71.1</td><td class="up">+4.6%</td><td>55</td></tr>
                  <tr><td>付费指数</td><td>67.7</td><td class="up">+0.1%</td><td>64</td></tr>
                  <tr><td>合作指数</td><td>76.2</td><td class="down">-0.7%</td><td>75</td></tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <!-- 内容数据卡片（横向 KPI 卡片组在卡片内） -->
        <div class="card content-data-card">
          <div class="card-header">
            <div class="title">内容数据</div>
            <div class="filters">
              <el-switch />
              <div class="exclude">排除广告流量</div>
              <div class="button-container">
                <div class="person-video" :class="{'video-button-active': true}">个人视频</div>
                <div class="star-video">星图视频</div>
              </div>
              <el-select placeholder="时间：近30天">
              </el-select>
            </div>
          </div>

          <div class="kpi-row">
            <div class="kpi-card">
              <div class="kpi-title">完播率</div>
              <div class="kpi-value">6.3%</div>
              <div class="kpi-desc">超越 43.2% 同类达人</div>
            </div>
            <div class="kpi-card">
              <div class="kpi-title">互动率</div>
              <div class="kpi-value">3.7%</div>
              <div class="kpi-desc">超越 69.7% 同类达人</div>
            </div>
            <div class="kpi-card">
              <div class="kpi-title">播放量峰值</div>
              <div class="kpi-value">802.2w</div>
              <div class="kpi-desc">超越 99.8% 同类达人</div>
            </div>
            <div class="kpi-card small">
              <div class="kpi-title">发布作品</div>
              <div class="kpi-value">2</div>
              <div class="kpi-desc">平均时长 142.5s</div>
            </div>
          </div>
        </div>

        <!-- 内容表现：作品列表（卡片） -->
        <div class="card works-card">
          <div class="card-header">
            <div class="title">内容表现</div>
            <a class="more-link" href="#">查看更多 &gt;</a>
          </div>

          <div class="works-grid">
            <div class="work-card" v-for="(w, idx) in works" :key="idx">
              <div class="thumb">
                <img :src="w.img" alt="thumb" />
                <div class="play">▶</div>
                <div class="tag" v-if="w.tag">{{ w.tag }}</div>
              </div>
              <div class="work-info">
                <div class="work-title">{{ w.title }}</div>
                <div class="work-meta">
                  <div class="meta-col">
                    <div>播放量</div>
                    <div>{{ w.views }}</div>
                  </div>
                  <div class="meta-col">
                    <div>点赞量</div>
                    <div>{{ w.likes }}</div>
                  </div>
                  <div class="meta-col">
                    <div>评论量</div>
                    <div>{{ w.comments }}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 连接用户漏斗（喇叭图占位） -->
        <div class="card funnel-card">
          <div class="card-header">
            <div class="title">连接用户漏斗</div>
            <div class="right">
              <el-select class="industry-select" placeholder="行业：不限">
                <el-option label="行业：不限" value=""></el-option>
              </el-select>
              <a class="more-link" href="#">查看更多 &gt;</a>
            </div>
          </div>

          <div class="funnel-body">
            <div class="funnel-visual card inner-card">
              <!-- 占位：请在这里替换为喇叭图（ECharts / 图片） -->
              <svg viewBox="0 0 560 160" class="funnel-placeholder" preserveAspectRatio="xMidYMid meet">
                <rect width="100%" height="100%" rx="8" fill="#fff"></rect>
                <g transform="translate(20,20)">
                  <polygon points="0,0 520,0 380,46 140,46" fill="#e9f7ff" stroke="#e1f0ff"></polygon>
                </g>
              </svg>
            </div>
            <div class="funnel-info card inner-card">
              <div class="f-info-title">传播型达人</div>
              <div class="row"><span>总热度</span><strong>1,641.8w</strong></div>
              <div class="row"><span>月度变化</span><strong class="down">-38.5%</strong></div>
              <div class="row"><span>用户画像</span><strong>18-23岁居多</strong></div>
            </div>
          </div>
        </div>

      </main>
    </div>
    <EvaluateDialog v-model:visible="evaluateDialogVisible" />
  </div>
</template>

<style scoped>
.page-root {
  /* 主题色变换 */
  background: var(--el-bg-color-page) !important;
}

:root{
  --bg: #f6f9ffcc;
  --card-bg: #fff;
  --muted: #6f8598;
  --primary: #5b9cff;
  --accent: #7bd389;
  --border: #e8f3ff;
  --radius: 10px;
  --shadow: 0 8px 22px rgba(15,40,78,0.06);
  --font: "Helvetica Neue", Arial, "PingFang SC", "Microsoft Yahei", sans-serif;
}

.info-rows{
  font-family: var(--font-family);
  color: var(--value-color);
  display:flex;
  flex-direction:column;
  gap: 10px; /* 行间距，与图片中间距相近 */
  font-size: 14px;
}

/* 每一行包含两组项（左半、右半） */
.info-row{
  display:flex;
  gap: 28px; /* 左组与右组之间的横向间距，可调整 */
  align-items: center;
  flex-wrap: wrap; /* 窄屏时换行 */
}

.infos{
    border-top: 1px solid #dfe3e9;
    padding-top: 12px;
    display: flex;
    justify-content: space-between;
}
.infos .item, .infos .item .values{
    flex: 1;
}

/* 每组内为 label + value 横向排列 */
.item{
  display:flex;
  align-items:center;
  gap: 8px;
  min-width: 0; /* 允许溢出截断 */
}

/* 小标题（灰色） */
.info-row .item .label, .item .label{
  color:#8e97a1;
  font-size: 13px;
  white-space: nowrap;
  margin: 0;
}

/* 值（深色，加粗） */
 .values{
  color: #111827;
  font-weight: normal;
  font-size: 13px;
  white-space: nowrap;
  text-overflow: ellipsis;
  overflow: hidden;
  max-width: 220px; /* 防止值文字过长撑破布局，可按需调整或移除 */
}



.stats-card{
  margin-top: 10px;
  margin-left: 10px;
  background: var(--card-bg);
  padding: 0; /* 该块通常放在卡片内部，无需额外内边距 */
  font-family: var(--font);
  color: var(--value-color);
}

/* 2x2 网格 */
.grid{
  display:grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px 24px; /* 垂直水平间距可调整 */
  align-items: start;
}

/* 单元格 */
.cell{
  display:flex;
  flex-direction:column;
  align-items:flex-start;
  justify-content:center;
  min-height:44px; /* 控制单元格高度，与原图保持一致 */
}

/* 标签 */
 .label{
  font-size:12px;
  color: #8e97a1;
  margin-bottom:6px;
  letter-spacing:0.2px;
}

/* 数值 */
.value{
  font-size:20px;
  font-weight:800;
  color:var(--value-color);
  line-height:1;
}

.page-root{
  min-height: 100vh;
  background: #f5f5f5;
  padding: 22px;
  box-sizing: border-box;
  font-family: var(--font);
  color: #0b2438;
}

/* 布局容器 */
.container{
  max-width: 1200px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: 280px 1fr;
  gap: 20px;
}

/* 卡片基类 */
.card{
  background-color: #fff;
  border-radius: 12px;
  padding: 12px;
  border: 1px solid var(--border);
  box-shadow: var(--shadow);
  box-sizing: border-box;
}

/* 左侧列 */
.left-col {
    display: flex;
    flex-direction: column;
    gap: 14px
}

/* breadcrumb 小卡 */
.breadcrumb {
    padding: 10px;
    font-size: 13px;
    color: var(--muted)
}

/* profile card 详细 */
.profile-card .profile-top{
    display:flex;
    gap:12px;
    align-items:flex-start;


}
.avatar-wrap {
    flex: 0 0 84px;
    display: flex;
    align-items: center;
}

.avatar {
    width: 80px;
    height: 80px;
    border-radius: 50%;
    object-fit: cover;
    border: 3px solid #fff;
    box-shadow: 0 8px 20px rgba(14, 44, 85, 0.06);
    margin-right: 10px;
}

.p-main {
    flex: 1
}

.p-name-row {
    display: flex;
    align-items: center;
    gap: 8px
}

.p-name {
    font-weight: 900;
    font-size: 16px
}

.p-badge {
    background: #eef8ff;
    color: var(--primary);
    padding: 4px 8px;
    border-radius: 10px;
    font-weight: 700;
    font-size: 12px
}

.p-id {
    color: var(--muted);
    font-size: 12px;
    margin-top: 6px
}

.p-kpis {
    display: flex;
    gap: 8px;
    margin-top: 10px
}

.kpi {
    background: #fbfdff;
    border: 1px solid #eef6ff;
    padding: 8px;
    border-radius: 8px;
    flex: 1;
    text-align: center
}

.kpi-val {
    font-weight: 900;
    font-size: 16px
}

.kpi-label {
    font-size: 12px;
    color: var(--muted);
    margin-top: 6px
}

.p-stats-small {
    display: flex;
    justify-content: space-between;
    color: var(--muted);
    font-size: 12px;
    margin-top: 8px
}

.profile-tags {
    margin-top: 12px;
    border-top: 1px solid #dfe3e9;
    padding-top: 12px
}

.profile-tags .row {
    display: flex;
    justify-content: flex-start;
    color:#8e97a1;
    font-size: 13px;
    padding: 6px 0
}

.profile-tags .row strong {
    display: inline-block;
    margin-left: 20px;
    width: 150px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}

.profile-actions {
    display: flex;
    gap: 8px;
    margin-top: 12px;
    border-top: 1px solid #dfe3e9;
    padding-top: 12px;
    justify-content: space-around;
}
.profile-actions .primary{
  display: flex;
}

.btn.primary {
    background: linear-gradient(180deg, var(--primary), #4e8fe6);
    color: #fff;

}

/* price card */
.price-card .card-title,
.tag-card .card-title {
    font-weight: 900;
    margin-bottom: 8px
}

.price-list {
    list-style: none;
    margin: 0;
    padding: 0
}

.price-list li {
    display: flex;
    justify-content: space-between;
    padding: 10px 0;
    border-bottom: 1px dashed #f3f8ff
}

.price-note {
    font-size: 12px;
    color: var(--muted);
    margin-top: 8px
}
.evaluate-btn{
 text-align: center;
}
/* tag card */
.tags {
    display: flex;
    flex-wrap: wrap;
    gap: 8px
}

.tag {
    background: #f3f9ff;
    padding: 6px 8px;
    border-radius: 8px;
    color: #12324b;
    font-weight: 700;
    font-size: 13px
}

/* 右侧主区 */
.right-col {
    display: flex;
    flex-direction: column;
    gap: 16px
}

/* top tabs */
.top-tabs {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 10px
}

.tabs-left {
    display: flex;
    gap: 10px
}

.tab {
    padding: 10px 14px;
    border-radius: 999px;
    background: transparent;
    color: var(--muted);
    font-size: 13px;
    cursor: pointer
}

.tab.active {
    background: #fff;
    border: 1px solid var(--border);
    box-shadow: 0 6px 18px rgba(16, 64, 120, 0.04);
    color: #0b2438
}

.tabs-right {
    display: flex;
    gap: 12px;
    align-items: center
}

.select-industry {
    padding: 8px;
    border-radius: 8px;
    border: 1px solid #eef6ff;
    background: #fff
}

.more-link {
    margin-left: 8px;
    color: var(--muted);
    font-size: 13px
}

/* business card */
.business-card .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 12px
}

.card-header .right{
  width: 200px;
  display: flex;
  justify-content: center;
  align-items: center;
}
.card-header .right .more-link{
  display: block;
  width: 120px;
}

.business-card .title {
    font-weight: 900;
    font-size: 16px
}

.business-card .subtitle {
    color: var(--muted);
    font-size: 13px;
    margin-top: 4px
}

.business-card .trend.up {
    color: #2ba85a;
    margin-left: 8px
}

.business-card .title-right {
    width: 200px;
    display: flex;
    align-items: center;
    gap: 8px
}
.business-card .title-right .more-link {
    width: 120px;
    display: block;
}
.business-body {
    display: flex;
    gap: 14px;
    flex-direction: column
}

.business-body .inner-card {
    padding: 10px
}

.card-header .filters{
  display: flex;
  justify-content: center;
  align-items: center;
  width: 450px;
}
.card-header .filters .button-container{
  display: flex;
  width: 280px;
  margin-left: 12px;
  cursor: pointer;
}
.card-header .filters .button-container .person-video,
.card-header .filters .button-container .star-video {
  padding: 10px;
  border: 1px solid #8e97a1;
  font-size: 13px;
}
.card-header .filters .button-container .person-video{
  border-radius: 8px 0 0 8px;
}

.card-header .filters .button-container .star-video{
  border-radius: 0 8px 8px 0;
}

.card-header .filters .exclude {
  width: 150px;
  margin-left: 12px;
  font-size: 13px;
  color: #6f8598;
  padding-bottom: 5px;
  border-bottom: 1px dashed #6f8598;
}

.card-header .filters .el-select{
  width: 250px;
}
.video-button-active{
  background-color: #EDF7FF;
  color: #234A9C;
  border-color: #2e62d1;
}

/* radar + table 横向布局在宽屏下 */
@media (min-width: 980px) {
    .business-body {
        flex-direction: row
    }

    .radar-wrap {
        flex: 0 0 420px
    }

    .table-wrap {
        flex: 1
    }
}

/* radar placeholder */
.radar-wrap .radar-head {
    font-weight: 700;
    margin-bottom: 8px;
    color: #0b2438
}

.radar-placeholder {
    width: 100%;
    height: 220px;
    display: block;
    border-radius: 8px;
    overflow: hidden
}

/* table wrap styling */
.table-wrap .指标表 {
    width: 100%;
    border-collapse: collapse;
    font-size: 13px
}

.table-wrap th {
    padding: 12px 8px;
    text-align: left;
    color: var(--muted);
    font-weight: 700
}

.table-wrap td {
    padding: 12px 8px;
    border-top: 1px solid #fbfdff
}

.up {
    color: #2ba85a
}

.down {
    color: #ff6b6b
}

/* content data kpi row */
.content-data-card .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 12px
}

.content-data-card .kpi-row {
    display: flex;
    gap: 12px
}

.kpi-card {
    flex: 1;
    background: #fff;
    border-radius: 10px;
    padding: 12px;
    border: 1px solid #eef6ff;
    text-align: center
}

.kpi-card.small {
    flex: 0 0 160px
}

.kpi-title {
    color: var(--muted);
    font-size: 13px
}

.kpi-value {
    font-weight: 900;
    font-size: 20px;
    margin-top: 8px
}

.kpi-desc {
    font-size: 12px;
    color: #9bb0d8;
    margin-top: 8px
}

/* works grid */
.works-card .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 12px
}

.works-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 12px
}

.work-card {
    background: #fff;
    border-radius: 8px;
    overflow: hidden;
    border: 1px solid #eef6ff
}

.thumb {
    position: relative;
    height: 180px;
    background: #f6f9ff
}

.thumb img {
    width: 100%;
    height: 100%;
    object-fit: cover
}

.thumb .play {
    position: absolute;
    left: 50%;
    top: 50%;
    transform: translate(-50%, -50%);
    width: 44px;
    height: 44px;
    border-radius: 50%;
    background: rgba(0, 0, 0, 0.36);
    color: #fff;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 16px
}

.thumb .tag {
    position: absolute;
    left: 10px;
    top: 10px;
    background: rgba(255, 255, 255, 0.95);
    padding: 6px 8px;
    border-radius: 6px;
    font-size: 12px
}

.work-info {
    padding: 12px
}

.work-title {
    font-weight: 700;
    color: #0b2438;
    overflow: hidden;
    font-size: 13px;
    width: 100%;
    white-space: nowrap;
    text-overflow: ellipsis;
}

.work-meta {
    color: var(--muted);
    font-size: 12px;
    margin-top: 8px
}

.meta-col {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 4px;
    margin-bottom: 10px;
}

.work-meta .meta-col div:first-child {
    color: #8e97a1;
}
.work-meta .meta-col div:last-child {
    font-weight: 700;
}
/* funnel section */
.funnel-card .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 12px
}

.funnel-body {
    display: flex;
    gap: 12px;
    align-items: flex-start;
    flex-wrap: wrap
}

.funnel-visual {
    flex: 1;
    padding: 12px;
    border-radius: 8px
}

.funnel-placeholder {
    width: 100%;
    height: 140px;
    display: block
}

.funnel-info {
    flex: 0 0 320px;
    padding: 12px
}

.f-info-title {
    font-weight: 900;
    margin-bottom: 8px
}

.funnel-info .row {
    display: flex;
    justify-content: space-between;
    color: #8e97a1;
    padding: 8px 0
}

/* inner-card helper to visually separate nested cards inside main cards */
.inner-card {
    background: var(--card-bg);
    border-radius: 10px;
    padding: 10px;
    border: 1px solid #eef6ff;
    box-shadow: none
}

/* 响应式 */
@media (max-width: 1100px){
  .container{grid-template-columns:1fr; padding:0 12px}
  .works-grid{grid-template-columns:repeat(2,1fr)}
  .business-body{flex-direction:column}
  .radar-wrap{flex:1}
  .table-wrap{flex:1}
  .funnel-info{width:100%}
}
@media (max-width:640px){
  .works-grid{grid-template-columns:1fr}
  .avatar{width:64px;height:64px}
  .kpi-card.small{flex:1}
}
</style>