import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Table,
  Button,
  Tag,
  Tabs,
  Modal,
  Form,
  Input,
  InputNumber,
  Select,
  DatePicker,
  Slider,
  Card,
  Statistic,
  Row,
  Col,
  Badge,
  Progress,
  message,
} from 'antd';
import moment from 'moment';

const { TabPane } = Tabs;
const { Option } = Select;
const { RangePicker } = DatePicker;

/* ================= DATA ================= */
const initProducts = [
  { id: 1, name: 'Laptop Dell XPS 13', category: 'Laptop', price: 25000000, quantity: 15 },
  { id: 2, name: 'iPhone 15 Pro Max', category: 'Điện thoại', price: 30000000, quantity: 8 },
  { id: 3, name: 'Samsung Galaxy S24', category: 'Điện thoại', price: 22000000, quantity: 20 },
  { id: 4, name: 'iPad Air M2', category: 'Máy tính bảng', price: 18000000, quantity: 5 },
  { id: 5, name: 'MacBook Air M3', category: 'Laptop', price: 28000000, quantity: 12 },
  { id: 6, name: 'AirPods Pro 2', category: 'Phụ kiện', price: 6000000, quantity: 0 },
  { id: 7, name: 'Samsung Galaxy Tab S9', category: 'Máy tính bảng', price: 15000000, quantity: 7 },
  { id: 8, name: 'Logitech MX Master 3', category: 'Phụ kiện', price: 2500000, quantity: 25 },
];

const initOrders = [
  {
    id: 'DH001',
    customerName: 'Nguyễn Văn A',
    phone: '0912345678',
    address: '123 Nguyễn Huệ, Q1, TP.HCM',
    products: [{ productId: 1, productName: 'Laptop Dell XPS 13', quantity: 1, price: 25000000 }],
    totalAmount: 25000000,
    status: 'Chờ xử lý',
    createdAt: '2024-01-15',
  },
];

/* ================= UTILS ================= */
const stockStatus = (q) =>
  q === 0 ? <Tag color="red">Hết hàng</Tag> : q <= 10 ? <Tag color="orange">Sắp hết</Tag> : <Tag color="green">Còn hàng</Tag>;

const getStockStatusKey = (q) => (q === 0 ? 'hethang' : q <= 10 ? 'saphet' : 'conhang');

export default () => {
  /* ================= STATE ================= */
  const [products, setProducts] = useState(
    () => JSON.parse(localStorage.getItem('products')) || initProducts
  );
  const [orders, setOrders] = useState(
    () => JSON.parse(localStorage.getItem('orders')) || initOrders
  );

  const [editingProduct, setEditingProduct] = useState(null);
  const [viewOrder, setViewOrder] = useState(null);
  const [openProductModal, setOpenProductModal] = useState(false);
  const [openOrderModal, setOpenOrderModal] = useState(false);

  // Filter states - Products
  const [searchProduct, setSearchProduct] = useState('');
  const [filterCategory, setFilterCategory] = useState(undefined);
  const [filterPrice, setFilterPrice] = useState([0, 35000000]);
  const [filterStockStatus, setFilterStockStatus] = useState(undefined);

  // Filter states - Orders
  const [searchOrder, setSearchOrder] = useState('');
  const [filterOrderStatus, setFilterOrderStatus] = useState(undefined);
  const [filterDateRange, setFilterDateRange] = useState(null);

  // Order form - selected products with quantity
  const [orderItems, setOrderItems] = useState([]);

  const [productForm] = Form.useForm();
  const [orderForm] = Form.useForm();

  /* ================= STORAGE ================= */
  useEffect(() => localStorage.setItem('products', JSON.stringify(products)), [products]);
  useEffect(() => localStorage.setItem('orders', JSON.stringify(orders)), [orders]);

  /* ================= CATEGORIES ================= */
  const categories = useMemo(
    () => [...new Set(products.map((p) => p.category))],
    [products]
  );

  /* ================= FORM SYNC ================= */
  useEffect(() => {
    if (openProductModal && editingProduct) {
      productForm.setFieldsValue({
        name: editingProduct.name,
        category: editingProduct.category,
        price: editingProduct.price,
        quantity: editingProduct.quantity,
      });
    }
  }, [openProductModal, editingProduct]);

  /* ================= HANDLERS ================= */
  const handleCloseProductModal = useCallback(() => {
    setOpenProductModal(false);
    setEditingProduct(null);
    productForm.resetFields();
  }, [productForm]);

  const handleSaveProduct = useCallback(() => {
    productForm.validateFields().then((values) => {
      if (!editingProduct) return;
      setProducts((prev) =>
        prev.map((p) => (p.id === editingProduct.id ? { ...p, ...values } : p))
      );
      message.success('Đã cập nhật sản phẩm');
      handleCloseProductModal();
    }).catch(() => {});
  }, [editingProduct, productForm, handleCloseProductModal]);

  const handleOrderProductSelect = useCallback(
    (productIds) => {
      const newItems = productIds.map((id) => {
        const existing = orderItems.find((i) => i.productId === id);
        if (existing) return existing;
        const p = products.find((x) => x.id === id);
        return { productId: id, productName: p.name, price: p.price, quantity: 1, maxQty: p.quantity };
      });
      setOrderItems(newItems);
    },
    [orderItems, products]
  );

  const handleOrderQuantityChange = useCallback((productId, quantity) => {
    setOrderItems((prev) =>
      prev.map((i) => (i.productId === productId ? { ...i, quantity } : i))
    );
  }, []);

  const handleRemoveOrderItem = useCallback((productId) => {
    setOrderItems((prev) => prev.filter((i) => i.productId !== productId));
  }, []);

  const handleCloseOrderModal = useCallback(() => {
    setOpenOrderModal(false);
    setOrderItems([]);
    orderForm.resetFields();
  }, [orderForm]);

  const orderTotalAmount = useMemo(
    () => orderItems.reduce((s, i) => s + i.quantity * i.price, 0),
    [orderItems]
  );

  const handleCreateOrder = useCallback(() => {
    orderForm.validateFields().then((v) => {
      if (orderItems.length === 0) {
        message.error('Vui lòng chọn ít nhất 1 sản phẩm');
        return;
      }
      const invalid = orderItems.find((i) => {
        const p = products.find((x) => x.id === i.productId);
        return i.quantity > (p?.quantity ?? 0);
      });
      if (invalid) {
        message.error(`Số lượng "${invalid.productName}" vượt quá tồn kho`);
        return;
      }
      const items = orderItems.map((i) => ({
        productId: i.productId,
        productName: i.productName,
        quantity: i.quantity,
        price: i.price,
      }));
      const total = items.reduce((s, i) => s + i.quantity * i.price, 0);
      const newId = 'DH' + String(orders.length + 1).padStart(3, '0');
      setOrders((prev) => [
        ...prev,
        {
          id: newId,
          customerName: v.customerName,
          phone: v.phone,
          address: v.address,
          products: items,
          totalAmount: total,
          status: 'Chờ xử lý',
          createdAt: moment().format('YYYY-MM-DD'),
        },
      ]);
      message.success('Tạo đơn hàng thành công');
      handleCloseOrderModal();
    }).catch(() => {});
  }, [orderItems, products, orders.length, orderForm, handleCloseOrderModal]);

  const handleOrderStatusChange = useCallback(
    (orderId, newStatus) => {
      const order = orders.find((o) => o.id === orderId);
      if (!order) return;
      const oldStatus = order.status;

      const deductStock = () => {
        setProducts((prev) =>
          prev.map((p) => {
            const item = order.products.find((i) => i.productId === p.id);
            if (!item) return p;
            return { ...p, quantity: p.quantity - item.quantity };
          })
        );
      };
      const returnStock = () => {
        setProducts((prev) =>
          prev.map((p) => {
            const item = order.products.find((i) => i.productId === p.id);
            if (!item) return p;
            return { ...p, quantity: p.quantity + item.quantity };
          })
        );
      };

      if (newStatus === 'Hoàn thành' && oldStatus !== 'Hoàn thành') {
        deductStock();
      } else if (oldStatus === 'Hoàn thành' && newStatus !== 'Hoàn thành') {
        returnStock();
      }

      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
      );
    },
    [orders]
  );

  /* ================= FILTERED DATA ================= */
  const filteredProducts = useMemo(() => {
    let list = [...products];
    if (searchProduct) {
      list = list.filter((p) =>
        p.name.toLowerCase().includes(searchProduct.toLowerCase())
      );
    }
    if (filterCategory) {
      list = list.filter((p) => p.category === filterCategory);
    }
    if (filterPrice && filterPrice.length === 2) {
      list = list.filter((p) => p.price >= filterPrice[0] && p.price <= filterPrice[1]);
    }
    if (filterStockStatus) {
      list = list.filter((p) => getStockStatusKey(p.quantity) === filterStockStatus);
    }
    return list;
  }, [products, searchProduct, filterCategory, filterPrice, filterStockStatus]);

  const filteredOrders = useMemo(() => {
    let list = [...orders];
    if (searchOrder) {
      const q = searchOrder.toLowerCase();
      list = list.filter(
        (o) =>
          o.customerName.toLowerCase().includes(q) || o.id.toLowerCase().includes(q)
      );
    }
    if (filterOrderStatus) {
      list = list.filter((o) => o.status === filterOrderStatus);
    }
    if (filterDateRange && filterDateRange[0] && filterDateRange[1]) {
      const [start, end] = filterDateRange;
      list = list.filter((o) => {
        const d = moment(o.createdAt);
        return d.isSameOrAfter(start, 'day') && d.isSameOrBefore(end, 'day');
      });
    }
    return list;
  }, [orders, searchOrder, filterOrderStatus, filterDateRange]);

  /* ================= DASHBOARD ================= */
  const dashboard = useMemo(
    () => ({
      totalProducts: products.length,
      totalInventoryValue: products.reduce((s, p) => s + p.price * p.quantity, 0),
      totalOrders: orders.length,
      revenue: orders
        .filter((o) => o.status === 'Hoàn thành')
        .reduce((s, o) => s + o.totalAmount, 0),
      ordersByStatus: {
        'Chờ xử lý': orders.filter((o) => o.status === 'Chờ xử lý').length,
        'Đang giao': orders.filter((o) => o.status === 'Đang giao').length,
        'Hoàn thành': orders.filter((o) => o.status === 'Hoàn thành').length,
        'Đã hủy': orders.filter((o) => o.status === 'Đã hủy').length,
      },
    }),
    [products, orders]
  );

  /* ================= PRODUCT COLUMNS ================= */
  const productColumns = [
    { title: 'STT', render: (_, __, i) => i + 1, width: 60 },
    {
      title: 'Tên sản phẩm',
      dataIndex: 'name',
      sorter: (a, b) => a.name.localeCompare(b.name),
    },
    { title: 'Danh mục', dataIndex: 'category' },
    {
      title: 'Giá',
      dataIndex: 'price',
      sorter: (a, b) => a.price - b.price,
      render: (v) => v.toLocaleString() + ' đ',
    },
    {
      title: 'Số lượng tồn kho',
      dataIndex: 'quantity',
      sorter: (a, b) => a.quantity - b.quantity,
    },
    { title: 'Trạng thái', render: (_, r) => stockStatus(r.quantity) },
    {
      title: 'Thao tác',
      render: (_, r) => (
        <Button
          type="link"
          onClick={() => {
            setEditingProduct(r);
            productForm.setFieldsValue(r);
            setOpenProductModal(true);
          }}
        >
          Sửa
        </Button>
      ),
    },
  ];

  /* ================= ORDER COLUMNS ================= */
  const orderColumns = [
    { title: 'Mã đơn hàng', dataIndex: 'id' },
    { title: 'Tên khách hàng', dataIndex: 'customerName' },
    { title: 'Số sản phẩm', render: (_, r) => r.products.length },
    {
      title: 'Tổng tiền',
      dataIndex: 'totalAmount',
      sorter: (a, b) => a.totalAmount - b.totalAmount,
      render: (v) => v.toLocaleString() + ' đ',
    },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      render: (_, r) => (
        <Select
          value={r.status}
          onChange={(st) => handleOrderStatusChange(r.id, st)}
          style={{ width: 140 }}
        >
          <Option value="Chờ xử lý">Chờ xử lý</Option>
          <Option value="Đang giao">Đang giao</Option>
          <Option value="Hoàn thành">Hoàn thành</Option>
          <Option value="Đã hủy">Đã hủy</Option>
        </Select>
      ),
    },
    {
      title: 'Ngày tạo',
      dataIndex: 'createdAt',
      sorter: (a, b) => new Date(a.createdAt) - new Date(b.createdAt),
    },
    {
      title: 'Thao tác',
      render: (_, r) => (
        <Button type="link" onClick={() => setViewOrder(r)}>
          Xem
        </Button>
      ),
    },
  ];

  return (
    <>
      {/* ================= DASHBOARD ================= */}
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={6}>
          <Card>
            <Statistic title="Tổng số sản phẩm" value={dashboard.totalProducts} />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Tổng giá trị tồn kho"
              value={dashboard.totalInventoryValue}
              formatter={(v) => v.toLocaleString() + ' đ'}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic title="Tổng số đơn hàng" value={dashboard.totalOrders} />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Doanh thu"
              value={dashboard.revenue}
              formatter={(v) => v.toLocaleString() + ' đ'}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={24}>
          <Card title="Đơn hàng theo trạng thái">
            <Row gutter={16}>
              <Col span={6}>
                <Badge count={dashboard.ordersByStatus['Chờ xử lý']} showZero>
                  <Tag color="default">Chờ xử lý</Tag>
                </Badge>
                <Progress
                  percent={
                    dashboard.totalOrders > 0
                      ? Math.round(
                          (dashboard.ordersByStatus['Chờ xử lý'] / dashboard.totalOrders) * 100
                        )
                      : 0
                  }
                  size="small"
                />
              </Col>
              <Col span={6}>
                <Badge count={dashboard.ordersByStatus['Đang giao']} showZero>
                  <Tag color="processing">Đang giao</Tag>
                </Badge>
                <Progress
                  percent={
                    dashboard.totalOrders > 0
                      ? Math.round(
                          (dashboard.ordersByStatus['Đang giao'] / dashboard.totalOrders) * 100
                        )
                      : 0
                  }
                  size="small"
                  status="active"
                />
              </Col>
              <Col span={6}>
                <Badge count={dashboard.ordersByStatus['Hoàn thành']} showZero>
                  <Tag color="success">Hoàn thành</Tag>
                </Badge>
                <Progress
                  percent={
                    dashboard.totalOrders > 0
                      ? Math.round(
                          (dashboard.ordersByStatus['Hoàn thành'] / dashboard.totalOrders) * 100
                        )
                      : 0
                  }
                  size="small"
                  strokeColor="#52c41a"
                />
              </Col>
              <Col span={6}>
                <Badge count={dashboard.ordersByStatus['Đã hủy']} showZero>
                  <Tag color="error">Đã hủy</Tag>
                </Badge>
                <Progress
                  percent={
                    dashboard.totalOrders > 0
                      ? Math.round(
                          (dashboard.ordersByStatus['Đã hủy'] / dashboard.totalOrders) * 100
                        )
                      : 0
                  }
                  size="small"
                  strokeColor="#ff4d4f"
                />
              </Col>
            </Row>
          </Card>
        </Col>
      </Row>

      <Tabs>
        {/* ================= TAB SẢN PHẨM ================= */}
        <TabPane tab="Quản lý Sản phẩm" key="1">
          <Card>
            <Row gutter={16} style={{ marginBottom: 16 }}>
              <Col span={6}>
                <Input.Search
                  placeholder="Tìm theo tên sản phẩm"
                  allowClear
                  value={searchProduct}
                  onSearch={setSearchProduct}
                  onChange={(e) => setSearchProduct(e.target.value)}
                />
              </Col>
              <Col span={6}>
                <Select
                  placeholder="Lọc theo danh mục"
                  style={{ width: '100%' }}
                  allowClear
                  value={filterCategory}
                  onChange={setFilterCategory}
                >
                  {categories.map((c) => (
                    <Option key={c} value={c}>
                      {c}
                    </Option>
                  ))}
                </Select>
              </Col>
              <Col span={6}>
                <Select
                  placeholder="Lọc theo trạng thái"
                  style={{ width: '100%' }}
                  allowClear
                  value={filterStockStatus}
                  onChange={setFilterStockStatus}
                >
                  <Option value="conhang">Còn hàng</Option>
                  <Option value="saphet">Sắp hết</Option>
                  <Option value="hethang">Hết hàng</Option>
                </Select>
              </Col>
              <Col span={6}>
                <div>
                  <span style={{ fontSize: 12 }}>Khoảng giá: </span>
                  <Slider
                    range
                    min={0}
                    max={35000000}
                    step={500000}
                    value={filterPrice}
                    onChange={setFilterPrice}
                    tipFormatter={(v) => (v / 1000000).toFixed(0) + ' tr'}
                  />
                </div>
              </Col>
            </Row>
            <Table
              rowKey="id"
              columns={productColumns}
              dataSource={filteredProducts}
              pagination={{ pageSize: 5 }}
            />
          </Card>
        </TabPane>

        {/* ================= TAB ĐƠN HÀNG ================= */}
        <TabPane tab="Quản lý Đơn hàng" key="2">
          <Card>
            <Button type="primary" onClick={() => setOpenOrderModal(true)} style={{ marginBottom: 16 }}>
              Tạo đơn hàng
            </Button>
            <Row gutter={16} style={{ marginBottom: 16 }}>
              <Col span={8}>
                <Input.Search
                  placeholder="Tìm theo tên KH hoặc mã đơn"
                  allowClear
                  value={searchOrder}
                  onSearch={setSearchOrder}
                  onChange={(e) => setSearchOrder(e.target.value)}
                />
              </Col>
              <Col span={8}>
                <Select
                  placeholder="Lọc theo trạng thái"
                  style={{ width: '100%' }}
                  allowClear
                  value={filterOrderStatus}
                  onChange={setFilterOrderStatus}
                >
                  <Option value="Chờ xử lý">Chờ xử lý</Option>
                  <Option value="Đang giao">Đang giao</Option>
                  <Option value="Hoàn thành">Hoàn thành</Option>
                  <Option value="Đã hủy">Đã hủy</Option>
                </Select>
              </Col>
              <Col span={8}>
                <RangePicker
                  style={{ width: '100%' }}
                  placeholder={['Từ ngày', 'Đến ngày']}
                  value={filterDateRange}
                  onChange={setFilterDateRange}
                />
              </Col>
            </Row>
            <Table
              rowKey="id"
              columns={orderColumns}
              dataSource={filteredOrders}
              pagination={{ pageSize: 5 }}
            />
          </Card>
        </TabPane>
      </Tabs>

      {/* ================= MODAL SỬA SẢN PHẨM ================= */}
      <Modal
        open={openProductModal}
        title="Sửa sản phẩm"
        okText="Lưu"
        destroyOnClose
        onCancel={handleCloseProductModal}
        onOk={handleSaveProduct}
      >
        <Form form={productForm} layout="vertical">
          <Form.Item
            name="name"
            label="Tên sản phẩm"
            rules={[{ required: true, message: 'Vui lòng nhập tên' }]}
          >
            <Input placeholder="Nhập tên sản phẩm" />
          </Form.Item>
          <Form.Item
            name="category"
            label="Danh mục"
            rules={[{ required: true, message: 'Vui lòng nhập danh mục' }]}
          >
            <Input placeholder="Nhập danh mục" />
          </Form.Item>
          <Form.Item
            name="price"
            label="Giá (đ)"
            rules={[{ required: true, message: 'Vui lòng nhập giá' }]}
          >
            <InputNumber min={0} style={{ width: '100%' }} placeholder="Nhập giá" />
          </Form.Item>
          <Form.Item
            name="quantity"
            label="Số lượng tồn kho"
            rules={[{ required: true, message: 'Vui lòng nhập số lượng' }]}
          >
            <InputNumber min={0} style={{ width: '100%' }} placeholder="Nhập số lượng" />
          </Form.Item>
        </Form>
      </Modal>

      {/* ================= MODAL TẠO ĐƠN HÀNG ================= */}
      <Modal
        open={openOrderModal}
        title="Tạo đơn hàng mới"
        okText="Tạo đơn"
        width={600}
        destroyOnClose
        onCancel={handleCloseOrderModal}
        onOk={handleCreateOrder}
      >
        <Form form={orderForm} layout="vertical">
          <Form.Item
            name="customerName"
            label="Tên khách hàng"
            rules={[{ required: true, message: 'Vui lòng nhập tên' }]}
          >
            <Input placeholder="Nhập tên khách hàng" />
          </Form.Item>
          <Form.Item
            name="phone"
            label="Số điện thoại"
            rules={[
              { required: true, message: 'Vui lòng nhập SĐT' },
              { pattern: /^[0-9]{10,11}$/, message: 'SĐT phải 10-11 số' },
            ]}
          >
            <Input placeholder="Nhập số điện thoại 10-11 số" />
          </Form.Item>
          <Form.Item
            name="address"
            label="Địa chỉ"
            rules={[{ required: true, message: 'Vui lòng nhập địa chỉ' }]}
          >
            <Input placeholder="Nhập địa chỉ giao hàng" />
          </Form.Item>

          <Form.Item
            label="Chọn sản phẩm (chọn nhiều)"
            required
          >
            <Select
              mode="multiple"
              placeholder="Chọn sản phẩm"
              value={orderItems.map((i) => i.productId)}
              onChange={handleOrderProductSelect}
              style={{ width: '100%' }}
            >
              {products
                .filter((p) => p.quantity > 0)
                .map((p) => (
                  <Option key={p.id} value={p.id} disabled={p.quantity === 0}>
                    {p.name} - Tồn: {p.quantity}
                  </Option>
                ))}
            </Select>
          </Form.Item>

          {orderItems.length > 0 && (
            <>
              <div style={{ marginBottom: 8, fontWeight: 500 }}>Số lượng đặt mỗi sản phẩm:</div>
              {orderItems.map((item) => {
                const p = products.find((x) => x.id === item.productId);
                const maxQty = p?.quantity ?? 0;
                return (
                  <Row gutter={8} key={item.productId} align="middle" style={{ marginBottom: 8 }}>
                    <Col span={12}>{item.productName}</Col>
                    <Col span={8}>
                      <InputNumber
                        min={1}
                        max={maxQty}
                        value={item.quantity}
                        onChange={(v) => handleOrderQuantityChange(item.productId, v)}
                      />
                      <span style={{ marginLeft: 4, fontSize: 12 }}>/ {maxQty}</span>
                    </Col>
                    <Col span={4}>
                      <Button
                        type="link"
                        danger
                        size="small"
                        onClick={() => handleRemoveOrderItem(item.productId)}
                      >
                        Xóa
                      </Button>
                    </Col>
                  </Row>
                );
              })}
              <div style={{ marginTop: 16, fontWeight: 600 }}>
                Tổng tiền: {orderTotalAmount.toLocaleString()} đ
              </div>
            </>
          )}
        </Form>
      </Modal>

      {/* ================= MODAL CHI TIẾT ĐƠN HÀNG ================= */}
      <Modal
        open={!!viewOrder}
        title="Chi tiết đơn hàng"
        footer={null}
        onCancel={() => setViewOrder(null)}
      >
        {viewOrder && (
          <div>
            <h4>Thông tin khách hàng</h4>
            <p><strong>Họ tên:</strong> {viewOrder.customerName}</p>
            <p><strong>Số điện thoại:</strong> {viewOrder.phone}</p>
            <p><strong>Địa chỉ:</strong> {viewOrder.address}</p>
            <h4 style={{ marginTop: 16 }}>Danh sách sản phẩm</h4>
            {viewOrder.products.map((p) => (
              <p key={p.productId}>
                {p.productName} × {p.quantity} = {(p.quantity * p.price).toLocaleString()} đ
              </p>
            ))}
            <p style={{ fontWeight: 600, marginTop: 16 }}>
              Tổng đơn hàng: {viewOrder.totalAmount.toLocaleString()} đ
            </p>
            <p><strong>Trạng thái:</strong> {viewOrder.status}</p>
            <p><strong>Ngày tạo:</strong> {viewOrder.createdAt}</p>
          </div>
        )}
      </Modal>
    </>
  );
};
