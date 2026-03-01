# Upkeep Monitor - Project Proposal

## Goal
构建一个简单的网站监控服务 (Upkeep Monitor)，让用户可以监控 URL 的可用性（up/down），支持邮件和 Slack 通知。

## Core Features (MVP)

1. **URL 监控**
   - 用户添加要监控的 URL
   - 定期检测 URL 状态（HTTP 200 = up，其他 = down）
   - 记录历史状态

2. **通知系统**
   - 邮件通知：当站点 down 时发送邮件
   - Slack Webhook 通知（可选）

3. **Dashboard**
   - 查看所有监控项的状态
   - 查看历史 uptime

## Success Criteria

- [ ] 用户可以添加/删除监控 URL
- [ ] 系统每 N 分钟检测一次 URL 状态
- [ ] 当站点 down 时发送邮件通知
- [ ] Dashboard 显示所有监控项的当前状态
- [ ] 部署到 GitHub Pages

## Non-Goals

- 复杂的多用户系统（MVP 单用户）
- 短信/电话通知
- 高级报表功能

## Technical Stack

- **前端**: Next.js
- **部署**: GitHub Pages
- **监控方式**: 简单 Cron（GitHub Actions）
- **通知**: Email (SendGrid/Mailgun) + Slack Webhook

## Pricing (MVP 后)

- 免费版: 3 个 URL
- 付费版 ($9-29/月): 更多 URL + 更多通知渠道

## Timeline

- MVP: 1-2 周
