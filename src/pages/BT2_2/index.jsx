// src/pages/BT2_2/index.jsx
import React, { useState } from 'react';
import {
  Tabs,
  Table,
  Button,
  Modal,
  Form,
  Input,
  InputNumber,
  Select,
  message,
  Checkbox,
  Row,
  Col,
  Space,
  Typography,
} from 'antd';

const { TabPane } = Tabs;
const { Title } = Typography;

const difficulties = ['Dễ', 'Trung bình', 'Khó', 'Rất khó'];

const BT2Page = () => {
  const [knowledgeCategories, setKnowledgeCategories] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [exams, setExams] = useState([]);

  // filters for question search
  const [questionFilter, setQuestionFilter] = useState({
    subject: undefined,
    difficulty: undefined,
    category: undefined,
  });

  const [modalVisible, setModalVisible] = useState(false);
  const [modalType, setModalType] = useState(''); // 'knowledge','subject','question'
  const [editingRecord, setEditingRecord] = useState(null);

  const [examForm] = Form.useForm();
  const [questionForm] = Form.useForm();
  const [subjectForm] = Form.useForm();
  const [knowledgeForm] = Form.useForm();

  const openModal = (type, record = null) => {
    setModalType(type);
    setEditingRecord(record);
    if (record) {
      if (type === 'knowledge') knowledgeForm.setFieldsValue(record);
      if (type === 'subject') subjectForm.setFieldsValue(record);
      if (type === 'question') questionForm.setFieldsValue(record);
    } else {
      knowledgeForm.resetFields();
      subjectForm.resetFields();
      questionForm.resetFields();
    }
    setModalVisible(true);
  };

  const closeModal = () => {
    setModalVisible(false);
    setEditingRecord(null);
  };

  const saveKnowledge = (values) => {
    if (editingRecord) {
      setKnowledgeCategories((prev) =>
        prev.map((k) => (k.id === editingRecord.id ? { ...k, ...values } : k))
      );
      message.success('Cập nhật khối kiến thức thành công');
    } else {
      setKnowledgeCategories((prev) => [
        ...prev,
        { id: Date.now(), ...values },
      ]);
      message.success('Thêm khối kiến thức thành công');
    }
    closeModal();
  };

  const saveSubject = (values) => {
    if (editingRecord) {
      setSubjects((prev) =>
        prev.map((s) => (s.id === editingRecord.id ? { ...s, ...values } : s))
      );
      message.success('Cập nhật môn học thành công');
    } else {
      setSubjects((prev) => [
        ...prev,
        { id: Date.now(), ...values },
      ]);
      message.success('Thêm môn học thành công');
    }
    closeModal();
  };

  const saveQuestion = (values) => {
    if (editingRecord) {
      setQuestions((prev) =>
        prev.map((q) => (q.id === editingRecord.id ? { ...q, ...values } : q))
      );
      message.success('Cập nhật câu hỏi thành công');
    } else {
      setQuestions((prev) => [
        ...prev,
        { id: Date.now(), ...values },
      ]);
      message.success('Thêm câu hỏi thành công');
    }
    closeModal();
  };

  const deleteRecord = (type, id) => {
    Modal.confirm({
      title: 'Xóa bản ghi',
      content: 'Bạn có chắc muốn xóa?',
      onOk: () => {
        if (type === 'knowledge')
          setKnowledgeCategories((prev) => prev.filter((k) => k.id !== id));
        if (type === 'subject')
          setSubjects((prev) => prev.filter((s) => s.id !== id));
        if (type === 'question')
          setQuestions((prev) => prev.filter((q) => q.id !== id));
        message.success('Xóa thành công');
      },
    });
  };

  const generateExam = (values) => {
    const { subjectCode, de, trungbinh, kho, ratkho, categories } = values;
    const needed = { Dễ: de, 'Trung bình': trungbinh, Khó: kho, 'Rất khó': ratkho };
    // gather pool
    let pool = questions.filter((q) => q.subjectCode === subjectCode);
    if (categories && categories.length)
      pool = pool.filter((q) => categories.includes(q.categoryId));
    const chosen = [];
    for (let diff of difficulties) {
      const poolByDiff = pool.filter((q) => q.difficulty === diff);
      if (poolByDiff.length < needed[diff]) {
        message.error(`Không đủ câu hỏi ${diff} để tạo đề`);
        return;
      }
      // random pick needed[diff]
      for (let i = 0; i < needed[diff]; i++) {
        const idx = Math.floor(Math.random() * poolByDiff.length);
        chosen.push(poolByDiff.splice(idx, 1)[0]);
      }
    }
    const exam = {
      id: Date.now(),
      subjectCode,
      questions: chosen,
      structure: needed,
    };
    setExams((prev) => [exam, ...prev]);
    message.success('Tạo đề thi thành công');
    examForm.resetFields();
  };

  const filteredQuestions = questions.filter((q) => {
    const { subject, difficulty, category } = questionFilter;
    if (subject && q.subjectCode !== subject) return false;
    if (difficulty && q.difficulty !== difficulty) return false;
    if (category && q.categoryId !== category) return false;
    return true;
  });

  const knowledgeColumns = [
    { title: 'Tên khối kiến thức', dataIndex: 'name', key: 'name' },
    {
      title: 'Hành động',
      key: 'action',
      render: (_, record) => (
        <Space>
          <Button size="small" onClick={() => openModal('knowledge', record)}>
            Sửa
          </Button>
          <Button
            size="small"
            danger
            onClick={() => deleteRecord('knowledge', record.id)}
          >
            Xóa
          </Button>
        </Space>
      ),
    },
  ];

  const subjectColumns = [
    { title: 'Mã môn', dataIndex: 'code', key: 'code' },
    { title: 'Tên môn', dataIndex: 'name', key: 'name' },
    { title: 'Số tín chỉ', dataIndex: 'credits', key: 'credits' },
    {
      title: 'Hành động',
      key: 'action',
      render: (_, record) => (
        <Space>
          <Button size="small" onClick={() => openModal('subject', record)}>
            Sửa
          </Button>
          <Button
            size="small"
            danger
            onClick={() => deleteRecord('subject', record.id)}
          >
            Xóa
          </Button>
        </Space>
      ),
    },
  ];

  const questionColumns = [
    { title: 'Mã', dataIndex: 'id', key: 'id' },
    {
      title: 'Môn học',
      dataIndex: 'subjectCode',
      key: 'subjectCode',
      render: (code) => subjects.find((s) => s.code === code)?.name || code,
    },
    {
      title: 'Khối kiến thức',
      dataIndex: 'categoryId',
      key: 'categoryId',
      render: (cid) =>
        knowledgeCategories.find((k) => k.id === cid)?.name || cid,
    },
    { title: 'Mức độ', dataIndex: 'difficulty', key: 'difficulty' },
    { title: 'Nội dung', dataIndex: 'content', key: 'content' },
    {
      title: 'Hành động',
      key: 'action',
      render: (_, record) => (
        <Space>
          <Button size="small" onClick={() => openModal('question', record)}>
            Sửa
          </Button>
          <Button
            size="small"
            danger
            onClick={() => deleteRecord('question', record.id)}
          >
            Xóa
          </Button>
        </Space>
      ),
    },
  ];

  const examColumns = [
    { title: 'Mã đề', dataIndex: 'id', key: 'id' },
    {
      title: 'Môn',
      dataIndex: 'subjectCode',
      key: 'subjectCode',
      render: (code) => subjects.find((s) => s.code === code)?.name || code,
    },
    {
      title: 'Cấu trúc',
      dataIndex: 'structure',
      key: 'structure',
      render: (s) =>
        Object.entries(s)
          .map(([k, v]) => `${k}:${v}`)
          .join(', '),
    },
  ];

  return (
    <div style={{ padding: 24 }}>
      <Title level={3}>Bài 2: Quản lý ngân hàng câu hỏi</Title>
      <Tabs>
        <TabPane tab="Khối kiến thức" key="knowledge">
          <Button type="primary" onClick={() => openModal('knowledge')}>
            Thêm khối kiến thức
          </Button>
          <Table
            style={{ marginTop: 16 }}
            columns={knowledgeColumns}
            dataSource={knowledgeCategories}
            rowKey="id"
          />
        </TabPane>
        <TabPane tab="Môn học" key="subject">
          <Button type="primary" onClick={() => openModal('subject')}>
            Thêm môn học
          </Button>
          <Table
            style={{ marginTop: 16 }}
            columns={subjectColumns}
            dataSource={subjects}
            rowKey="id"
          />
        </TabPane>
        <TabPane tab="Câu hỏi" key="question">
          <Space style={{ marginBottom: 16 }} wrap>
            <Button type="primary" onClick={() => openModal('question')}>
              Thêm câu hỏi
            </Button>
            <Select
              placeholder="Theo môn"
              style={{ width: 140 }}
              allowClear
              value={questionFilter.subject}
              onChange={(v) =>
                setQuestionFilter((prev) => ({ ...prev, subject: v }))
              }
            >
              {subjects.map((s) => (
                <Select.Option key={s.code} value={s.code}>
                  {s.name}
                </Select.Option>
              ))}
            </Select>
            <Select
              placeholder="Theo mức độ"
              style={{ width: 120 }}
              allowClear
              value={questionFilter.difficulty}
              onChange={(v) =>
                setQuestionFilter((prev) => ({ ...prev, difficulty: v }))
              }
            >
              {difficulties.map((d) => (
                <Select.Option key={d} value={d}>
                  {d}
                </Select.Option>
              ))}
            </Select>
            <Select
              placeholder="Theo khối"
              style={{ width: 140 }}
              allowClear
              value={questionFilter.category}
              onChange={(v) =>
                setQuestionFilter((prev) => ({ ...prev, category: v }))
              }
            >
              {knowledgeCategories.map((k) => (
                <Select.Option key={k.id} value={k.id}>
                  {k.name}
                </Select.Option>
              ))}
            </Select>
            <Button
              onClick={() => setQuestionFilter({ subject: undefined, difficulty: undefined, category: undefined })}
            >
              Xóa bộ lọc
            </Button>
          </Space>
          <Table
            style={{ marginTop: 16 }}
            columns={questionColumns}
            dataSource={filteredQuestions}
            rowKey="id"
          />
        </TabPane>
        <TabPane tab="Đề thi" key="exam">
          <Form form={examForm} layout="vertical" onFinish={generateExam}>
            <Row gutter={16}>
              <Col span={6}>
                <Form.Item
                  name="subjectCode"
                  label="Môn học"
                  rules={[{ required: true }]}
                >
                  <Select placeholder="Chọn môn">
                    {subjects.map((s) => (
                      <Select.Option key={s.code} value={s.code}>
                        {s.name}
                      </Select.Option>
                    ))}
                  </Select>
                </Form.Item>
              </Col>
              <Col span={18}>
                <Form.Item name="categories" label="Khối kiến thức">
                  <Checkbox.Group>
                    <Row>
                      {knowledgeCategories.map((k) => (
                        <Col key={k.id} span={6}>
                          <Checkbox value={k.id}>{k.name}</Checkbox>
                        </Col>
                      ))}
                    </Row>
                  </Checkbox.Group>
                </Form.Item>
              </Col>
            </Row>
            <Row gutter={16}>
              {difficulties.map((d) => (
                <Col span={6} key={d}>
                  <Form.Item
                    name={
                      d === 'Dễ'
                        ? 'de'
                        : d === 'Trung bình'
                        ? 'trungbinh'
                        : d === 'Khó'
                        ? 'kho'
                        : 'ratkho'
                    }
                    label={d}
                    initialValue={0}
                    rules={[{ type: 'number', min: 0 }]}
                  >
                    <InputNumber style={{ width: '100%' }} />
                  </Form.Item>
                </Col>
              ))}
            </Row>
            <Form.Item>
              <Button type="primary" htmlType="submit">
                Tạo đề
              </Button>
            </Form.Item>
          </Form>
          <Table
            style={{ marginTop: 16 }}
            columns={examColumns}
            dataSource={exams}
            rowKey="id"
          />
        </TabPane>
      </Tabs>

      <Modal
        visible={modalVisible}
        title={
          modalType === 'knowledge'
            ? editingRecord
              ? 'Sửa khối kiến thức'
              : 'Thêm khối kiến thức'
            : modalType === 'subject'
            ? editingRecord
              ? 'Sửa môn học'
              : 'Thêm môn học'
            : modalType === 'question'
            ? editingRecord
              ? 'Sửa câu hỏi'
              : 'Thêm câu hỏi'
            : ''
        }
        onCancel={closeModal}
        footer={null}
      >
        {modalType === 'knowledge' && (
          <Form form={knowledgeForm} onFinish={saveKnowledge} layout="vertical">
            <Form.Item
              name="name"
              label="Tên khối kiến thức"
              rules={[{ required: true }]}
            >
              <Input />
            </Form.Item>
            <Form.Item>
              <Button type="primary" htmlType="submit">
                Lưu
              </Button>
            </Form.Item>
          </Form>
        )}
        {modalType === 'subject' && (
          <Form form={subjectForm} onFinish={saveSubject} layout="vertical">
            <Form.Item
              name="code"
              label="Mã môn"
              rules={[{ required: true }]}
            >
              <Input />
            </Form.Item>
            <Form.Item
              name="name"
              label="Tên môn"
              rules={[{ required: true }]}
            >
              <Input />
            </Form.Item>
            <Form.Item
              name="credits"
              label="Số tín chỉ"
              rules={[{ type: 'number', required: true }]}
            >
              <InputNumber style={{ width: '100%' }} />
            </Form.Item>
            <Form.Item>
              <Button type="primary" htmlType="submit">
                Lưu
              </Button>
            </Form.Item>
          </Form>
        )}
        {modalType === 'question' && (
          <Form form={questionForm} onFinish={saveQuestion} layout="vertical">
            <Form.Item
              name="subjectCode"
              label="Môn học"
              rules={[{ required: true }]}
            >
              <Select placeholder="Chọn môn">
                {subjects.map((s) => (
                  <Select.Option key={s.code} value={s.code}>
                    {s.name}
                  </Select.Option>
                ))}
              </Select>
            </Form.Item>
            <Form.Item
              name="categoryId"
              label="Khối kiến thức"
              rules={[{ required: true }]}
            >
              <Select placeholder="Chọn khối kiến thức">
                {knowledgeCategories.map((k) => (
                  <Select.Option key={k.id} value={k.id}>
                    {k.name}
                  </Select.Option>
                ))}
              </Select>
            </Form.Item>
            <Form.Item
              name="difficulty"
              label="Mức độ"
              rules={[{ required: true }]}
            >
              <Select placeholder="Chọn mức độ">
                {difficulties.map((d) => (
                  <Select.Option key={d} value={d}>
                    {d}
                  </Select.Option>
                ))}
              </Select>
            </Form.Item>
            <Form.Item
              name="content"
              label="Nội dung câu hỏi"
              rules={[{ required: true }]}
            >
              <Input.TextArea rows={3} />
            </Form.Item>
            <Form.Item>
              <Button type="primary" htmlType="submit">
                Lưu
              </Button>
            </Form.Item>
          </Form>
        )}
      </Modal>
    </div>
  );
};

export default BT2Page;