
import React, { useState } from 'react';
import { Table, Button, Modal, Form, Input, Select, DatePicker, InputNumber, Tag, Popconfirm, Row, Col } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';

const { Option } = Select;
const { RangePicker } = DatePicker;

const initialData = [
  { id: 1, date: '2026-04-28', name: 'Chạy bộ', type: 'Cardio', duration: 45, calories: 350, note: '', status: 'Hoàn thành' },
  { id: 2, date: '2026-04-27', name: 'Tập tạ', type: 'Strength', duration: 60, calories: 400, note: '', status: 'Hoàn thành' },
  { id: 3, date: '2026-04-26', name: 'Yoga sáng', type: 'Yoga', duration: 30, calories: 200, note: '', status: 'Hoàn thành' },
  { id: 4, date: '2026-04-25', name: 'HIIT', type: 'HIIT', duration: 40, calories: 500, note: '', status: 'Hoàn thành' },
  { id: 5, date: '2026-04-24', name: 'Đạp xe', type: 'Cardio', duration: 35, calories: 300, note: '', status: 'Hoàn thành' },
];

const typeOptions = [
  { label: 'Cardio', value: 'Cardio' },
  { label: 'Strength', value: 'Strength' },
  { label: 'Yoga', value: 'Yoga' },
  { label: 'HIIT', value: 'HIIT' },
  { label: 'Other', value: 'Other' },
];

const WorkoutLog = () => {
  const [data, setData] = useState(initialData);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState(undefined);
  const [dateRange, setDateRange] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [form] = Form.useForm();

  const filteredData = data.filter(item => {
    const matchName = item.name.toLowerCase().includes(search.toLowerCase());
    const matchType = typeFilter ? item.type === typeFilter : true;
    const matchDate = dateRange.length === 2
      ? dayjs(item.date).isBetween(dateRange[0], dateRange[1], null, '[]')
      : true;
    return matchName && matchType && matchDate;
  });

  const handleAdd = () => {
    form.validateFields().then(values => {
      const newItem = {
        id: Date.now(),
        ...values,
        date: values.date.format('YYYY-MM-DD'),
        status: 'Hoàn thành',
      };
      setData([newItem, ...data]);
      setModalOpen(false);
      form.resetFields();
    });
  };

  const handleDelete = (id) => {
    setData(data.filter(item => item.id !== id));
  };

  const columns = [
    { title: 'Ngày', dataIndex: 'date', key: 'date', render: d => dayjs(d).format('DD/MM/YYYY') },
    { title: 'Tên bài tập', dataIndex: 'name', key: 'name' },
    { title: 'Loại', dataIndex: 'type', key: 'type', render: t => <Tag color="blue">{t}</Tag> },
    { title: 'Thời lượng (phút)', dataIndex: 'duration', key: 'duration' },
    { title: 'Calo đốt', dataIndex: 'calories', key: 'calories', render: c => <Tag color="red">{c} kcal</Tag> },
    { title: 'Ghi chú', dataIndex: 'note', key: 'note' },
    { title: 'Trạng thái', dataIndex: 'status', key: 'status', render: s => <Tag color="success">{s}</Tag> },
    {
      title: 'Thao tác',
      key: 'action',
      render: (_, record) => (
        <Popconfirm title="Xác nhận xoá buổi tập này?" onConfirm={() => handleDelete(record.id)} okText="Xoá" cancelText="Huỷ">
          <Button danger size="small">Xoá</Button>
        </Popconfirm>
      ),
    },
  ];

  return (
    <div>
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={6}>
          <Input placeholder="Tìm kiếm tên bài tập" value={search} onChange={e => setSearch(e.target.value)} allowClear />
        </Col>
        <Col span={6}>
          <Select
            placeholder="Lọc theo loại"
            value={typeFilter}
            onChange={setTypeFilter}
            allowClear
            style={{ width: '100%' }}
          >
            {typeOptions.map(opt => <Option key={opt.value} value={opt.value}>{opt.label}</Option>)}
          </Select>
        </Col>
        <Col span={8}>
          <RangePicker
            value={dateRange}
            onChange={setDateRange}
            style={{ width: '100%' }}
            allowClear
          />
        </Col>
        <Col span={4} style={{ textAlign: 'right' }}>
          <Button type="primary" icon={<PlusOutlined />} onClick={() => setModalOpen(true)}>
            Thêm buổi tập
          </Button>
        </Col>
      </Row>

      <Table columns={columns} dataSource={filteredData} rowKey="id" pagination={{ pageSize: 5 }} />

      <Modal
        title="Thêm buổi tập mới"
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        onOk={handleAdd}
        okText="Thêm"
        cancelText="Huỷ"
      >
        <Form form={form} layout="vertical">
          <Form.Item name="date" label="Ngày tập" rules={[{ required: true, message: 'Chọn ngày tập' }]}> 
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="name" label="Tên bài tập" rules={[{ required: true, message: 'Nhập tên bài tập' }]}> 
            <Input />
          </Form.Item>
          <Form.Item name="type" label="Loại bài tập" rules={[{ required: true, message: 'Chọn loại bài tập' }]}> 
            <Select>
              {typeOptions.map(opt => <Option key={opt.value} value={opt.value}>{opt.label}</Option>)}
            </Select>
          </Form.Item>
          <Form.Item name="duration" label="Thời lượng (phút)" rules={[{ required: true, message: 'Nhập thời lượng' }]}> 
            <InputNumber min={1} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="calories" label="Calo đốt" rules={[{ required: true, message: 'Nhập calo' }]}> 
            <InputNumber min={1} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="note" label="Ghi chú"> 
            <Input />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default WorkoutLog;
