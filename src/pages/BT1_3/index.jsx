import React, { useMemo, useState } from 'react';
import {
  Button,
  Card,
  Col,
  DatePicker,
  Divider,
  Form,
  Input,
  InputNumber,
  message,
  Modal,
  Rate,
  Row,
  Select,
  Space,
  Statistic,
  Table,
  Tag,
  TimePicker,
  Typography,
  Tabs,
} from 'antd';
import dayjs from 'dayjs';

const { Title, Text } = Typography;
const { Option } = Select;
const { TabPane } = Tabs;

const defaultStaff = [
  { id: 1, name: 'Nhân viên A', maxCustomersPerDay: 5, schedule: '9h-17h Thứ 2-6' },
  { id: 2, name: 'Nhân viên B', maxCustomersPerDay: 3, schedule: '10h-18h Thứ 2-6' },
];

const defaultServices = [
  { id: 1, name: 'Cắt tóc', price: 120000, duration: 45 },
  { id: 2, name: 'Gội đầu', price: 80000, duration: 30 },
  { id: 3, name: 'Uốn tóc', price: 250000, duration: 90 },
];

const statusList = [
  { value: 'pending', label: 'Chờ duyệt', color: 'orange' },
  { value: 'confirmed', label: 'Xác nhận', color: 'blue' },
  { value: 'completed', label: 'Hoàn thành', color: 'green' },
  { value: 'cancelled', label: 'Hủy', color: 'red' },
];

const statusTag = (status) => {
  const item = statusList.find((s) => s.value === status);
  return <Tag color={item?.color || 'default'}>{item?.label || status}</Tag>;
};

const BT13Page = () => {
  const [staffs, setStaffs] = useState(defaultStaff);
  const [services, setServices] = useState(defaultServices);
  const [appointments, setAppointments] = useState([]);

  const [staffForm] = Form.useForm();
  const [serviceForm] = Form.useForm();
  const [appointmentForm] = Form.useForm();

  const [isStaffModalOpen, setIsStaffModalOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState(null);

  const [isServiceModalOpen, setIsServiceModalOpen] = useState(false);
  const [editingService, setEditingService] = useState(null);

  const openStaffModal = (staff) => {
    setEditingStaff(staff || null);
    setIsStaffModalOpen(true);
    staffForm.setFieldsValue(staff || { name: '', maxCustomersPerDay: 1, schedule: '' });
  };

  const openServiceModal = (service) => {
    setEditingService(service || null);
    setIsServiceModalOpen(true);
    serviceForm.setFieldsValue(service || { name: '', price: 0, duration: 30 });
  };

  const handleStaffSave = (values) => {
    if (editingStaff) {
      setStaffs((prev) => prev.map((item) => (item.id === editingStaff.id ? { ...item, ...values } : item)));
      message.success('Cập nhật nhân viên thành công');
    } else {
      const nextId = Math.max(0, ...staffs.map((s) => s.id)) + 1;
      setStaffs((prev) => [...prev, { id: nextId, ...values }]);
      message.success('Thêm nhân viên thành công');
    }
    setIsStaffModalOpen(false);
  };

  const handleServiceSave = (values) => {
    if (editingService) {
      setServices((prev) => prev.map((item) => (item.id === editingService.id ? { ...item, ...values } : item)));
      message.success('Cập nhật dịch vụ thành công');
    } else {
      const nextId = Math.max(0, ...services.map((s) => s.id)) + 1;
      setServices((prev) => [...prev, { id: nextId, ...values }]);
      message.success('Thêm dịch vụ thành công');
    }
    setIsServiceModalOpen(false);
  };

  const deleteStaff = (id) => {
    setStaffs((prev) => prev.filter((item) => item.id !== id));
    message.success('Đã xóa nhân viên');
  };

  const deleteService = (id) => {
    setServices((prev) => prev.filter((item) => item.id !== id));
    message.success('Đã xóa dịch vụ');
  };

  const checkConflict = (staffId, start, end) => {
    return appointments.some((apt) => {
      if (apt.staffId !== staffId || apt.status === 'cancelled') return false;
      const aptStart = dayjs(apt.start);
      const aptEnd = dayjs(apt.end);
      return start.isBefore(aptEnd) && aptStart.isBefore(end);
    });
  };

  const handleAppointmentBook = (values) => {
    if (!values.date || !values.time) {
      message.error('Vui lòng chọn ngày và giờ');
      return;
    }
    const staffId = values.staffId;
    const serviceId = values.serviceId;
    const service = services.find((s) => s.id === serviceId);
    if (!service) {
      message.error('Dịch vụ không tồn tại');
      return;
    }

    const start = dayjs(values.date).hour(values.time.hour()).minute(values.time.minute()).second(0);
    const end = start.add(service.duration, 'minute');

    if (checkConflict(staffId, start, end)) {
      message.error('Trùng lịch với lịch hẹn đã có cho nhân viên này');
      return;
    }

    const todayCount = appointments.filter((apt) => {
      return (
        apt.staffId === staffId &&
        dayjs(apt.start).isSame(start, 'date') &&
        apt.status !== 'cancelled'
      );
    }).length;

    const staff = staffs.find((s) => s.id === staffId);
    if (staff && todayCount >= staff.maxCustomersPerDay) {
      message.error('Nhân viên đã đạt số khách tối đa trong ngày');
      return;
    }

    const nextId = Math.max(0, ...appointments.map((a) => a.id)) + 1;
    const newApt = {
      id: nextId,
      customer: values.customer || 'Khách lạ',
      staffId,
      serviceId,
      start: start.toISOString(),
      end: end.toISOString(),
      status: 'pending',
      rating: null,
      feedback: '',
      staffReply: '',
    };

    setAppointments((prev) => [newApt, ...prev]);
    message.success('Đặt lịch thành công');
    appointmentForm.resetFields();
  };

  const updateAppointmentStatus = (id, status) => {
    setAppointments((prev) => prev.map((apt) => (apt.id === id ? { ...apt, status } : apt)));
  };

  const handleRating = (id, value) => {
    setAppointments((prev) => prev.map((apt) => (apt.id === id ? { ...apt, rating: value } : apt)));
  };

  const handleReply = (id, reply) => {
    setAppointments((prev) => prev.map((apt) => (apt.id === id ? { ...apt, staffReply: reply } : apt)));
  };

  const staffRatingMap = useMemo(() => {
    const map = {};
    appointments
      .filter((apt) => apt.rating)
      .forEach((apt) => {
        if (!map[apt.staffId]) map[apt.staffId] = { sum: 0, count: 0 };
        map[apt.staffId].sum += apt.rating;
        map[apt.staffId].count += 1;
      });
    return map;
  }, [appointments]);

  const stats = useMemo(() => {
    const byDay = {};
    const byMonth = {};
    const revenueByService = {};
    const revenueByStaff = {};

    appointments
      .filter((apt) => apt.status === 'completed')
      .forEach((apt) => {
        const d = dayjs(apt.start);
        const day = d.format('YYYY-MM-DD');
        const month = d.format('YYYY-MM');

        byDay[day] = (byDay[day] || 0) + 1;
        byMonth[month] = (byMonth[month] || 0) + 1;

        const svc = services.find((s) => s.id === apt.serviceId);
        const staff = staffs.find((s) => s.id === apt.staffId);
        const income = svc ? svc.price : 0;

        if (svc) revenueByService[svc.name] = (revenueByService[svc.name] || 0) + income;
        if (staff) revenueByStaff[staff.name] = (revenueByStaff[staff.name] || 0) + income;
      });

    return { byDay, byMonth, revenueByService, revenueByStaff };
  }, [appointments, services, staffs]);

  const staffColumns = [
    { title: 'Tên nhân viên', dataIndex: 'name', key: 'name' },
    { title: 'Số khách/ngày', dataIndex: 'maxCustomersPerDay', key: 'maxCustomersPerDay' },
    { title: 'Lịch làm việc', dataIndex: 'schedule', key: 'schedule' },
    {
      title: 'Đánh giá trung bình',
      key: 'rating',
      render: (_, record) => {
        const stat = staffRatingMap[record.id];
        if (!stat || !stat.count) return <Text>Chưa có</Text>;
        return <Text>{(stat.sum / stat.count).toFixed(1)} / 5 ({stat.count})</Text>;
      },
    },
    {
      title: 'Hành động',
      key: 'action',
      render: (_, record) => (
        <Space>
          <Button size="small" type="link" onClick={() => openStaffModal(record)}>
            Sửa
          </Button>
          <Button size="small" type="link" danger onClick={() => deleteStaff(record.id)}>
            Xóa
          </Button>
        </Space>
      ),
    },
  ];

  const serviceColumns = [
    { title: 'Tên dịch vụ', dataIndex: 'name', key: 'name' },
    {
      title: 'Giá (VND)',
      dataIndex: 'price',
      key: 'price',
      render: (val) => val.toLocaleString('vi-VN'),
    },
    { title: 'Thời gian (phút)', dataIndex: 'duration', key: 'duration' },
    {
      title: 'Hành động',
      key: 'action',
      render: (_, record) => (
        <Space>
          <Button size="small" type="link" onClick={() => openServiceModal(record)}>
            Sửa
          </Button>
          <Button size="small" type="link" danger onClick={() => deleteService(record.id)}>
            Xóa
          </Button>
        </Space>
      ),
    },
  ];

  const appointmentColumns = [
    { title: 'Khách hàng', dataIndex: 'customer', key: 'customer' },
    {
      title: 'Nhân viên',
      key: 'staff',
      render: (_, record) => staffs.find((s) => s.id === record.staffId)?.name || '---',
    },
    {
      title: 'Dịch vụ',
      key: 'service',
      render: (_, record) => services.find((s) => s.id === record.serviceId)?.name || '---',
    },
    {
      title: 'Thời gian',
      key: 'time',
      render: (_, record) => `${dayjs(record.start).format('YYYY-MM-DD HH:mm')} - ${dayjs(record.end).format('HH:mm')}`,
    },
    {
      title: 'Trạng thái',
      key: 'status',
      render: (_, record) => statusTag(record.status),
    },
    {
      title: 'Đánh giá',
      key: 'rating',
      render: (_, record) => (
        <Space direction="vertical" style={{ width: '100%' }}>
          <Rate
            disabled={record.status !== 'completed'}
            value={record.rating}
            onChange={(value) => handleRating(record.id, value)}
          />
          {record.rating && <Text>{record.rating} sao</Text>}
        </Space>
      ),
    },
    {
      title: 'Phản hồi nhân viên',
      key: 'reply',
      render: (_, record) => (
        <Form
          initialValues={{ reply: record.staffReply }}
          onFinish={(value) => handleReply(record.id, value.reply)}
        >
          <Form.Item name="reply" style={{ marginBottom: 4 }}>
            <Input.TextArea rows={2} placeholder="Nhập phản hồi" />
          </Form.Item>
          <Form.Item style={{ marginBottom: 0 }}>
            <Button type="link" htmlType="submit" size="small">
              Gửi
            </Button>
          </Form.Item>
        </Form>
      ),
    },
    {
      title: 'Thao tác',
      key: 'action',
      render: (_, record) => (
        <Select
          value={record.status}
          style={{ width: 150 }}
          onChange={(value) => updateAppointmentStatus(record.id, value)}
        >
          {statusList.map((s) => (
            <Option key={s.value} value={s.value}>
              {s.label}
            </Option>
          ))}
        </Select>
      ),
    },
  ];

  return (
    <div>
      <Tabs defaultActiveKey="1" style={{ marginTop: 16 }}>
        <TabPane tab="Nhân viên" key="1">
          <Card title="Danh sách nhân viên" extra={<Button onClick={() => openStaffModal()}>Thêm nhân viên</Button>}>
            <Table rowKey="id" dataSource={staffs} columns={staffColumns} pagination={false} />
          </Card>
        </TabPane>

        <TabPane tab="Dịch vụ" key="2">
          <Card title="Danh sách dịch vụ" extra={<Button onClick={() => openServiceModal()}>Thêm dịch vụ</Button>}>
            <Table rowKey="id" dataSource={services} columns={serviceColumns} pagination={false} />
          </Card>
        </TabPane>

        <TabPane tab="Lịch hẹn" key="3">
          <Card title="Đặt lịch hẹn">
            <Form form={appointmentForm} layout="vertical" onFinish={handleAppointmentBook}>
              <Row gutter={16}>
                <Col span={6}>
                  <Form.Item name="customer" label="Tên khách hàng" rules={[{ required: true, message: 'Nhập tên khách' }]}>
                    <Input placeholder="Tên khách" />
                  </Form.Item>
                </Col>
                <Col span={6}>
                  <Form.Item name="staffId" label="Nhân viên" rules={[{ required: true }]}> 
                    <Select placeholder="Chọn nhân viên">
                      {staffs.map((s) => (
                        <Option key={s.id} value={s.id}>
                          {s.name}
                        </Option>
                      ))}
                    </Select>
                  </Form.Item>
                </Col>
                <Col span={6}>
                  <Form.Item name="serviceId" label="Dịch vụ" rules={[{ required: true }]}> 
                    <Select placeholder="Chọn dịch vụ">
                      {services.map((s) => (
                        <Option key={s.id} value={s.id}>
                          {s.name} - {s.duration}m - {s.price.toLocaleString('vi-VN')}đ
                        </Option>
                      ))}
                    </Select>
                  </Form.Item>
                </Col>
                <Col span={3}>
                  <Form.Item name="date" label="Ngày" rules={[{ required: true }]}> 
                    <DatePicker style={{ width: '100%' }} disabledDate={(current) => current && current < dayjs().startOf('day')} />
                  </Form.Item>
                </Col>
                <Col span={3}>
                  <Form.Item name="time" label="Giờ" rules={[{ required: true }]}> 
                    <TimePicker style={{ width: '100%' }} format="HH:mm" hideDisabledOptions />
                  </Form.Item>
                </Col>
              </Row>
              <Form.Item>
                <Button type="primary" htmlType="submit">
                  Đặt lịch
                </Button>
              </Form.Item>
            </Form>
          </Card>

          <Divider />

          <Card title="Danh sách lịch hẹn">
            <Table rowKey="id" dataSource={appointments} columns={appointmentColumns} pagination={{ pageSize: 5 }} />
          </Card>
        </TabPane>

        <TabPane tab="Thống kê" key="4">
          <Row gutter={[16, 16]}>
            <Col span={6}>
              <Card>
                <Statistic title="Tổng lịch hẹn" value={appointments.length} />
              </Card>
            </Col>
            <Col span={6}>
              <Card>
                <Statistic title="Lịch đã hoàn thành" value={appointments.filter((a) => a.status === 'completed').length} />
              </Card>
            </Col>
            <Col span={6}>
              <Card>
                <Statistic title="Lịch đang chờ duyệt" value={appointments.filter((a) => a.status === 'pending').length} />
              </Card>
            </Col>
            <Col span={6}>
              <Card>
                <Statistic title="Lịch đã hủy" value={appointments.filter((a) => a.status === 'cancelled').length} />
              </Card>
            </Col>
          </Row>

          <Divider />

          <Row gutter={[16, 16]}>
            <Col span={12}>
              <Card title="Số lịch theo ngày">
                {Object.entries(stats.byDay).length ? (
                  Object.entries(stats.byDay)
                    .sort((a, b) => (a[0] > b[0] ? -1 : 1))
                    .map(([day, value]) => (
                      <div key={day} style={{ marginBottom: 8 }}>
                        <Text>{day}</Text>: <Text strong>{value}</Text>
                      </div>
                    ))
                ) : (
                  <Text>Không có dữ liệu</Text>
                )}
              </Card>
            </Col>
            <Col span={12}>
              <Card title="Số lịch theo tháng">
                {Object.entries(stats.byMonth).length ? (
                  Object.entries(stats.byMonth)
                    .sort((a, b) => (a[0] > b[0] ? -1 : 1))
                    .map(([month, value]) => (
                      <div key={month} style={{ marginBottom: 8 }}>
                        <Text>{month}</Text>: <Text strong>{value}</Text>
                      </div>
                    ))
                ) : (
                  <Text>Không có dữ liệu</Text>
                )}
              </Card>
            </Col>
          </Row>

          <Divider />

          <Row gutter={[16, 16]}>
            <Col span={12}>
              <Card title="Doanh thu theo dịch vụ">
                {Object.entries(stats.revenueByService).length ? (
                  Object.entries(stats.revenueByService).map(([name, value]) => (
                    <div key={name} style={{ marginBottom: 8 }}>
                      <Text>{name}</Text>: <Text strong>{(value || 0).toLocaleString('vi-VN')}đ</Text>
                    </div>
                  ))
                ) : (
                  <Text>Không có dữ liệu</Text>
                )}
              </Card>
            </Col>
            <Col span={12}>
              <Card title="Doanh thu theo nhân viên">
                {Object.entries(stats.revenueByStaff).length ? (
                  Object.entries(stats.revenueByStaff).map(([name, value]) => (
                    <div key={name} style={{ marginBottom: 8 }}>
                      <Text>{name}</Text>: <Text strong>{(value || 0).toLocaleString('vi-VN')}đ</Text>
                    </div>
                  ))
                ) : (
                  <Text>Không có dữ liệu</Text>
                )}
              </Card>
            </Col>
          </Row>
        </TabPane>
      </Tabs>

      <Modal
        title={editingStaff ? 'Sửa nhân viên' : 'Thêm nhân viên'}
        visible={isStaffModalOpen}
        onCancel={() => setIsStaffModalOpen(false)}
        onOk={() => staffForm.submit()}
        okText="Lưu"
      >
        <Form form={staffForm} layout="vertical" onFinish={handleStaffSave}>
          <Form.Item name="name" label="Tên" rules={[{ required: true, message: 'Nhập tên nhân viên' }]}>
            <Input />
          </Form.Item>
          <Form.Item
            name="maxCustomersPerDay"
            label="Số khách tối đa/ngày"
            rules={[{ required: true, message: 'Nhập số khách tối đa' }]}
          >
            <InputNumber min={1} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="schedule" label="Lịch làm việc" rules={[{ required: true, message: 'Nhập lịch làm việc' }]}>
            <Input />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title={editingService ? 'Sửa dịch vụ' : 'Thêm dịch vụ'}
        visible={isServiceModalOpen}
        onCancel={() => setIsServiceModalOpen(false)}
        onOk={() => serviceForm.submit()}
        okText="Lưu"
      >
        <Form form={serviceForm} layout="vertical" onFinish={handleServiceSave}>
          <Form.Item name="name" label="Tên dịch vụ" rules={[{ required: true, message: 'Nhập tên dịch vụ' }]}>
            <Input />
          </Form.Item>
          <Form.Item name="price" label="Giá (VND)" rules={[{ required: true, message: 'Nhập giá' }]}>
            <InputNumber min={0} style={{ width: '100%' }} formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')} />
          </Form.Item>
          <Form.Item name="duration" label="Thời gian (phút)" rules={[{ required: true, message: 'Nhập thời gian' }]}>
            <InputNumber min={1} style={{ width: '100%' }} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default BT13Page;
