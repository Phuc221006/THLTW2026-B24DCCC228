import React, { useMemo, useState } from 'react';
import { Button, Card, Col, DatePicker, Divider, Form, Input, InputNumber, message, Modal, Row, Select, Space, Table, Tabs, Typography } from 'antd';
import { DeleteOutlined, EditOutlined, PlusOutlined } from '@ant-design/icons';

const { Title, Paragraph } = Typography;
const { TabPane } = Tabs;

type FieldType = 'string' | 'number' | 'date';

type FormField = {
  id: string;
  name: string;
  type: FieldType;
};

type Book = {
  id: string;
  year: number;
  bookNo: number;
  currentSerie: number;
};

type Decision = {
  id: string;
  decisionNo: string;
  issueDate: string;
  summary: string;
  bookId: string;
  lookupCount: number;
};

type Diploma = {
  id: string;
  bookId: string;
  decisionId: string;
  bookSeries: number;
  diplomaNo: string;
  studentId: string;
  fullName: string;
  dob: string;
  extra: Record<string, any>;
};

const makeId = () => Date.now().toString() + '-' + Math.random().toString(36).slice(2, 8);

const BT1_4: React.FC = () => {
  const [books, setBooks] = useState<Book[]>([]);
  const [decisions, setDecisions] = useState<Decision[]>([]);
  const [formFields, setFormFields] = useState<FormField[]>([
    { id: makeId(), name: 'Điểm trung bình', type: 'number' },
    { id: makeId(), name: 'Xếp hạng', type: 'string' },
    { id: makeId(), name: 'Hệ đào tạo', type: 'string' },
    { id: makeId(), name: 'Nơi sinh', type: 'string' },
    { id: makeId(), name: 'Dân tộc', type: 'string' },
  ]);
  const [diplomas, setDiplomas] = useState<Diploma[]>([]);
  const [editingField, setEditingField] = useState<FormField | null>(null);
  const [searchResults, setSearchResults] = useState<Diploma[]>([]);
  const [showDetails, setShowDetails] = useState<Diploma | null>(null);

  const [formBook] = Form.useForm();
  const [formDecision] = Form.useForm();
  const [formField] = Form.useForm();
  const [formDiploma] = Form.useForm();
  const [formSearch] = Form.useForm();

  const getBookDisplay = (bookId: string) => books.find((b) => b.id === bookId);
  const getDecisionDisplay = (decisionId: string) => decisions.find((d) => d.id === decisionId);

  const bookOptions = useMemo(
    () => books.map((b) => ({ label: 'Năm ' + b.year + ' - Sổ ' + b.bookNo, value: b.id })),
    [books]
  );

  const decisionOptions = useMemo(
    () => decisions.map((d) => ({ label: d.decisionNo + ' - ' + d.summary, value: d.id })),
    [decisions]
  );

  const addBook = (values: { year: number }) => {
    const exists = books.find((b) => b.year === values.year);
    if (exists) {
      message.error('Sổ năm ' + values.year + ' đã tồn tại.');
      return;
    }
    const nextBookNo = books.length + 1;
    setBooks((prev) => [...prev, { id: makeId(), year: values.year, bookNo: nextBookNo, currentSerie: 1 }]);
    formBook.resetFields();
    message.success('Thêm sổ văn bằng thành công.');
  };

  const addDecision = (values: { decisionNo: string; issueDate: any; summary: string; bookId: string }) => {
    const book = books.find((b) => b.id === values.bookId);
    if (!book) {
      message.error('Chọn sổ văn bằng hợp lệ.');
      return;
    }
    if (decisions.find((d) => d.decisionNo === values.decisionNo && d.bookId === book.id)) {
      message.error('Số quyết định đã tồn tại trong sổ này.');
      return;
    }
    setDecisions((prev) => [
      ...prev,
      {
        id: makeId(),
        decisionNo: values.decisionNo,
        issueDate: values.issueDate.format('YYYY-MM-DD'),
        summary: values.summary,
        bookId: book.id,
        lookupCount: 0,
      },
    ]);
    formDecision.resetFields();
    message.success('Thêm quyết định tốt nghiệp thành công.');
  };

  const openEditField = (field: FormField) => {
    setEditingField(field);
    formField.setFieldsValue(field);
  };

  const saveField = (values: { name: string; type: FieldType }) => {
    const duplicate = formFields.find((f) => f.name.trim().toLocaleLowerCase() === values.name.trim().toLocaleLowerCase() && f.id !== editingField?.id);
    if (duplicate) {
      message.error('Trường đã tồn tại.');
      return;
    }
    if (editingField) {
      setFormFields((prev) => prev.map((item) => (item.id === editingField.id ? { ...item, name: values.name.trim(), type: values.type } : item)));
      message.success('Cập nhật trường thành công.');
    } else {
      setFormFields((prev) => [...prev, { id: makeId(), name: values.name.trim(), type: values.type }]);
      message.success('Thêm trường mới thành công.');
    }
    setEditingField(null);
    formField.resetFields();
  };

  const removeField = (id: string) => {
    Modal.confirm({
      title: 'Xác nhận xóa trường',
      content: 'Xóa trường sẽ xóa dữ liệu tương ứng của các văn bằng đã lưu trong trường này.',
      onOk() {
        setFormFields((prev) => prev.filter((f) => f.id !== id));
        setDiplomas((prev) => prev.map((d) => {
          const next = { ...d };
          const removed = formFields.find((f) => f.id === id);
          if (removed) {
            delete next.extra[removed.name];
          }
          return next;
        }));
        message.success('Xóa trường thông tin thành công.');
      },
    });
  };

  const addDiploma = (values: any) => {
    if (!values.bookId || !values.decisionId) {
      message.error('Chọn sổ và quyết định.');
      return;
    }
    const book = books.find((b) => b.id === values.bookId);
    const decision = decisions.find((d) => d.id === values.decisionId);
    if (!book || !decision) {
      message.error('Thông tin sổ hoặc quyết định không hợp lệ.');
      return;
    }

    const bookSeries = book.currentSerie;
    const diplomaNo = 'VB-' + book.year + '-' + bookSeries;
    const newDiploma: Diploma = {
      id: makeId(),
      bookId: book.id,
      decisionId: decision.id,
      bookSeries,
      diplomaNo,
      studentId: values.studentId.trim(),
      fullName: values.fullName.trim(),
      dob: values.dob.format('YYYY-MM-DD'),
      extra: {},
    };

    for (const field of formFields) {
      const value = values[field.id];
      if (field.type === 'date') {
        newDiploma.extra[field.name] = value ? value.format('YYYY-MM-DD') : '';
      } else {
        newDiploma.extra[field.name] = value;
      }
    }

    setDiplomas((prev) => [...prev, newDiploma]);
    setBooks((prev) => prev.map((item) => (item.id === book.id ? { ...item, currentSerie: item.currentSerie + 1 } : item)));
    message.success('Thêm thông tin bằng thành công.');
    formDiploma.resetFields();
  };

  const performSearch = (values: any) => {
    const providedValues = [
      values.diplomaNo?.trim(),
      values.bookSeries?.toString(),
      values.studentId?.trim(),
      values.fullName?.trim(),
      values.dob ? values.dob.format('YYYY-MM-DD') : '',
    ].filter((v) => v);

    if (providedValues.length < 2) {
      message.error('Vui lòng nhập ít nhất 2 tham số tra cứu.');
      return;
    }

    const result = diplomas.filter((d) => {
      let match = true;
      if (values.diplomaNo) {
        match = match && d.diplomaNo.includes(values.diplomaNo.trim());
      }
      if (values.bookSeries) {
        match = match && d.bookSeries === Number(values.bookSeries);
      }
      if (values.studentId) {
        match = match && d.studentId.includes(values.studentId.trim());
      }
      if (values.fullName) {
        match = match && d.fullName.toLowerCase().includes(values.fullName.trim().toLowerCase());
      }
      if (values.dob) {
        match = match && d.dob === values.dob.format('YYYY-MM-DD');
      }
      return match;
    });

    if (!result.length) {
      message.info('Không tìm thấy văn bằng phù hợp.');
    }

    const decisionIncrement = new Set(result.map((x) => x.decisionId));
    setDecisions((prev) => prev.map((d) => (decisionIncrement.has(d.id) ? { ...d, lookupCount: d.lookupCount + result.filter((x) => x.decisionId === d.id).length } : d)));

    setSearchResults(result);
  };

  const columnsBooks = [
    { title: 'Năm', dataIndex: 'year', key: 'year' },
    { title: 'Số sổ', dataIndex: 'bookNo', key: 'bookNo' },
    { title: 'Số vào sổ tiếp theo', dataIndex: 'currentSerie', key: 'currentSerie' },
  ];

  const columnsDecisions = [
    { title: 'Số QĐ', dataIndex: 'decisionNo', key: 'decisionNo' },
    { title: 'Ngày ban hành', dataIndex: 'issueDate', key: 'issueDate' },
    { title: 'Trích yếu', dataIndex: 'summary', key: 'summary' },
    {
      title: 'Sổ văn bằng', dataIndex: 'bookId', key: 'bookId', render: (bookId: string) => {
        const b = getBookDisplay(bookId);
        return b ? 'Năm ' + b.year + ' - Sổ ' + b.bookNo : 'Không rõ';
      },
    },
    { title: 'Lượt tra cứu', dataIndex: 'lookupCount', key: 'lookupCount' },
  ];

  const columnsFields = [
    { title: 'Tên trường', dataIndex: 'name', key: 'name' },
    { title: 'Kiểu dữ liệu', dataIndex: 'type', key: 'type' },
    {
      title: 'Hành động', key: 'actions', render: (_: any, record: FormField) => (
        <Space>
          <Button icon={<EditOutlined />} size='small' onClick={() => openEditField(record)}>
            Sửa
          </Button>
          <Button icon={<DeleteOutlined />} danger size='small' onClick={() => removeField(record.id)}>
            Xóa
          </Button>
        </Space>
      ),
    },
  ];

  const columnsDiplomas = [
    { title: 'Số vào sổ', dataIndex: 'bookSeries', key: 'bookSeries' },
    { title: 'Số hiệu văn bằng', dataIndex: 'diplomaNo', key: 'diplomaNo' },
    { title: 'MSV', dataIndex: 'studentId', key: 'studentId' },
    { title: 'Họ tên', dataIndex: 'fullName', key: 'fullName' },
    { title: 'Ngày sinh', dataIndex: 'dob', key: 'dob' },
    { title: 'Quyết định', dataIndex: 'decisionId', key: 'decisionId', render: (id: string) => getDecisionDisplay(id)?.decisionNo || 'Không rõ' },
    {
      title: 'Chi tiết', key: 'detail', render: (_: any, record: Diploma) => (
        <Button size='small' onClick={() => setShowDetails(record)}>
          Xem
        </Button>
      ),
    },
  ];

  return (
    <div style={{ padding: 16 }}>
      <Title level={3}>Quản lý văn bằng tốt nghiệp (BT1_4)</Title>
      <Paragraph>
        Chức năng: Sổ văn bằng, Quyết định tốt nghiệp, Cấu hình biểu mẫu phụ lục, Thông tin văn bằng, Tra cứu văn bằng.
      </Paragraph>

      <Tabs defaultActiveKey='books' type='card'>
        <TabPane tab='1. Quản lý sổ văn bằng' key='books'>
          <Row gutter={16}>
            <Col md={10} sm={24}>
              <Card title='Thêm sổ văn bằng'>
                <Form form={formBook} layout='vertical' onFinish={addBook}>
                  <Form.Item label='Năm' name='year' rules={[{ required: true, message: 'Vui lòng nhập năm' }]}>
                    <InputNumber min={2000} max={2100} style={{ width: '100%' }} />
                  </Form.Item>
                  <Form.Item>
                    <Button type='primary' htmlType='submit' icon={<PlusOutlined />}>
                      Tạo sổ
                    </Button>
                  </Form.Item>
                </Form>
              </Card>
            </Col>
            <Col md={14} sm={24}>
              <Card title='Danh sách sổ văn bằng'>
                <Table rowKey='id' size='small' dataSource={books} columns={columnsBooks} pagination={{ pageSize: 5 }} />
              </Card>
            </Col>
          </Row>
        </TabPane>

        <TabPane tab='2. Quyết định tốt nghiệp' key='decisions'>
          <Row gutter={16}>
            <Col md={10} sm={24}>
              <Card title='Thêm quyết định tốt nghiệp'>
                <Form form={formDecision} layout='vertical' onFinish={addDecision}>
                  <Form.Item label='Số QĐ' name='decisionNo' rules={[{ required: true, message: 'Nhập số quyết định' }]}>
                    <Input />
                  </Form.Item>
                  <Form.Item label='Ngày ban hành' name='issueDate' rules={[{ required: true, message: 'Chọn ngày ban hành' }]}>
                    <DatePicker style={{ width: '100%' }} />
                  </Form.Item>
                  <Form.Item label='Trích yếu' name='summary' rules={[{ required: true, message: 'Nhập trích yếu' }]}>
                    <Input.TextArea rows={2} />
                  </Form.Item>
                  <Form.Item label='Sổ văn bằng' name='bookId' rules={[{ required: true, message: 'Chọn sổ văn bằng' }]}>
                    <Select options={bookOptions} />
                  </Form.Item>
                  <Form.Item>
                    <Button type='primary' htmlType='submit' icon={<PlusOutlined />}>
                      Thêm quyết định
                    </Button>
                  </Form.Item>
                </Form>
              </Card>
            </Col>
            <Col md={14} sm={24}>
              <Card title='Danh sách quyết định'>
                <Table rowKey='id' size='small' dataSource={decisions} columns={columnsDecisions} pagination={{ pageSize: 5 }} />
              </Card>
            </Col>
          </Row>
        </TabPane>

        <TabPane tab='3. Cấu hình biểu mẫu' key='config'>
          <Row gutter={16}>
            <Col md={10} sm={24}>
              <Card title={editingField ? 'Cập nhật trường' : 'Thêm trường thông tin'}>
                <Form form={formField} layout='vertical' onFinish={saveField} initialValues={{ type: 'string' }}>
                  <Form.Item label='Tên trường' name='name' rules={[{ required: true, message: 'Nhập tên trường' }]}>
                    <Input />
                  </Form.Item>
                  <Form.Item label='Kiểu dữ liệu' name='type' rules={[{ required: true, message: 'Chọn kiểu dữ liệu' }]}>
                    <Select>
                      <Select.Option value='string'>String</Select.Option>
                      <Select.Option value='number'>Number</Select.Option>
                      <Select.Option value='date'>Date</Select.Option>
                    </Select>
                  </Form.Item>
                  <Form.Item>
                    <Space>
                      <Button type='primary' htmlType='submit' icon={<PlusOutlined />}>
                        Lưu
                      </Button>
                      {editingField && (
                        <Button onClick={() => { setEditingField(null); formField.resetFields(); }}>
                          Hủy
                        </Button>
                      )}
                    </Space>
                  </Form.Item>
                </Form>
              </Card>
            </Col>
            <Col md={14} sm={24}>
              <Card title='Danh sách trường thông tin động'>
                <Table rowKey='id' size='small' dataSource={formFields} columns={columnsFields} pagination={{ pageSize: 5 }} />
              </Card>
            </Col>
          </Row>
        </TabPane>

        <TabPane tab='4. Thông tin văn bằng' key='diplomas'>
          <Row gutter={16}>
            <Col md={10} sm={24}>
              <Card title='Thêm thông tin văn bằng'>
                <Form form={formDiploma} layout='vertical' onFinish={addDiploma}>
                  <Form.Item name='bookId' label='Sổ văn bằng' rules={[{ required: true, message: 'Chọn sổ văn bằng' }]}>
                    <Select options={bookOptions} />
                  </Form.Item>
                  <Form.Item name='decisionId' label='Quyết định tốt nghiệp' rules={[{ required: true, message: 'Chọn quyết định' }]}>
                    <Select options={decisionOptions} />
                  </Form.Item>
                  <Form.Item name='studentId' label='MSV' rules={[{ required: true, message: 'Nhập MSV' }]}>
                    <Input />
                  </Form.Item>
                  <Form.Item name='fullName' label='Họ và tên' rules={[{ required: true, message: 'Nhập họ tên' }]}>
                    <Input />
                  </Form.Item>
                  <Form.Item name='dob' label='Ngày sinh' rules={[{ required: true, message: 'Chọn ngày sinh' }]}>
                    <DatePicker style={{ width: '100%' }} />
                  </Form.Item>
                  {formFields.map((field) => {
                    const itemName = field.id;
                    if (field.type === 'string') {
                      return (
                        <Form.Item key={field.id} label={field.name} name={itemName} rules={[{ required: true, message: 'Nhập ' + field.name }]}>
                          <Input />
                        </Form.Item>
                      );
                    }
                    if (field.type === 'number') {
                      return (
                        <Form.Item key={field.id} label={field.name} name={itemName} rules={[{ required: true, message: 'Nhập ' + field.name }]}>
                          <InputNumber style={{ width: '100%' }} />
                        </Form.Item>
                      );
                    }
                    if (field.type === 'date') {
                      return (
                        <Form.Item key={field.id} label={field.name} name={itemName} rules={[{ required: true, message: 'Chọn ' + field.name }]}>
                          <DatePicker style={{ width: '100%' }} />
                        </Form.Item>
                      );
                    }
                    return null;
                  })}
                  <Form.Item>
                    <Button type='primary' htmlType='submit' icon={<PlusOutlined />}>
                      Thêm văn bằng
                    </Button>
                  </Form.Item>
                </Form>
              </Card>
            </Col>
            <Col md={14} sm={24}>
              <Card title='Danh sách văn bằng'>
                <Table rowKey='id' size='small' dataSource={diplomas} columns={columnsDiplomas} pagination={{ pageSize: 5 }} />
              </Card>
            </Col>
          </Row>
        </TabPane>

        <TabPane tab='5. Tra cứu văn bằng' key='search'>
          <Row gutter={16}>
            <Col md={10} sm={24}>
              <Card title='Tra cứu'>
                <Form form={formSearch} layout='vertical' onFinish={performSearch}>
                  <Form.Item label='Số hiệu văn bằng' name='diplomaNo'>
                    <Input />
                  </Form.Item>
                  <Form.Item label='Số vào sổ' name='bookSeries'>
                    <InputNumber min={1} style={{ width: '100%' }} />
                  </Form.Item>
                  <Form.Item label='MSV' name='studentId'>
                    <Input />
                  </Form.Item>
                  <Form.Item label='Họ tên' name='fullName'>
                    <Input />
                  </Form.Item>
                  <Form.Item label='Ngày sinh' name='dob'>
                    <DatePicker style={{ width: '100%' }} />
                  </Form.Item>
                  <Form.Item>
                    <Button type='primary' htmlType='submit'>Tra cứu</Button>
                  </Form.Item>
                </Form>
              </Card>
            </Col>
            <Col md={14} sm={24}>
              <Card title='Kết quả tra cứu'>
                <Table rowKey='id' size='small' dataSource={searchResults} columns={columnsDiplomas} pagination={{ pageSize: 5 }} />
              </Card>
              <Card title='Lượt tra cứu theo quyết định' style={{ marginTop: 12 }}>
                <Table rowKey='id' size='small' dataSource={decisions} columns={columnsDecisions.filter((c) => ['decisionNo', 'lookupCount', 'summary'].includes(c.key as string))} pagination={{ pageSize: 5 }} />
              </Card>
            </Col>
          </Row>
        </TabPane>
      </Tabs>

      <Modal visible={!!showDetails} title='Chi tiết văn bằng' footer={null} onCancel={() => setShowDetails(null)}>
        {showDetails && (
          <div>
            <p><b>Số vào sổ:</b> {showDetails.bookSeries}</p>
            <p><b>Số hiệu văn bằng:</b> {showDetails.diplomaNo}</p>
            <p><b>MSV:</b> {showDetails.studentId}</p>
            <p><b>Họ tên:</b> {showDetails.fullName}</p>
            <p><b>Ngày sinh:</b> {showDetails.dob}</p>
            <p><b>Quyết định:</b> {getDecisionDisplay(showDetails.decisionId)?.decisionNo || 'Không xác định'}</p>
            <p><b>Sổ văn bằng:</b> {getBookDisplay(showDetails.bookId) ? 'Năm ' + getBookDisplay(showDetails.bookId)!.year + ' - Sổ ' + getBookDisplay(showDetails.bookId)!.bookNo : 'Không xác định'}</p>
            <Divider />
            <Title level={5}>Các trường bổ sung</Title>
            {Object.entries(showDetails.extra).map(([key, value]) => (
              <p key={key}><b>{key}:</b> {String(value)}</p>
            ))}
          </div>
        )}
      </Modal>
    </div>
  );
};

export default BT1_4;
