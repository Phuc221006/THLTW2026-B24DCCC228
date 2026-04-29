
import { useState } from 'react';
import { Card, Row, Col, Button, Drawer, Form, Input, Select, DatePicker, Progress, Tag, Popconfirm, Segmented } from 'antd';
import dayjs from 'dayjs';

const { Option } = Select;

const goalTypes = [
  { label: 'Giảm cân', value: 'Giảm cân', color: 'blue' },
  { label: 'Tăng cơ', value: 'Tăng cơ', color: 'green' },
  { label: 'Cải thiện sức bền', value: 'Cải thiện sức bền', color: 'orange' },
  { label: 'Khác', value: 'Khác', color: 'purple' },
];

const statusOptions = [
  { label: 'Đang thực hiện', value: 'doing', color: 'blue' },
  { label: 'Đã đạt', value: 'done', color: 'green' },
  { label: 'Đã huỷ', value: 'cancel', color: 'red' },
];

const initialData = [
  { id: 1, name: 'Giảm 3kg', type: 'Giảm cân', value: '3kg', current: '1kg', deadline: '2026-05-31', status: 'doing', progress: 33 },
  { id: 2, name: 'Tăng cơ tay', type: 'Tăng cơ', value: '2cm', current: '1cm', deadline: '2026-06-15', status: 'doing', progress: 50 },
  { id: 3, name: 'Chạy 5km liên tục', type: 'Cải thiện sức bền', value: '5km', current: '3km', deadline: '2026-05-20', status: 'doing', progress: 60 },
];

const GoalManagement = () => {
  const [data, setData] = useState(initialData);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [form] = Form.useForm();
  const [filter, setFilter] = useState<string | number>('all');

  const filteredData = filter === 'all' ? data : data.filter(item => item.status === filter);

  const handleAdd = () => {
    form.validateFields().then(values => {
      const newItem = {
        id: Date.now(),
        ...values,
        deadline: values.deadline.format('YYYY-MM-DD'),
        status: 'doing',
        progress: 0,
        current: '',
      };
      setData([newItem, ...data]);
      setDrawerOpen(false);
      form.resetFields();
    });
  };

  const handleDelete = (id: number) => {
    setData(data.filter(item => item.id !== id));
  };

  return (
    <div>
      <Row justify="space-between" align="middle" style={{ marginBottom: 16 }}>
        <Col>
          <Segmented
            options={[
              { label: 'Tất cả', value: 'all' },
              ...statusOptions.map(opt => ({ label: opt.label, value: opt.value }))
            ]}
            value={filter}
            onChange={setFilter}
          />
        </Col>
        <Col>
          <Button type="primary" onClick={() => setDrawerOpen(true)}>Thêm mục tiêu</Button>
        </Col>
      </Row>
      <Row gutter={[16, 16]}>
        {filteredData.map(goal => (
          <Col xs={24} sm={12} md={8} key={goal.id}>
            <Card
              title={goal.name}
              extra={
                <Popconfirm title="Xác nhận xoá mục tiêu này?" onConfirm={() => handleDelete(goal.id)} okText="Xoá" cancelText="Huỷ">
                  <Button danger size="small">Xoá</Button>
                </Popconfirm>
              }
            >
              <div style={{ marginBottom: 8 }}>
                <Tag color={goalTypes.find(t => t.value === goal.type)?.color || 'blue'}>{goal.type}</Tag>
                <Tag color={statusOptions.find(s => s.value === goal.status)?.color || 'blue'}>{statusOptions.find(s => s.value === goal.status)?.label}</Tag>
              </div>
              <div>Giá trị mục tiêu: <b>{goal.value}</b></div>
              <div>Giá trị hiện tại: <b>{goal.current || '0'}</b></div>
              <div>Deadline: <b>{dayjs(goal.deadline).format('DD/MM/YYYY')}</b></div>
              <div style={{ margin: '8px 0' }}>
                <Progress percent={goal.progress} status={goal.status === 'done' ? 'success' : goal.status === 'cancel' ? 'exception' : 'active'} />
              </div>
            </Card>
          </Col>
        ))}
      </Row>

      <Drawer
        title="Thêm mục tiêu mới"
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        width={400}
        footer={
          <div style={{ textAlign: 'right' }}>
            <Button onClick={() => setDrawerOpen(false)} style={{ marginRight: 8 }}>Huỷ</Button>
            <Button type="primary" onClick={handleAdd}>Thêm</Button>
          </div>
        }
      >
        <Form form={form} layout="vertical">
          <Form.Item name="name" label="Tên mục tiêu" rules={[{ required: true, message: 'Nhập tên mục tiêu' }]}> 
            <Input />
          </Form.Item>
          <Form.Item name="type" label="Loại mục tiêu" rules={[{ required: true, message: 'Chọn loại mục tiêu' }]}> 
            <Select>
              {goalTypes.map(opt => <Option key={opt.value} value={opt.value}>{opt.label}</Option>)}
            </Select>
          </Form.Item>
          <Form.Item name="value" label="Giá trị mục tiêu" rules={[{ required: true, message: 'Nhập giá trị mục tiêu' }]}> 
            <Input />
          </Form.Item>
          <Form.Item name="deadline" label="Deadline" rules={[{ required: true, message: 'Chọn deadline' }]}> 
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>
        </Form>
      </Drawer>
    </div>
  );
};

export default GoalManagement;
