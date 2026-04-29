
import { Card, Row, Col, Statistic, Progress, Timeline, List, Tag } from 'antd';
import { TrophyOutlined, FireOutlined, CalendarOutlined, CheckCircleOutlined } from '@ant-design/icons';
import LineChart from '@/components/Chart/LineChart';

// Mock data cho biểu đồ cân nặng (lấy từ HealthLog)
const weightData = [
  { date: '2026-03-01', weight: 63 },
  { date: '2026-03-08', weight: 62.5 },
  { date: '2026-03-15', weight: 62 },
  { date: '2026-03-22', weight: 61.5 },
  { date: '2026-03-29', weight: 61 },
  { date: '2026-04-05', weight: 60.5 },
  { date: '2026-04-12', weight: 60.5 },
  { date: '2026-04-19', weight: 60 },
  { date: '2026-04-26', weight: 60 },
  { date: '2026-04-28', weight: 60 },
];

const stats = {
  totalSessions: 18,
  totalCalories: 5400,
  streak: 7,
  goalCompleted: 3,
};

const weeklySessions = [2, 3, 4, 3, 2, 2, 2];
const weeklyLabels = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

const timelineData = [
  { time: '2026-04-28', type: 'Cardio', calories: 350, status: 'Hoàn thành' },
  { time: '2026-04-27', type: 'Strength', calories: 400, status: 'Hoàn thành' },
  { time: '2026-04-26', type: 'Yoga', calories: 200, status: 'Hoàn thành' },
  { time: '2026-04-25', type: 'HIIT', calories: 500, status: 'Hoàn thành' },
  { time: '2026-04-24', type: 'Cardio', calories: 300, status: 'Hoàn thành' },
];

const recentSessions = [
  { date: '2026-04-28', type: 'Cardio', duration: 45, calories: 350, status: 'Hoàn thành' },
  { date: '2026-04-27', type: 'Strength', duration: 60, calories: 400, status: 'Hoàn thành' },
  { date: '2026-04-26', type: 'Yoga', duration: 30, calories: 200, status: 'Hoàn thành' },
  { date: '2026-04-25', type: 'HIIT', duration: 40, calories: 500, status: 'Hoàn thành' },
  { date: '2026-04-24', type: 'Cardio', duration: 35, calories: 300, status: 'Hoàn thành' },
];

const Dashboard = () => {
  // Chuẩn bị dữ liệu cho biểu đồ cân nặng
  const weightChartData = {
    title: 'Cân nặng theo thời gian',
    xAxis: weightData.map(d => d.date.slice(5)),
    yAxis: [weightData.map(d => d.weight)],
    yLabel: ['Cân nặng (kg)'],
    height: 250,
    type: 'area' as const,
    colors: ['#1890ff'],
  };

  return (
    <div>
      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col span={6}>
          <Card>
            <Statistic title="Tổng buổi tập" value={stats.totalSessions} prefix={<CalendarOutlined />} />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic title="Tổng calo đã đốt" value={stats.totalCalories} suffix="kcal" prefix={<FireOutlined />} />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic title="Số ngày tập liên tiếp" value={stats.streak} prefix={<TrophyOutlined />} />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic title="Mục tiêu hoàn thành" value={stats.goalCompleted} suffix="/ 5" prefix={<CheckCircleOutlined />} />
            <Progress percent={60} size="small" status="active" style={{ marginTop: 8 }} />
          </Card>
        </Col>
      </Row>

      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col span={12}>
          <Card title="Biểu đồ số buổi tập theo tuần">
            <div style={{ display: 'flex', alignItems: 'flex-end', height: 120 }}>
              {weeklySessions.map((val, idx) => (
                <div key={idx} style={{ flex: 1, textAlign: 'center' }}>
                  <div style={{ background: '#1890ff', height: val * 20, margin: '0 8px', borderRadius: 4 }} />
                  <div>{weeklyLabels[idx]}</div>
                  <div style={{ fontSize: 12 }}>{val} buổi</div>
                </div>
              ))}
            </div>
          </Card>
        </Col>
        <Col span={12}>
          <Card title="Timeline 5 buổi tập gần nhất">
            <Timeline>
              {timelineData.map((item, idx) => (
                <Timeline.Item key={idx} color="green">
                  <div>
                    <b>{item.time}</b> - {item.type} - <Tag color="blue">{item.calories} kcal</Tag> <Tag color="success">{item.status}</Tag>
                  </div>
                </Timeline.Item>
              ))}
            </Timeline>
          </Card>
        </Col>
      </Row>

      <Card title="Biểu đồ cân nặng theo thời gian" style={{ marginBottom: 24 }}>
        <LineChart {...weightChartData} />
      </Card>

      <Card title="Danh sách 5 buổi tập gần nhất" style={{ marginBottom: 24 }}>
        <List
          dataSource={recentSessions}
          renderItem={item => (
            <List.Item>
              <div style={{ width: '100%' }}>
                <Row>
                  <Col span={4}><b>{item.date}</b></Col>
                  <Col span={4}>{item.type}</Col>
                  <Col span={4}>{item.duration} phút</Col>
                  <Col span={4}><Tag color="blue">{item.calories} kcal</Tag></Col>
                  <Col span={4}><Tag color="success">{item.status}</Tag></Col>
                </Row>
              </div>
            </List.Item>
          )}
        />
      </Card>
    </div>
  );
};

export default Dashboard;
