# 滑雪雪场雪票与教练预约 - API 契约与技术文档

---

## 一、项目目录结构

```
kt-228-1/
├── package.json                          # Monorepo 根配置，npm workspaces
├── docker-compose.yml                    # PostgreSQL 16 + Redis 7 服务编排
├── tsconfig.base.json                    # 共享 TypeScript 配置
├── backend/                              # 后端服务
│   ├── package.json
│   ├── tsconfig.json
│   └── src/
│       ├── index.ts                      # 启动入口
│       ├── app.ts                        # Express 应用配置
│       ├── routes/index.ts               # 路由聚合
│       ├── shared/                       # 共享模块
│       │   ├── config/index.ts           # 环境变量配置
│       │   ├── db/
│       │   │   ├── sequelize.ts          # Sequelize 连接池
│       │   │   └── redis.ts              # Redis + RedisLock 分布式锁
│       │   ├── types/index.ts            # 业务枚举与通用类型
│       │   ├── middleware/
│       │   │   ├── auth.ts               # JWT 认证 + 角色授权
│       │   │   ├── errorHandler.ts       # 统一错误处理
│       │   │   └── validateRequest.ts    # Zod 请求校验
│       │   └── utils/index.ts            # 工具函数
│       └── modules/                      # 业务模块
│           ├── ticket/                   # 雪票模块
│           │   ├── models/
│           │   │   ├── TicketProduct.ts
│           │   │   ├── Ticket.ts
│           │   │   └── TicketRedemption.ts
│           │   ├── schemas.ts
│           │   ├── ticket.service.ts
│           │   ├── ticket.controller.ts
│           │   └── ticket.routes.ts
│           ├── slope/                    # 雪道模块
│           │   ├── models/Slope.ts
│           │   ├── schemas.ts
│           │   ├── slope.service.ts
│           │   ├── slope.controller.ts
│           │   └── slope.routes.ts
│           ├── coach/                    # 教练模块
│           │   ├── models/
│           │   │   ├── Coach.ts
│           │   │   ├── CoachSchedule.ts
│           │   │   └── CourseBooking.ts
│           │   ├── schemas.ts
│           │   ├── coach.service.ts
│           │   ├── coach.controller.ts
│           │   └── coach.routes.ts
│           ├── rental/                   # 租赁模块
│           │   ├── models/
│           │   │   ├── RentalItem.ts
│           │   │   ├── RentalOrder.ts
│           │   │   └── RentalOrderItem.ts
│           │   ├── schemas.ts
│           │   ├── rental.service.ts
│           │   ├── rental.controller.ts
│           │   └── rental.routes.ts
│           ├── member/                   # 会员模块
│           │   ├── models/
│           │   │   ├── Member.ts
│           │   │   └── MemberPointsLog.ts
│           │   ├── schemas.ts
│           │   ├── member.service.ts
│           │   ├── member.controller.ts
│           │   └── member.routes.ts
│           ├── safety/                   # 安全模块
│           │   ├── models/
│           │   │   ├── SafetyAcknowledgement.ts
│           │   │   └── RescueRecord.ts
│           │   ├── safety.service.ts
│           │   ├── safety.controller.ts
│           │   └── safety.routes.ts
│           └── analytics/                # 数据统计模块
│               ├── analytics.service.ts
│               ├── analytics.controller.ts
│               └── analytics.routes.ts
└── frontend/
    ├── visitor/                          # 游客端（端口 5173）
    │   ├── src/
    │   │   ├── api/
    │   │   ├── store/
    │   │   ├── pages/
    │   │   ├── App.tsx
    │   │   └── main.tsx
    │   └── vite.config.ts
    ├── coach/                            # 教练端（端口 5174）
    │   └── src/pages/
    └── admin/                            # 雪场后台（端口 5175）
        └── src/pages/
```

---

## 二、技术架构与一致性保障

### 2.1 分布式锁实现 (`backend/src/shared/db/redis.ts`)

```typescript
export class RedisLock {
  private unlockScript = `
    if redis.call("get", KEYS[1]) == ARGV[1] then
      return redis.call("del", KEYS[1])
    else
      return 0
    end
  `;

  async acquire(ttlMs = 30000): Promise<boolean> {
    const result = await this.redis.set(
      this.lockKey,
      this.lockValue,
      'NX',
      'PX',
      ttlMs,
    );
    return result === 'OK';
  }

  async release(): Promise<void> {
    await this.redis.eval(this.unlockScript, 1, this.lockKey, this.lockValue);
  }
}
```

**为什么使用 Lua 脚本释放锁？**  
保证锁的原子性释放：检查持有者身份 → 删除 两个操作必须是原子的，否则可能误删其他线程持有的锁。

---

### 2.2 雪票核销一致性保障

**问题场景**：同一票码可能被多个闸口同时扫描并发核销，造成重复入场。

**解决方案：三重保障**

```
1. Redis 分布式锁：键 = `ticket_redeem:{ticketCode}`
   └─ 获得锁的线程才能执行核销，其他线程直接返回失败

2. 数据库行级锁：SELECT ... FOR UPDATE
   └─ 事务内锁定 Ticket 行，防止并发更新

3. 状态机校验 + 业务规则
   ├─ status 必须为 'paid'（仅已支付票可核销）
   ├─ entry 类型当日只能核销一次
   ├─ exit/reentry 必须先有 entry 记录
   └─ useDate 必须为当日
```

**核销流程图**：
```
请求到达
   │
   ▼
获取 RedisLock(ticket_redeem:ABC123) ──── 获取失败 ──→ 返回「核销中，请稍后」
   │ 获取成功
   ▼
开启 DB 事务
   │
   ▼
SELECT * FROM tickets WHERE ticketCode = 'ABC123' FOR UPDATE
   │
   ├─ 不存在 → 回滚 → 释放锁 → 返回「票号无效」
   ├─ status !== 'paid' → 回滚 → 释放锁 → 返回「状态异常」
   └─ 当日已 entry 核销过 → 回滚 → 释放锁 → 返回「今日已使用」
   │
   ▼
UPDATE tickets SET status = 'redeemed', redemptionCount = redemptionCount + 1
   │
   ▼
INSERT INTO ticket_redemptions (ticketId, type, gateId) VALUES (...)
   │
   ▼
提交事务
   │
   ▼
释放 Redis 锁
   │
   ▼
返回成功
```

---

### 2.3 租赁库存一致性保障

**问题场景**：热门尺码雪具可能被多个用户同时下单，造成超卖。

**解决方案：每件物品独立锁 + 事务状态检查**

```
锁粒度：每件 RentalItem 独立 Redis 锁
键名 = `rental_item:{itemId}`

原因：
  1. 比全局锁并发度更高（不同物品互不影响）
  2. 比按尺码锁更精确（同尺码不同物品独立）
```

**租赁下单流程**：
```
购物车物品 [item1, item2, item3]
   │
   ▼
顺序获取每件物品的 RedisLock
   │
   └─ 任意一件获取失败 → 释放已获取的所有锁 → 返回「部分物品库存不足」
   │
   ▼
开启 DB 事务
   │
   ▼
逐一 FOR UPDATE 查询每件物品
   │
   ├─ status !== 'available' → 回滚 → 释放所有锁 → 返回「物品状态异常」
   └─ 尺码不匹配 → 回滚 → 释放所有锁 → 返回「尺码不符」
   │
   ▼
UPDATE rental_items SET status = 'rented', lastRentedAt = NOW() WHERE id IN (...)
   │
   ▼
INSERT rental_order + rental_order_items
   │
   ▼
计算押金、租金（按租期）
   │
   ▼
提交事务
   │
   ▼
释放全部 Redis 锁
   │
   ▼
返回订单详情
```

**归还检查流程**：
```
获取订单锁 `rental_order:{orderId}`
   │
   ▼
事务内更新所有关联物品 status = 'available'
   │
   ▼
记录检查结果（损坏检查 → damageFee）
   │
   ▼
更新订单 status = 'returned'
   │
   ▼
结算：退还押金 - 赔偿金额
```

---

### 2.4 雪票配额一致性（防超卖）

```
锁键 = `ticket_quota:{productId}:{date}`

购票时：
  1. 获取对应日期产品的 Redis 锁
  2. 查询当日已售数量 + 本单数量 <= dailyQuota
  3. 通过则扣减配额、创建订单
  4. 释放锁
```

---

## 三、统一响应格式

所有 API 响应统一使用以下格式：

```typescript
interface ApiResponse<T> {
  success: boolean;
  code: number;           // HTTP 状态码
  message: string;
  data: T;
  timestamp: string;      // ISO 时间戳
}

interface PaginatedResponse<T> {
  items: T[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
}
```

**成功示例**：
```json
{
  "success": true,
  "code": 200,
  "message": "OK",
  "data": { ... },
  "timestamp": "2024-12-01T10:30:00.000Z"
}
```

**错误示例**：
```json
{
  "success": false,
  "code": 400,
  "message": "票号无效或已过期",
  "data": null,
  "timestamp": "2024-12-01T10:30:00.000Z"
}
```

---

## 四、API 契约

### 4.1 认证模块

#### POST `/api/auth/register` - 游客注册
```typescript
// Request Body
{
  name: string;
  phone: string;           // 手机号
  password: string;        // 6-20位
  email?: string;
}

// Response: { token, member: Member }
```

#### POST `/api/auth/login` - 登录
```typescript
// Request Body
{
  phone: string;
  password: string;
}

// Response: { token, user: { id, name, role, ... } }
```

---

### 4.2 雪票模块 (Ticket)

#### GET `/api/ticket/products` - 获取雪票产品列表
```
Query: type?: day | night | season, isActive?: boolean
Response: PaginatedResponse<TicketProduct>
```

#### POST `/api/ticket/products` - 创建雪票产品（管理员）
```typescript
// Request Body
{
  name: string;
  type: 'day' | 'night' | 'season';
  description: string;
  basePrice: number;
  dailyQuota: number;
  validFrom: string;     // YYYY-MM-DD
  validTo: string;       // YYYY-MM-DD
  insuranceIncluded: boolean;
  insurancePrice?: number;
  isActive: boolean;
}
```

#### PUT `/api/ticket/products/:id` - 更新雪票产品（管理员）

#### POST `/api/ticket/purchase` - 购买雪票
```typescript
// Request Body
{
  productId: string;
  quantity: number;            // 1-10
  useDate: string;             // YYYY-MM-DD
  holderNames: string[];       // 每张票的持有人姓名
  includeInsurance: boolean;
  emergencyContacts?: Array<{ name: string; phone: string }>;
  payMethod: 'balance' | 'wechat' | 'alipay';
}

// Response: { orderId, tickets: Ticket[], totalAmount, insuranceFee, needPayment }
```

#### GET `/api/ticket/my` - 获取我的雪票
```
Query: status?: pending | paid | redeemed | expired | refunded
```

#### POST `/api/ticket/:id/refund` - 退票

#### POST `/api/ticket/redeem` - 核销雪票（闸口/管理员）
```typescript
// Request Body
{
  ticketCode: string;             // 票券编码
  redemptionType: 'entry' | 'exit' | 'reentry';
  gateId: string;
  gateName?: string;
}

// Response
{
  success: boolean;
  ticket: {
    ticketCode: string;
    holderName: string;
    ticketProductName: string;
    useDate: string;
    status: TicketStatus;
    actualPrice: number;
    insuranceFee?: number;
    insuranceInfo?: { holderName: string; purchasedAt: string };
  };
  redemption?: {
    id: string;
    redemptionType: string;
    gateId: string;
    gateName?: string;
    redeemedAt: string;
  };
  message?: string;
}
```

#### GET `/api/ticket/quota/:productId/:date` - 查询当日剩余配额
```
Response: { productId, date, totalQuota, soldCount, remaining }
```

#### GET `/api/ticket/redemptions` - 核销记录查询（管理员）
```
Query: startDate?, endDate?, gateId?, ticketCode?, page?, pageSize?
```

---

### 4.3 雪道模块 (Slope)

#### GET `/api/slopes` - 雪道列表
```
Query: difficulty?, status?, isOpen?, page?, pageSize?
```

#### POST `/api/slopes` - 新增雪道（管理员）
```typescript
{
  code: string;
  name: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  length: number;          // 米
  elevation: number;       // 海拔差，米
  snowCondition?: string;
  snowDepth?: number;      // cm
  temperature?: number;    // °C
  status: 'open' | 'closed' | 'maintenance' | 'warning';
  warningMessage?: string;
  groomed: boolean;
  hasLift: boolean;
}
```

#### PUT `/api/slopes/:id` - 更新雪道信息（管理员）

#### PUT `/api/slopes/:id/status` - 更新雪道状态（管理员）
```typescript
{
  status: 'open' | 'closed' | 'maintenance' | 'warning';
  warningMessage?: string;
}
```

#### PUT `/api/slopes/:id/condition` - 更新雪况播报（管理员）
```typescript
{
  snowCondition: string;
  snowDepth: number;
  temperature: number;
  groomed?: boolean;
}
```

---

### 4.4 教练模块 (Coach)

#### GET `/api/coaches` - 教练列表
```
Query: level?: L1 | L2 | L3 | L4, specialty?, minRating?, page?, pageSize?
```

#### POST `/api/coaches` - 新增教练（管理员）
```typescript
{
  userId: string;
  name: string;
  level: 'L1' | 'L2' | 'L3' | 'L4';
  specialties: string[];
  hourlyRate: number;
  introduction?: string;
  isActive: boolean;
}
```

#### GET `/api/coaches/:id/schedules` - 教练档期
```
Query: startDate, endDate
```

#### POST `/api/coaches/schedules` - 添加档期（教练/管理员）
```typescript
{
  coachId: string;
  date: string;             // YYYY-MM-DD
  startTime: string;        // HH:mm
  endTime: string;          // HH:mm
  maxBookings?: number;     // 默认 1（私教），团体课可设多个
}
```

#### DELETE `/api/coaches/schedules/:id` - 删除档期

#### GET `/api/coach/bookings` - 教练查看预约
```
Query: status?, dateRange?, page?, pageSize?
```

#### POST `/api/coach/bookings` - 预约教练课程
```typescript
{
  coachId: string;
  scheduleId: string;
  courseType: 'beginner' | 'intermediate' | 'advanced' | 'private';
  studentCount?: number;
  specialRequirements?: string;
}
```

#### PUT `/api/coach/bookings/:id/status` - 更新预约状态
```typescript
{
  status: 'confirmed' | 'completed' | 'cancelled';
  rejectionReason?: string;  // cancelled 时需要
}
```

---

### 4.5 租赁模块 (Rental)

#### GET `/api/rental/items` - 租赁物品库存
```
Query: category?, size?, status?, page?, pageSize?
```

#### POST `/api/rental/items` - 新增雪具（管理员）
```typescript
{
  sku: string;
  name: string;
  category: 'ski' | 'snowboard' | 'boots' | 'helmet' | 'goggles' | 'gloves' | 'clothing';
  size: string;
  sizeLabel: string;
  dailyRate: number;
  depositAmount: number;
  status: 'available' | 'maintenance';
}
```

#### GET `/api/rental/items/available` - 按类别查询可用物品
```
Query: category, sizes[], page?, pageSize?
```

#### POST `/api/rental/orders` - 创建租赁订单
```typescript
{
  itemIds: string[];                // 物品 ID 列表
  rentalStart: string;              // YYYY-MM-DD
  rentalEnd: string;                // YYYY-MM-DD
  customerName?: string;            // 游客姓名
  customerPhone?: string;           // 游客手机号
  payMethod: 'balance' | 'wechat' | 'alipay';
}

// Response
{
  orderId: string;
  orderNo: string;
  items: RentalOrderItem[];
  totalRent: number;
  totalDeposit: number;
  status: 'pending';
}
```

#### GET `/api/rental/orders` - 我的租赁订单
```
Query: status?, page?, pageSize?
```

#### POST `/api/rental/orders/:id/pickup` - 确认取件（管理员）

#### POST `/api/rental/orders/:id/return` - 确认归还（管理员）
```typescript
{
  itemReturned: Array<{
    orderItemId: string;
    condition: 'good' | 'damaged' | 'missing';
    damageDescription?: string;
    damageFee?: number;
  }>;
  lateDays?: number;
  lateFee?: number;
}
```

---

### 4.6 会员模块 (Member)

#### GET `/api/member/profile` - 获取个人信息
```
Response: Member
```

#### PUT `/api/member/profile` - 更新个人信息
```typescript
{
  name?: string;
  email?: string;
  avatar?: string;
}
```

#### POST `/api/member/emergency-contact` - 设置紧急联系人
```typescript
{
  name: string;
  phone: string;
  relation: string;
}
```

#### GET `/api/member/points` - 积分记录
```
Query: page?, pageSize?
```

#### POST `/api/member/recharge` - 会员储值
```typescript
{
  amount: number;              // 充值金额
  payMethod: 'wechat' | 'alipay';
}
```

#### GET `/api/member/records` - 滑雪记录
```
Query: startDate?, endDate?, page?, pageSize?
```

#### GET `/api/member/badges` - 获取等级徽章
```
Response: MemberLevel[]  // 当前等级及已解锁徽章
```

---

### 4.7 安全模块 (Safety)

#### GET `/api/safety/guidelines` - 获取滑雪须知

#### POST `/api/safety/acknowledge` - 确认滑雪须知
```typescript
{
  memberId: string;
  acknowledged: boolean;
}
```

#### GET `/api/safety/rescues` - 救援记录（管理员）
```
Query: memberId?, status?, dateRange?, page?, pageSize?
```

#### POST `/api/safety/rescues` - 创建救援记录（管理员）
```typescript
{
  memberId?: string;          // 关联会员
  reporterName: string;
  reporterPhone: string;
  location: string;           // 事发雪道/位置
  description: string;        // 事故描述
  severity: 'minor' | 'moderate' | 'severe' | 'critical';
  status: 'pending' | 'in_progress' | 'completed';
  involvedMembers?: string[]; // 涉及的其他会员
}
```

---

### 4.8 数据统计模块 (Analytics)

#### GET `/api/analytics/dashboard` - 仪表盘数据
```typescript
Response: {
  // 今日概览
  todayTickets: number;        // 今日售票数
  todayRevenue: number;        // 今日收入
  todayVisitors: number;       // 今日入园
  todayBookings: number;       // 今日课程预约
  todayRentals: number;        // 今日租赁订单
  newMembers: number;          // 新增会员

  // 近7日售票趋势
  ticketTrend: Array<{ date: string; count: number; revenue: number }>;

  // 收入构成
  revenueBreakdown: {
    ticket: number;            // 雪票收入
    rental: number;            // 租赁收入
    coach: number;             // 教练收入
    total: number;
  };

  // 雪道热度
  slopeHeatmap: Array<{ slopeId: string; slopeName: string; visits: number; heat: number }>;
}
```

#### GET `/api/analytics/coaches/utilization` - 教练利用率
```typescript
// Query: startDate?, endDate?
Response: Array<{
  coachId: string;
  coachName: string;
  level: string;
  totalSlots: number;
  bookedSlots: number;
  utilizationRate: number;     // 0-100
  revenue: number;
}>
```

#### GET `/api/analytics/tickets/trend` - 售票趋势分析
```
Query: startDate?, endDate?, granularity? (day | week | month)
```

#### GET `/api/analytics/slopes/heat` - 雪道热度排行

---

## 五、角色权限矩阵

| 接口 | 游客 (visitor) | 教练 (coach) | 管理员 (admin) | 超级管理员 (super_admin) |
|---|:---:|:---:|:---:|:---:|
| 购票、租赁、预约 | ✅ | ✅ | | |
| 查看我的雪票/订单 | ✅ | ✅ | | |
| 查看教练自己的课程 | | ✅ | ✅ | ✅ |
| 管理教练档期 | | ✅ | ✅ | ✅ |
| 雪票核销 | | | ✅ | ✅ |
| 雪道状态管理 | | | ✅ | ✅ |
| 租赁物品管理 | | | ✅ | ✅ |
| 雪票产品管理 | | | ✅ | ✅ |
| 会员管理 | | | ✅ | ✅ |
| 数据统计看板 | | | ✅ | ✅ |
| 管理员账号管理 | | | | ✅ |
| 救援记录创建 | | | ✅ | ✅ |

---

## 六、业务枚举

### TicketStatus
| 值 | 含义 |
|---|---|
| `pending` | 待支付 |
| `paid` | 已支付，可核销 |
| `redeemed` | 已核销 |
| `expired` | 已过期 |
| `refunded` | 已退票 |

### SlopeDifficulty
| 值 | 含义 |
|---|---|
| `beginner` | 初级（绿道） |
| `intermediate` | 中级（蓝道） |
| `advanced` | 高级（红道） |
| `expert` | 专家（黑道） |

### CoachLevel
| 值 | 含义 |
|---|---|
| `L1` | 初级教练 |
| `L2` | 中级教练 |
| `L3` | 高级教练 |
| `L4` | 专家教练 |

### MemberLevel
| 等级 | 累计积分 |
|---|---|
| `bronze` (青铜) | 0 - 999 |
| `silver` (白银) | 1,000 - 4,999 |
| `gold` (黄金) | 5,000 - 19,999 |
| `platinum` (铂金) | 20,000 - 49,999 |
| `diamond` (钻石) | ≥ 50,000 |

---

## 七、启动脚本

```bash
# 1. 启动基础设施（PostgreSQL + Redis）
docker-compose up -d

# 2. 安装所有依赖（Monorepo 根目录）
npm install

# 3. 启动开发模式（后端 + 三个前端）
npm run dev
# 或分别启动：
npm run dev:backend     # 后端端口 3000
npm run dev:visitor     # 游客端  http://localhost:5173
npm run dev:coach       # 教练端  http://localhost:5174
npm run dev:admin       # 雪场后台 http://localhost:5175
```

---

## 八、核心设计亮点

1. **模块解耦**：每个业务模块独立目录（models/schemas/service/controller/routes），互不依赖，便于扩展
2. **一致性保障**：Redis 分布式锁 + DB 行级锁 + 状态机校验，解决核销、租赁、购票的并发问题
3. **三端分离**：游客端/教练端/后台各自独立部署，使用各自端口，互不影响
4. **统一中间件**：JWT 认证、Zod 参数校验、错误处理统一沉淀在 shared 层
5. **幂等性设计**：核销接口通过 Redis 锁 + 唯一约束保证同票不会被重复核销
6. **库存精确控制**：租赁模块按单件物品粒度加锁，既防止超卖又不影响并发
