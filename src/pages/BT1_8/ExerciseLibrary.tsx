import React, { useState } from 'react';
import { Card, Row, Col, Input, Segmented, Tag, Button, Modal, Form, InputNumber, Select, Popconfirm, Empty } from 'antd';
import { PlusOutlined, InfoCircleOutlined } from '@ant-design/icons';

const { Option } = Select;

const muscleGroups = [
  { label: 'Tất cả', value: 'all' },
  { label: 'Ngực', value: 'Ngực' },
  { label: 'Lưng', value: 'Lưng' },
  { label: 'Chân', value: 'Chân' },
  { label: 'Tay', value: 'Tay' },
  { label: 'Bụng', value: 'Bụng' },
  { label: 'Toàn thân', value: 'Toàn thân' },
];

const levels = [
  { label: 'Dễ', value: 'Dễ', color: 'green' },
  { label: 'Trung bình', value: 'Trung bình', color: 'orange' },
  { label: 'Khó', value: 'Khó', color: 'red' },
];

const initialData = [
  { id: 1, name: 'Hít đất', muscle: 'Ngực', level: 'Trung bình', duration: 15, calories: 150, description: 'Bài tập cơ ngực cơ bản, thực hiện với tư thế chống đẩy.' },
  { id: 2, name: 'Kéo xà', muscle: 'Lưng', level: 'Trung bình', duration: 20, calories: 180, description: 'Bài tập cơ lưng trên và xô, sử dụng thanh xà.' },
  { id: 3, name: 'Ngồi xổm', muscle: 'Chân', level: 'Dễ', duration: 15, calories: 200, description: 'Bài tập cơ đùi trước và mông, tư thế squat cơ bản.' },
  { id: 4, name: 'Plank', muscle: 'Bụng', level: 'Trung bình', duration: 5, calories: 80, description: 'Bài tập cơ bụng isometrics, giữ tư thế trong thời gian ngắn.' },
  { id: 5, name: 'Chạy bộ', muscle: 'Toàn thân', level: 'Dễ', duration: 30, calories: 350, description: 'Bài tập cardio giúp đốt calo và tăng sức bền.' },
  { id: 6, name: 'Burpee', muscle: 'Toàn thân', level: 'Khó', duration: 10, calories: 150, description: 'Bài tập HIIT kết hợp squat, chống đẩy và nhảy.' },
  { id: 7, name: 'Đẩy tạ vai', muscle: 'Tay', level: 'Trung bình', duration: 15, calories: 120, description: 'Bài tập cơ vai và tay trước, sử dụng tạ đơn.' },
  { id: 8, name: 'Gập bụng', muscle: 'Bụng', level: 'Dễ', duration: 10, calories: 100, description: 'Bài tập cơ bụng traditional crunch, tập trung vào cơ bụng dưới.' },
];

const ExerciseLibrary = () => {
  const [data, setData] = useState(initialData);
  const [search, setSearch] = useState('');
  const [muscleFilter, setMuscleFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [selectedExercise, setSelectedExercise] = useState(null);
  const [form] = Form.useForm();

  const filteredData = data.filter(item => {
    const matchName = item.name.toLowerCase().includes(search.toLowerCase());
    const matchMuscle = muscleFilter === 'all' || item.muscle === muscleFilter;
    return matchName && matchMuscle;
  });

  const handleAdd = () => {
    form.validateFields().then(values => {
      const newItem = { id: Date.now(), ...values };
      setData([newItem, ...data]);
      setModalOpen(false);
      form.resetFields();
    });
  };

  const handleDelete = (id) => {
    setData(data.filter(item => item.id !== id));
  };

  const showDetail = (exercise) => {
    setSelectedExercise(exercise);
    setDetailOpen(true);
  };

  return (
    <div>
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col xs={24} sm={12} md={8}>
          <Input placeholder="Tìm kiếm bài tập" value={search} onChange={e => setSearch(e.target.value)} allowClear />
        </Col>
        <Col xs={24} sm={12} md={16} style={{ marginTop: 8 }}>
          <Segmented options={muscleGroups} value={muscleFilter} onChange={setMuscleFilter} />
        </Col>
      </Row>

      <Row justify="end" style={{ marginBottom: 16 }}>
        <Col>
          <Button type="primary" icon={<PlusOutlined />} onClick={() => setModalOpen(true)}>Thêm bài tập</Button>
        </Col>
      </Row>

      {filteredData.length === 0 ? (
        <Empty description="Không tìm thấy bài tập nào" />
      ) : (
        <Row gutter={[16, 16]}>
          {filteredData.map(exercise => (
            <Col xs={24} sm={12} md={8} lg={6} key={exercise.id}>
              <Card
                hoverable
                title={exercise.name}
                extra={
                  <Popconfirm title="Xác nhận xoá bài tập này?" onConfirm={() => handleDelete(exercise.id)} okText="Xoá" cancelText="Huỷ">
                    <Button danger size="small">Xoá</Button>
                  </Popconfirm>
                }
                actions={[
                  <Button key="detail" size="small" icon={<InfoCircleOutlined />} onClick={() => showDetail(exercise)}>Chi tiết</Button>,
                ]}
              >
                <div style={{ marginBottom: 8 }}>
                  <Tag color="blue">{exercise.muscle}</Tag>
                  <Tag color={levels.find(l => l.value === exercise.level)?.color || 'blue'}>{exercise.level}</Tag>
                </div>
                <div>⏱ Thời gian: {exercise.duration} phút</div>
                <div>🔥 Calo: {exercise.calories} kcal</div>
              </Card>
            </Col>
          ))}
        </Row>
      )}

      <Modal
        title="Thêm bài tập mới"
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        onOk={handleAdd}
        okText="Thêm"
        cancelText="Huỷ"
      >
        <Form form={form} layout="vertical">
          <Form.Item name="name" label="Tên bài tập" rules={[{ required: true, message: 'Nhập tên bài tập' }]}> 
            <Input />
          </Form.Item>
          <Form.Item name="muscle" label="Nhóm cơ" rules={[{ required: true, message: 'Chọn nhóm cơ' }]}> 
            <Select>
              {muscleGroups.slice(1).map(opt => <Option key={opt.value} value={opt.value}>{opt.label}</Option>)}
            </Select>
          </Form.Item>
          <Form.Item name="level" label="Mức độ" rules={[{ required: true, message: 'Chọn mức độ' }]}> 
            <Select>
              {levels.map(opt => <Option key={opt.value} value={opt.value}>{opt.label}</Option>)}
            </Select>
          </Form.Item>
          <Form.Item name="duration" label="Thời gian (phút)" rules={[{ required: true, message: 'Nhập thời gian' }]}> 
            <InputNumber min={1} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="calories" label="Calo đốt" rules={[{ required: true, message: 'Nhập calo' }]}> 
            <InputNumber min={1} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="description" label="Mô tả"> 
            <Input.TextArea rows={3} />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title={selectedExercise?.name}
        open={detailOpen}
        onCancel={() => setDetailOpen(false)}
        footer={null}
      >
        {selectedExercise && (
          <div>
            <p><b>Nhóm cơ:</b> <Tag color="blue">{selectedExercise.muscle}</Tag></p>
            <p><b>Mức độ:</b> <Tag color={levels.find(l => l.value === selectedExercise.level)?.color || 'blue'}>{selectedExercise.level}</Tag></p>
            <p><b>Thời gian:</b> {selectedExercise.duration} phút</p>
            <p><b>Calo đốt:</b> {selectedExercise.calories} kcal</p>
            <p><b>Mô tả:</b> {selectedExercise.description}</p>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default ExerciseLibrary;
