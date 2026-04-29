
import React, { useState } from 'react';
import { Table, Button, Modal, Form, InputNumber, DatePicker, Tag, Popconfirm, Row, Col } from 'antd';
import dayjs from 'dayjs';

const bmiTag = (bmi) => {
  if (bmi < 18.5) return <Tag color="blue">Thiếu cân</Tag>;
  if (bmi < 25) return <Tag color="green">Bình thường</Tag>;
  if (bmi < 30) return <Tag color="gold">Thừa cân</Tag>;
  return <Tag color="red">Béo phì</Tag>;
};

const initialData = [
  { id: 1, date: '2026-04-28', weight: 60, height: 1.7, bmi: 20.8, heartRate: 72, sleep: 7, note: '' },
  { id: 2, date: '2026-04-21', weight: 61, height: 1.7, bmi: 21.1, heartRate: 70, sleep: 7.5, note: '' },
  { id: 3, date: '2026-04-14', weight: 60.5, height: 1.7, bmi: 20.9, heartRate: 74, sleep: 6.5, note: '' },
];

const HealthLog = () => {
  const [data, setData] = useState(initialData);
  const [modalOpen, setModalOpen] = useState(false);
  const [form] = Form.useForm();

  const handleAdd = () => {
    form.validateFields().then(values => {
      const bmi = values.weight / (values.height * values.height);
      const newItem = {
        id: Date.now(),
        ...values,
        date: values.date.format('YYYY-MM-DD'),
        bmi: Math.round(bmi * 10) / 10,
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
    { title: 'Cân nặng (kg)', dataIndex: 'weight', key: 'weight' },
    { title: 'Chiều cao (m)', dataIndex: 'height', key: 'height' },
    { title: 'BMI', dataIndex: 'bmi', key: 'bmi', render: bmi => <>{bmi} {bmiTag(bmi)}</> },
    { title: 'Nhịp tim (bpm)', dataIndex: 'heartRate', key: 'heartRate' },
    { title: 'Giờ ngủ', dataIndex: 'sleep', key: 'sleep', render: s => `${s}h` },
    { title: 'Ghi chú', dataIndex: 'note', key: 'note' },
    {
      title: 'Thao tác',
      key: 'action',
      render: (_, record) => (
        <Popconfirm title="Xác nhận xoá chỉ số này?" onConfirm={() => handleDelete(record.id)} okText="Xoá" cancelText="Huỷ">
          <Button danger size="small">Xoá</Button>
        </Popconfirm>
      ),
    },
  ];

  return (
    <div>
      <Row justify="end" style={{ marginBottom: 16 }}>
        <Col>
          <Button type="primary" onClick={() => setModalOpen(true)}>Thêm chỉ số sức khỏe</Button>
        </Col>
      </Row>
      <Table columns={columns} dataSource={data} rowKey="id" pagination={{ pageSize: 5 }} />

      <Modal
        title="Thêm chỉ số sức khỏe"
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        onOk={handleAdd}
        okText="Thêm"
        cancelText="Huỷ"
      >
        <Form form={form} layout="vertical">
          <Form.Item name="date" label="Ngày" rules={[{ required: true, message: 'Chọn ngày' }]}> 
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="weight" label="Cân nặng (kg)" rules={[{ required: true, message: 'Nhập cân nặng' }]}> 
            <InputNumber min={1} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="height" label="Chiều cao (m)" rules={[{ required: true, message: 'Nhập chiều cao' }]}> 
            <InputNumber min={1} max={2.5} step={0.01} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="heartRate" label="Nhịp tim (bpm)" rules={[{ required: true, message: 'Nhập nhịp tim' }]}> 
            <InputNumber min={30} max={200} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="sleep" label="Giờ ngủ" rules={[{ required: true, message: 'Nhập số giờ ngủ' }]}> 
            <InputNumber min={0} max={24} step={0.5} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="note" label="Ghi chú"> 
            <InputNumber style={{ width: '100%' }} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default HealthLog;
