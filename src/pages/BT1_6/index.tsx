import * as React from 'react';
import {
  Alert,
  Badge,
  Button,
  Card,
  Col,
  Form,
  Input,
  InputNumber,
  message,
  Modal,
  Progress,
  Row,
  Select,
  Space,
  Statistic,
  Table,
  Tabs,
  Typography,
  Upload,
} from 'antd';
import {
  DeleteOutlined,
  EditOutlined,
  PlusOutlined,
  ArrowUpOutlined,
  ArrowDownOutlined,
  UploadOutlined,
} from '@ant-design/icons';

const { Title, Text, Paragraph } = Typography;
const { TabPane } = Tabs;
const { Option } = Select;

type DestinationType = 'Beach' | 'Mountain' | 'City';

type BudgetCategory = 'Food' | 'Transport' | 'Accommodation' | 'Activities';

type Destination = {
  id: string;
  name: string;
  type: DestinationType;
  location: string;
  price: number;
  rating: number;
  image: string;
  description: string;
  duration: number;
  category: BudgetCategory;
};

type ItineraryItem = {
  id: string;
  day: number;
  destinationId: string;
  notes: string;
};

type BudgetState = Record<BudgetCategory, { allocated: number; spent: number }>;

const initialDestinations: Destination[] = [
  {
    id: 'dest-1',
    name: 'Bãi biển Nha Trang',
    type: 'Beach',
    location: 'Khánh Hòa',
    price: 420,
    rating: 4.8,
    image:
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80',
    description: 'Bãi biển trải dài, nước trong xanh và nhiều hoạt động lướt sóng.',
    duration: 6,
    category: 'Accommodation',
  },
  {
    id: 'dest-2',
    name: 'Đỉnh Fansipan',
    type: 'Mountain',
    location: 'Lào Cai',
    price: 520,
    rating: 4.7,
    image:
      'https://gmi.vietjet.net/uploads/2021/01/Phan-Xi-P%C4%83ng-%E1%BB%9F-%C4%91%C3%A2u.jpg',
    description: 'Trải nghiệm chinh phục nóc nhà Đông Dương với cảnh núi non hùng vĩ.',
    duration: 10,
    category: 'Transport',
  },
  {
    id: 'dest-3',
    name: 'Phố cổ Hội An',
    type: 'City',
    location: 'Quảng Nam',
    price: 320,
    rating: 4.9,
    image:
      'https://daivietourist.vn/wp-content/uploads/2025/05/gioi-thieu-ve-pho-co-hoi-an-8.jpg',
    description: 'Khám phá phố đèn lồng lung linh, ẩm thực đặc sản và di sản văn hóa.',
    duration: 8,
    category: 'Food',
  },
  {
    id: 'dest-4',
    name: 'Đà Lạt mộng mơ',
    type: 'Mountain',
    location: 'Lâm Đồng',
    price: 360,
    rating: 4.6,
    image:
      'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=800&q=80',
    description: 'Thành phố sương mù, hồ nước và cánh đồng hoa lãng mạn.',
    duration: 7,
    category: 'Activities',
  },
];

const defaultBudget: BudgetState = {
  Food: { allocated: 1200, spent: 0 },
  Transport: { allocated: 900, spent: 0 },
  Accommodation: { allocated: 1500, spent: 0 },
  Activities: { allocated: 800, spent: 0 },
};

const getNextId = () => Date.now().toString() + Math.random().toString(36).slice(2, 6);

const estimateTravelTime = (from: Destination | undefined, to: Destination | undefined) => {
  if (from === undefined || to === undefined) {
    return 0;
  }
  if (from.location === to.location) {
    return 30;
  }
  if (from.type === to.type) {
    return 90;
  }
  return 150;
};

const BT1_6: React.FC = () => {
  const [destinations, setDestinations] = React.useState<Destination[]>(initialDestinations);
  const [searchType, setSearchType] = React.useState<DestinationType | 'All'>('All');
  const [searchRating, setSearchRating] = React.useState<number>(0);
  const [sortBy, setSortBy] = React.useState<'priceAsc' | 'priceDesc' | 'ratingDesc'>('ratingDesc');
  const [itinerary, setItinerary] = React.useState<ItineraryItem[]>([]);
  const [selectedDestinationId, setSelectedDestinationId] = React.useState<string>(initialDestinations[0]?.id ?? '');
  const [notes, setNotes] = React.useState('');
  const [budget, setBudget] = React.useState<BudgetState>(defaultBudget);
  const [adminModalVisible, setAdminModalVisible] = React.useState(false);
  const [editingDestination, setEditingDestination] = React.useState<Destination | null>(null);
  const [form] = Form.useForm();

  const filteredDestinations = React.useMemo(() => {
    return destinations
      .filter((item) => (searchType === 'All' ? true : item.type === searchType))
      .filter((item) => item.rating >= searchRating)
      .sort((a, b) => {
        if (sortBy === 'priceAsc') return a.price - b.price;
        if (sortBy === 'priceDesc') return b.price - a.price;
        return b.rating - a.rating;
      });
  }, [destinations, searchType, searchRating, sortBy]);

  const selectedDestination = React.useMemo(
    () => destinations.find((item) => item.id === selectedDestinationId) ?? destinations[0],
    [destinations, selectedDestinationId]
  );

  const itineraryCost = React.useMemo(() => {
    const travelHours = itinerary.reduce((total, item, index) => {
      const current = destinations.find((d) => d.id === item.destinationId);
    const previous = itinerary[index - 1] !== undefined ? destinations.find((d) => d.id === itinerary[index - 1].destinationId) : undefined;
      return total + estimateTravelTime(previous, current);
    }, 0);
    const destinationCost = itinerary.reduce((sum, item) => {
      const dest = destinations.find((d) => d.id === item.destinationId);
    return sum + (dest?.price ?? 0);
    }, 0);
    return {
      destinationCost,
      travelHours,
      total: destinationCost + travelHours * 4,
    };
  }, [itinerary, destinations]);

  const budgetDistribution = React.useMemo(() => {
    const base: Record<string, number> = {
      Food: 0,
      Transport: 0,
      Accommodation: 0,
      Activities: 0,
    };
    itinerary.forEach((item) => {
      const dest = destinations.find((d) => d.id === item.destinationId);
    if (dest !== undefined) {
        base[dest.category] += dest.price;
        base.Transport += estimateTravelTime(undefined, dest) * 2;
      }
    });
    return base;
  }, [itinerary, destinations]);

  const totalAllocated = Object.values(budget).reduce((sum, item) => sum + item.allocated, 0);
  const totalSpent = Object.values(budget).reduce((sum, item) => sum + item.spent, 0) + itineraryCost.total;

  const budgetChart = React.useMemo(
    () =>
      (Object.keys(budget) as BudgetCategory[]).map((category) => {
        const alloc = budget[category].allocated;
        const spent = Math.round((budgetDistribution[category] || 0) + budget[category].spent);
        return {
          category,
          allocated: alloc,
          spent,
        percent: alloc !== 0 ? Math.min(100, Math.round((spent / alloc) * 100)) : 0,
        };
      }),
    [budget, budgetDistribution]
  );

  const itineraryColumns = [
    { title: 'Ngày', dataIndex: 'day', key: 'day', width: 80 },
    {
      title: 'Điểm đến',
      key: 'destination',
      render: (_: any, record: ItineraryItem) => {
        const dest = destinations.find((item) => item.id === record.destinationId);
        return dest !== undefined ? `${dest.name} (${dest.location})` : 'Không xác định';
      },
    },
    { title: 'Ghi chú', dataIndex: 'notes', key: 'notes', ellipsis: true },
    {
      title: 'Hành động',
      key: 'actions',
      width: 160,
      render: (_: any, record: ItineraryItem, index: number) => (
        <Space>
          <Button
            icon={<ArrowUpOutlined />}
            size="small"
            disabled={index === 0}
            onClick={() => moveItineraryItem(index, index - 1)}
          />
          <Button
            icon={<ArrowDownOutlined />}
            size="small"
            disabled={index === itinerary.length - 1}
            onClick={() => moveItineraryItem(index, index + 1)}
          />
          <Button
            danger
            icon={<DeleteOutlined />}
            size="small"
            onClick={() => removeItineraryItem(record.id)}
          />
        </Space>
      ),
    },
  ];

  const adminColumns = [
    { title: 'Tên điểm', dataIndex: 'name', key: 'name' },
    { title: 'Loại', dataIndex: 'type', key: 'type' },
    { title: 'Địa điểm', dataIndex: 'location', key: 'location' },
    { title: 'Giá', dataIndex: 'price', key: 'price', render: (value: number) => `${value}$` },
    { title: 'Rating', dataIndex: 'rating', key: 'rating' },
    {
      title: 'Hành động',
      key: 'action',
      render: (_: any, record: Destination) => (
        <Space>
          <Button icon={<EditOutlined />} size="small" onClick={() => openEditDestination(record)} />
          <Button danger icon={<DeleteOutlined />} size="small" onClick={() => removeDestination(record.id)} />
        </Space>
      ),
    },
  ];

  function moveItineraryItem(fromIndex: number, toIndex: number) {
    setItinerary((prev) => {
      const next = [...prev];
      const [item] = next.splice(fromIndex, 1);
      next.splice(toIndex, 0, item);
      return next.map((it, index) => ({ ...it, day: index + 1 }));
    });
  }

  function removeItineraryItem(id: string) {
    setItinerary((prev) => prev.filter((item) => item.id !== id).map((item, index) => ({ ...item, day: index + 1 })));
    message.success('Xóa điểm đến khỏi lịch trình thành công.');
  }

  function addItineraryItem() {
    if (selectedDestinationId === '') {
      message.error('Vui lòng chọn điểm đến.');
      return;
    }
    setItinerary((prev) => [
      ...prev,
      { id: getNextId(), day: prev.length + 1, destinationId: selectedDestinationId, notes: notes.trim() },
    ]);
    setNotes('');
    message.success('Thêm điểm đến vào lịch trình thành công.');
  }

  function openEditDestination(destination: Destination) {
    setEditingDestination(destination);
    setAdminModalVisible(true);
    form.setFieldsValue(destination);
  }

  function removeDestination(id: string) {
    Modal.confirm({
      title: 'Xác nhận xóa điểm đến',
      content: 'Điểm đến sẽ bị xóa khỏi danh sách và lịch trình nếu đã được thêm.',
      onOk() {
        setDestinations((prev) => prev.filter((item) => item.id !== id));
        setItinerary((prev) => prev.filter((item) => item.destinationId !== id).map((item, index) => ({ ...item, day: index + 1 })));
        message.success('Xóa điểm đến thành công.');
      },
    });
  }

  function saveDestination(values: Partial<Destination>) {
    const payload: Destination = {
      id: editingDestination?.id || getNextId(),
      name: values.name!.trim(),
      type: values.type as DestinationType,
      location: values.location!.trim(),
      price: Number(values.price),
      rating: Number(values.rating),
      image: values.image?.trim() || 'https://via.placeholder.com/320x180?text=Destination',
      description: values.description?.trim() || '',
      duration: Number(values.duration),
      category: values.category as BudgetCategory,
    };

    setDestinations((prev) => {
      if (editingDestination !== null) {
        return prev.map((item) => (item.id === editingDestination.id ? payload : item));
      }
      return [payload, ...prev];
    });
    setAdminModalVisible(false);
    setEditingDestination(null);
    form.resetFields();
    message.success(editingDestination !== null ? 'Cập nhật điểm đến thành công.' : 'Thêm điểm đến mới thành công.');
  }

  function handleDecreaseBudget(category: BudgetCategory) {
    setBudget((prev) => ({
      ...prev,
      [category]: { ...prev[category], spent: Math.max(0, prev[category].spent - 50) },
    }));
  }

  function handleIncreaseBudget(category: BudgetCategory) {
    setBudget((prev) => ({
      ...prev,
      [category]: { ...prev[category], spent: prev[category].spent + 50 },
    }));
  }

  return (
    <div style={{ padding: 24 }}>
      <Title level={2}>Quản lý kế hoạch du lịch</Title>
      <Paragraph>
        Ứng dụng hỗ trợ khám phá điểm đến, tạo lịch trình theo ngày, quản lý ngân sách và quản trị điểm đến.
      </Paragraph>

      <Tabs defaultActiveKey="1" type="line" centered>
        <TabPane tab="Khám phá điểm đến" key="1">
          <Card style={{ marginBottom: 24 }} bodyStyle={{ padding: 16 }}>
            <Row gutter={[16, 16]} align="middle">
              <Col xs={24} sm={12} md={8} lg={6}>
                <Text strong>Loại điểm đến</Text>
                <Select value={searchType} onChange={setSearchType} style={{ width: '100%' }}>
                  <Option value="All">Tất cả</Option>
                  <Option value="Beach">Biển</Option>
                  <Option value="Mountain">Núi</Option>
                  <Option value="City">Thành phố</Option>
                </Select>
              </Col>
              <Col xs={24} sm={12} md={8} lg={6}>
                <Text strong>Rating tối thiểu</Text>
                <Select value={searchRating} onChange={setSearchRating} style={{ width: '100%' }}>
                  <Option value={0}>Tất cả</Option>
                  <Option value={4}>4.0+</Option>
                  <Option value={4.5}>4.5+</Option>
                  <Option value={4.8}>4.8+</Option>
                </Select>
              </Col>
              <Col xs={24} sm={12} md={8} lg={6}>
                <Text strong>Sắp xếp</Text>
                <Select value={sortBy} onChange={setSortBy} style={{ width: '100%' }}>
                  <Option value="ratingDesc">Rating cao nhất</Option>
                  <Option value="priceAsc">Giá tăng dần</Option>
                  <Option value="priceDesc">Giá giảm dần</Option>
                </Select>
              </Col>
            </Row>
          </Card>

          <Row gutter={[16, 16]}>
            {filteredDestinations.map((item) => (
              <Col key={item.id} xs={24} sm={12} md={12} lg={8}>
                <Card
                  hoverable
                  cover={<img alt={item.name} src={item.image} style={{ height: 180, objectFit: 'cover' }} />}
                  actions={[
                    <Badge count={item.type} style={{ backgroundColor: '#52c41a' }} />,
                    <Text strong>{item.rating} ⭐</Text>,
                    <Text type="secondary">{item.price}$</Text>,
                  ]}
                >
                  <Card.Meta
                    title={item.name}
                    description={
                      <>
                        <Text>{item.location}</Text>
                        <Paragraph ellipsis={{ rows: 2, expandable: false }}>{item.description}</Paragraph>
                      </>
                    }
                  />
                </Card>
              </Col>
            ))}
          </Row>
        </TabPane>

        <TabPane tab="Tạo lịch trình" key="2">
          <Row gutter={[16, 16]}>
            <Col xs={24} lg={16}>
              <Card title="Thêm điểm đến vào lịch trình" style={{ marginBottom: 24 }}>
                <Row gutter={[16, 16]}>
                  <Col xs={24} sm={12}>
                    <Text strong>Chọn điểm đến</Text>
                    <Select value={selectedDestinationId} onChange={setSelectedDestinationId} style={{ width: '100%' }}>
                      {destinations.map((item) => (
                        <Option key={item.id} value={item.id}>
                          {item.name}
                        </Option>
                      ))}
                    </Select>
                  </Col>
                  <Col xs={24} sm={12}>
                    <Text strong>Ghi chú</Text>
                    <Input.TextArea
                      rows={1}
                      value={notes}
                      onChange={(event) => setNotes(event.target.value)}
                      placeholder="Ghi chú hành trình"
                    />
                  </Col>
                </Row>
                <Space style={{ marginTop: 16 }}>
                  <Button type="primary" icon={<PlusOutlined />} onClick={addItineraryItem}>
                    Thêm vào lịch trình
                  </Button>
                  <Button onClick={() => setNotes('')}>Xóa ghi chú</Button>
                </Space>
              </Card>

              <Card title="Lịch trình theo ngày">
                <Table
                  columns={itineraryColumns}
                  dataSource={itinerary}
                  rowKey="id"
                  pagination={false}
                  locale={{ emptyText: 'Chưa có điểm đến trong lịch trình' }}
                />
              </Card>
            </Col>

            <Col xs={24} lg={8}>
              <Card title="Tóm tắt hành trình" style={{ marginBottom: 24 }}>
                <Statistic title="Tổng chi phí dự kiến" value={itineraryCost.total} suffix="$" />
                <Statistic title="Chi phí điểm đến" value={itineraryCost.destinationCost} suffix="$" style={{ marginTop: 12 }} />
                <Statistic title="Thời gian di chuyển" value={`${itineraryCost.travelHours} phút`} style={{ marginTop: 12 }} />
              </Card>
              <Card title="Chọn điểm đến hiện tại">
                {selectedDestination !== undefined ? (
                  <>
                    <img src={selectedDestination.image} alt={selectedDestination.name} style={{ width: '100%', borderRadius: 8, objectFit: 'cover', marginBottom: 12, height: 180 }} />
                    <Text strong>{selectedDestination.name}</Text>
                    <Paragraph>{selectedDestination.description}</Paragraph>
                  </>
                ) : (
                  <Text>Chưa chọn điểm đến</Text>
                )}
              </Card>
            </Col>
          </Row>
        </TabPane>

        <TabPane tab="Quản lý ngân sách" key="3">
          <Row gutter={[16, 16]}>
            <Col xs={24} lg={16}>
              <Card title="Phân bổ ngân sách" style={{ marginBottom: 24 }}>
                <Row gutter={[12, 12]}>
                  {budgetChart.map((item) => (
                    <Col key={item.category} xs={24} sm={12} md={12} lg={12}>
                      <Card size="small">
                        <Statistic title={item.category} value={`${item.spent}$ / ${item.allocated}$`} />
                        <Progress percent={item.percent} status={item.percent > 100 ? 'exception' : 'active'} />
                        <Space style={{ marginTop: 12 }}>
                          <Button size="small" onClick={() => handleDecreaseBudget(item.category as BudgetCategory)}>-50</Button>
                          <Button size="small" type="primary" onClick={() => handleIncreaseBudget(item.category as BudgetCategory)}>
                            +50
                          </Button>
                        </Space>
                      </Card>
                    </Col>
                  ))}
                </Row>
              </Card>
            </Col>

            <Col xs={24} lg={8}>
              <Card title="Ước lượng tổng ngân sách">
                <Statistic title="Ngân sách đã cấp" value={totalAllocated} suffix="$" />
                <Statistic title="Tổng chi tiêu" value={totalSpent} suffix="$" style={{ marginTop: 12 }} />
                {totalSpent > totalAllocated ? (
                  <Alert type="error" message="Vượt ngân sách!" description="Bạn đã chi phí nhiều hơn ngân sách dự kiến." showIcon style={{ marginTop: 16 }} />
                ) : (
                  <Alert type="success" message="Ngân sách ổn" description="Chi tiêu đang nằm trong mức dự kiến." showIcon style={{ marginTop: 16 }} />
                )}
              </Card>
            </Col>
          </Row>
        </TabPane>

        <TabPane tab="Trang quản trị" key="4">
          <Row gutter={[16, 16]}>
            <Col xs={24} lg={16}>
              <Space style={{ width: '100%', marginBottom: 16 }} align="start">
                <Button type="primary" icon={<PlusOutlined />} onClick={() => setAdminModalVisible(true)}>
                  Thêm điểm đến mới
                </Button>
              </Space>
              <Table
                columns={adminColumns}
                dataSource={destinations}
                rowKey="id"
                pagination={{ pageSize: 5 }}
              />
            </Col>
            <Col xs={24} lg={8}>
              <Card title="Thống kê nhanh" style={{ marginBottom: 16 }}>
                <Statistic title="Số lịch trình" value={itinerary.length} />
                <Statistic title="Điểm đến phổ biến" value={
                  itinerary.reduce((acc, item) => {
                    const dest = destinations.find((d) => d.id === item.destinationId);
                    return dest ? acc.set(dest.name, (acc.get(dest.name) || 0) + 1) : acc;
                  }, new Map<string, number>())
                .entries().next().value?.[0] || 'Chưa có'} style={{ marginTop: 12 }} />
                <Statistic title="Doanh thu ước tính" value={itineraryCost.total} suffix="$" style={{ marginTop: 12 }} />
              </Card>
              <Card title="Chi phí theo hạng mục">
                {budgetChart.map((item) => (
                  <div key={item.category} style={{ marginBottom: 12 }}>
                    <Text>{item.category}</Text>
                    <Progress percent={item.percent} status={item.percent > 100 ? 'exception' : 'active'} />
                  </div>
                ))}
              </Card>
            </Col>
          </Row>
        </TabPane>
      </Tabs>

      <Modal
        title={editingDestination !== null ? 'Chỉnh sửa điểm đến' : 'Thêm điểm đến'}
        open={adminModalVisible}
        onCancel={() => {
          setAdminModalVisible(false);
          setEditingDestination(null);
          form.resetFields();
        }}
        onOk={() => {
          form
            .validateFields()
            .then((values) => saveDestination(values))
            .catch(() => {
              message.error('Vui lòng kiểm tra lại các thông tin.');
            });
        }}
        okText="Lưu"
        cancelText="Hủy"
      >
        <Form form={form} layout="vertical" initialValues={{ type: 'Beach', category: 'Food', rating: 4.5, duration: 6 }}>
          <Form.Item name="name" label="Tên điểm đến" rules={[{ required: true, message: 'Nhập tên điểm đến' }]}> 
            <Input placeholder="Tên điểm đến" />
          </Form.Item>
          <Form.Item name="type" label="Loại điểm đến" rules={[{ required: true, message: 'Chọn loại' }]}> 
            <Select>
              <Option value="Beach">Biển</Option>
              <Option value="Mountain">Núi</Option>
              <Option value="City">Thành phố</Option>
            </Select>
          </Form.Item>
          <Form.Item name="location" label="Địa điểm" rules={[{ required: true, message: 'Nhập địa điểm' }]}> 
            <Input placeholder="Địa điểm" />
          </Form.Item>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="price" label="Giá" rules={[{ required: true, message: 'Nhập giá' }]}> 
                <InputNumber min={0} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="rating" label="Rating" rules={[{ required: true, message: 'Nhập rating' }]}> 
                <InputNumber min={0} max={5} step={0.1} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="category" label="Hạng mục chi phí" rules={[{ required: true, message: 'Chọn hạng mục' }]}> 
                <Select>
                  <Option value="Food">Ẩm thực</Option>
                  <Option value="Transport">Di chuyển</Option>
                  <Option value="Accommodation">Lưu trú</Option>
                  <Option value="Activities">Hoạt động</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="duration" label="Thời gian tham quan (giờ)" rules={[{ required: true, message: 'Nhập thời gian' }]}> 
                <InputNumber min={1} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="image" label="URL ảnh"> 
            <Input placeholder="URL ảnh điểm đến" />
          </Form.Item>
          <Form.Item name="description" label="Mô tả"> 
            <Input.TextArea rows={3} placeholder="Mô tả ngắn gọn" />
          </Form.Item>
          <Form.Item label="Upload ảnh">
            <Upload beforeUpload={() => false} maxCount={1} listType="picture">
              <Button icon={<UploadOutlined />}>Chọn ảnh từ máy</Button>
            </Upload>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default BT1_6;
