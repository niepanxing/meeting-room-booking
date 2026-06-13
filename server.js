const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = 3000;

// 数据文件路径
const DATA_FILE = path.join(__dirname, 'data', 'bookings.json');

// 中间件
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ========== 数据操作 ==========
function readData() {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      fs.writeFileSync(DATA_FILE, '[]', 'utf-8');
      return [];
    }
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
  } catch (e) {
    return [];
  }
}

function writeData(data) {
  const dir = path.dirname(DATA_FILE);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf-8');
}

function genId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 7);
}

// ========== 会议室配置 API ==========
app.get('/api/rooms', (req, res) => {
  res.json([
    { id: 'r1', name: '星辰厅', capacity: 8, floor: '3F', equip: '投影仪、白板、视频会议' },
    { id: 'r2', name: '创新厅', capacity: 6, floor: '5F', equip: '电视屏幕、白板' },
    { id: 'r3', name: '灵感厅', capacity: 4, floor: '2F', equip: '电视屏幕' }
  ]);
});

// ========== 预约 CRUD ==========
// 查询预约（支持日期/会议室筛选）
app.get('/api/bookings', (req, res) => {
  let data = readData();
  const { date, roomId } = req.query;
  if (date) data = data.filter(b => b.date === date);
  if (roomId) data = data.filter(b => b.roomId === roomId);
  data.sort((a, b) => a.date.localeCompare(b.date) || a.startTime - b.startTime);
  res.json(data);
});

// 查询单个预约
app.get('/api/bookings/:id', (req, res) => {
  const data = readData();
  const booking = data.find(b => b.id === req.params.id);
  if (!booking) return res.status(404).json({ error: '预约不存在' });
  res.json(booking);
});

// 创建预约
app.post('/api/bookings', (req, res) => {
  const { roomId, date, startTime, endTime, title, organizer, attendees, note } = req.body;

  // 校验
  if (!roomId || !date || startTime == null || endTime == null || !title || !organizer) {
    return res.status(400).json({ error: '缺少必填字段' });
  }
  if (endTime <= startTime) {
    return res.status(400).json({ error: '结束时间必须大于开始时间' });
  }

  // 冲突检测
  const data = readData();
  const conflict = data.some(b =>
    b.roomId === roomId &&
    b.date === date &&
    startTime < b.endTime &&
    endTime > b.startTime
  );
  if (conflict) {
    return res.status(409).json({ error: '该时间段已被预约' });
  }

  const booking = {
    id: genId(),
    roomId,
    date,
    startTime,
    endTime,
    title,
    organizer,
    attendees: attendees || 1,
    note: note || '',
    createdAt: new Date().toISOString()
  };

  data.push(booking);
  writeData(data);
  res.status(201).json(booking);
});

// 更新预约
app.put('/api/bookings/:id', (req, res) => {
  const data = readData();
  const idx = data.findIndex(b => b.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: '预约不存在' });

  const { roomId, date, startTime, endTime, title, organizer, attendees, note } = req.body;

  // 冲突检测（排除自身）
  const conflict = data.some(b =>
    b.id !== req.params.id &&
    b.roomId === (roomId || data[idx].roomId) &&
    b.date === (date || data[idx].date) &&
    (startTime || data[idx].startTime) < b.endTime &&
    (endTime || data[idx].endTime) > b.startTime
  );
  if (conflict) {
    return res.status(409).json({ error: '该时间段已被预约' });
  }

  data[idx] = {
    ...data[idx],
    ...(roomId && { roomId }),
    ...(date && { date }),
    ...(startTime != null && { startTime }),
    ...(endTime != null && { endTime }),
    ...(title && { title }),
    ...(organizer && { organizer }),
    ...(attendees != null && { attendees }),
    ...(note != null && { note }),
    updatedAt: new Date().toISOString()
  };

  writeData(data);
  res.json(data[idx]);
});

// 删除预约
app.delete('/api/bookings/:id', (req, res) => {
  let data = readData();
  const idx = data.findIndex(b => b.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: '预约不存在' });
  const deleted = data.splice(idx, 1)[0];
  writeData(data);
  res.json(deleted);
});

// ========== 启动服务 ==========
app.listen(PORT, () => {
  console.log(`会议室预约系统已启动：`);
  console.log(`  后端服务：http://localhost:${PORT}`);
  console.log(`  前端页面：http://localhost:${PORT}/index.html`);
  console.log(`  数据存储：${DATA_FILE}`);
});
