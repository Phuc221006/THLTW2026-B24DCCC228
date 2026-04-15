import React, { useState } from 'react';
import { Button, Card, Col, DatePicker, Divider, Form, Input, InputNumber, message, Modal, Popconfirm, Row, Select, Space, Table, Tag, Typography } from 'antd';
import { DeleteOutlined, EditOutlined, PlusOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';

const { Title, Text } = Typography;

// Kiểu dữ liệu cho trạng thái đơn hàng
type TrangThaiDonHang = 'Chờ xác nhận' | 'Đang giao' | 'Hoàn thành' | 'Hủy';

type KhachHang = {
  id: string;
  name: string;
};

// Thông tin sản phẩm có trong cửa hàng
type SanPham = {
  id: string;
  name: string;
  price: number;
};

type SanPhamTrongDonHang = {
  productId: string;
  productName: string;
  price: number;
  quantity: number;
};

type DonHang = {
  id: string;
  orderCode: string;
  customerId: string;
  customerName: string;
  orderDate: string;
  items: SanPhamTrongDonHang[];
  totalAmount: number;
  status: TrangThaiDonHang;
};

type KieuFormDonHang = {
  orderCode: string;
  customerId: string;
  orderDate: any;
  status: TrangThaiDonHang;
  items: Array<{ productId: string; quantity: number }>;
};

const khachHangs: KhachHang[] = [
  { id: 'c1', name: 'Nguyễn Văn A' },
  { id: 'c2', name: 'Trần Thị B' },
  { id: 'c3', name: 'Lê Thị C' },
  { id: 'c4', name: 'Phạm Văn D' },
];

const sanPhams: SanPham[] = [
  { id: 'p1', name: 'Áo sơ mi', price: 120000 },
  { id: 'p2', name: 'Quần tây', price: 180000 },
  { id: 'p3', name: 'Giày thể thao', price: 450000 },
  { id: 'p4', name: 'Túi xách', price: 320000 },
  { id: 'p5', name: 'Mũ lưỡi trai', price: 90000 },
];

// Danh sách trạng thái dùng để lọc và chọn trong form
const danhSachTrangThai: TrangThaiDonHang[] = ['Chờ xác nhận', 'Đang giao', 'Hoàn thành', 'Hủy'];

// Dữ liệu mẫu đơn hàng ban đầu
const danhSachDonHangGoc: DonHang[] = [
  {
    id: 'o1',
    orderCode: 'DH001',
    customerId: 'c1',
    customerName: 'Nguyễn Văn A',
    orderDate: '2026-04-05',
    items: [
      { productId: 'p1', productName: 'Áo sơ mi', price: 120000, quantity: 2 },
      { productId: 'p3', productName: 'Giày thể thao', price: 450000, quantity: 1 },
    ],
    totalAmount: 690000,
    status: 'Chờ xác nhận',
  },
  {
    id: 'o2',
    orderCode: 'DH002',
    customerId: 'c2',
    customerName: 'Trần Thị B',
    orderDate: '2026-04-01',
    items: [
      { productId: 'p2', productName: 'Quần tây', price: 180000, quantity: 1 },
      { productId: 'p5', productName: 'Mũ lưỡi trai', price: 90000, quantity: 2 },
    ],
    totalAmount: 360000,
    status: 'Đang giao',
  },
];

function formatCurrency(value: number) {
  return value.toLocaleString('vi-VN', {
    style: 'currency',
    currency: 'VND',
  });
}

const laySanPhamTheoId = (id: string) => sanPhams.find((sanPham) => sanPham.id === id);
const layKhachHangTheoId = (id: string) => khachHangs.find((khachHang) => khachHang.id === id);

function KTGK() {
  const [donHangs, setDonHangs] = useState<DonHang[]>(danhSachDonHangGoc);
  const [hienThiModal, setHienThiModal] = useState(false);
  const [donHangDangSua, setDonHangDangSua] = useState<DonHang | null>(null);
  const [tuKhoa, setTuKhoa] = useState('');
  const [locTrangThai, setLocTrangThai] = useState<string>('all');
  const [thuTuSapXep, setThuTuSapXep] = useState<string>('orderDate_desc');
  const [form] = Form.useForm<KieuFormDonHang>();
  const [itemsInForm, setItemsInForm] = useState<Array<{ productId: string; quantity: number }>>([
    { productId: sanPhams[0].id, quantity: 1 },
  ]);
  const [tongTienTrongForm, setTongTienTrongForm] = useState<number>(tinhTongTien(itemsInForm));

  // Hàm Ant Design Form sẽ gọi mỗi khi giá trị trong form thay đổi
  function handleFormValuesChange(_: any, allValues: any) {
    const items = allValues.items || [];
    setItemsInForm(items);
    setTongTienTrongForm(tinhTongTien(items));
  }

  // Chuẩn hóa từ khóa để lọc đơn hàng
  const normalizedSearch = tuKhoa.trim().toLowerCase();
  let donHangHienThi = donHangs.filter((donHang) => {
    const matchesSearch =
      !normalizedSearch ||
      donHang.orderCode.toLowerCase().includes(normalizedSearch) ||
      donHang.customerName.toLowerCase().includes(normalizedSearch);
    const matchesStatus = locTrangThai === 'all' || donHang.status === locTrangThai;
    return matchesSearch && matchesStatus;
  });

  const [field, direction] = thuTuSapXep.split('_');
  donHangHienThi = [...donHangHienThi].sort((a, b) => {
    if (field === 'orderDate') {
      const diff = new Date(a.orderDate).valueOf() - new Date(b.orderDate).valueOf();
      return direction === 'asc' ? diff : -diff;
    }
    if (field === 'totalAmount') {
      const diff = a.totalAmount - b.totalAmount;
      return direction === 'asc' ? diff : -diff;
    }
    return 0;
  });

  // Mở modal để thêm đơn hàng mới
  function moModalThem() {
    setDonHangDangSua(null);
    const defaultItems = [{ productId: sanPhams[0].id, quantity: 1 }];
    setItemsInForm(defaultItems);
    setTongTienTrongForm(tinhTongTien(defaultItems));
    form.resetFields();
    form.setFieldsValue({
      status: 'Chờ xác nhận',
      orderDate: dayjs(),
      items: defaultItems,
    });
    setHienThiModal(true);
  }

  // Mở modal để sửa đơn hàng đã có
  function moModalSua(order: DonHang) {
    const items = order.items.map((item) => ({ productId: item.productId, quantity: item.quantity }));
    setDonHangDangSua(order);
    setItemsInForm(items);
    setTongTienTrongForm(tinhTongTien(items));
    form.setFieldsValue({
      orderCode: order.orderCode,
      customerId: order.customerId,
      orderDate: dayjs(order.orderDate),
      status: order.status,
      items,
    });
    setHienThiModal(true);
  }

  // Đóng modal và reset form
  function dongModal() {
    setHienThiModal(false);
    setDonHangDangSua(null);
    form.resetFields();
  }

  // Tính tổng tiền theo sản phẩm và số lượng trong form
  function tinhTongTien(items: Array<{ productId: string; quantity: number }>) {
    return items.reduce((sum, item) => {
      const sanPham = laySanPhamTheoId(item.productId);
      if (!sanPham || !item.quantity) {
        return sum;
      }
      return sum + sanPham.price * item.quantity;
    }, 0);
  }

  // Lưu đơn hàng: xử lý thêm mới hoặc cập nhật
  function luuDonHang(values: KieuFormDonHang) {
    console.log('Dữ liệu form: ', values);
    const maDon = values.orderCode.trim();
    const duplicate = donHangs.some(
      (donHang) => donHang.orderCode.toLowerCase() === maDon.toLowerCase() && donHang.id !== donHangDangSua?.id
    );
    if (duplicate) {
      message.error('Mã đơn hàng đã tồn tại. Vui lòng chọn mã khác.');
      return;
    }

    const items = values.items || [];
    if (items.length === 0) {
      message.error('Đơn hàng phải có ít nhất một sản phẩm.');
      return;
    }

    const invalidItem = items.find((item) => !item.productId || !item.quantity || item.quantity <= 0);
    if (invalidItem) {
      message.error('Các sản phẩm trong đơn hàng phải được chọn và số lượng phải lớn hơn 0.');
      return;
    }
    // Kiểm tra trùng sản phẩm trong cùng 1 đơn
    const danhSachIdSanPham = items.map(item => item.productId);
    const coSanPhamTrung = new Set(danhSachIdSanPham).size !== danhSachIdSanPham.length;

    if (coSanPhamTrung) {
      message.error('Bạn đang chọn trùng sản phẩm trong đơn. Vui lòng gộp số lượng lại!');
      return;
    }

    const donHangItems: SanPhamTrongDonHang[] = items.map((item) => {
      const sanPham = laySanPhamTheoId(item.productId)!;
      return {
        productId: sanPham.id,
        productName: sanPham.name,
        price: sanPham.price,
        quantity: item.quantity,
      };
    });

    const totalAmount = tinhTongTien(items);
    const khachHang = layKhachHangTheoId(values.customerId);
    if (!khachHang) {
      message.error('Khách hàng không hợp lệ.');
      return;
    }

    const newDonHang: DonHang = {
      id: donHangDangSua?.id ?? `o-${Date.now()}`,
      orderCode: maDon,
      customerId: khachHang.id,
      customerName: khachHang.name,
      orderDate: values.orderDate.format('YYYY-MM-DD'),
      items: donHangItems,
      totalAmount,
      status: values.status,
    };

    setDonHangs((prev) => {
      if (donHangDangSua) {
        return prev.map((donHang) => (donHang.id === donHangDangSua.id ? newDonHang : donHang));
      }
      return [...prev, newDonHang];
    });

    message.success(donHangDangSua ? 'Cập nhật đơn hàng thành công.' : 'Tạo đơn hàng mới thành công.');
    dongModal();
  };

  // Hủy đơn chỉ khi trạng thái là Chờ xác nhận
  function huyDonHang(order: DonHang) {
    if (order.status !== 'Chờ xác nhận') {
      message.warning('Chỉ có đơn ở trạng thái Chờ xác nhận mới được hủy.');
      return;
    }

    setDonHangs((prev) => prev.map((item) => (item.id === order.id ? { ...item, status: 'Hủy' } : item)));
    message.success('Đã hủy đơn hàng.');
  }


  // Định nghĩa các cột hiển thị trong bảng đơn hàng
  const columns = [
    {
      title: 'Mã đơn hàng',
      dataIndex: 'orderCode',
      key: 'orderCode',
      sorter: true,
      render: (value: string) => <Text strong>{value}</Text>,
    },
    {
      title: 'Khách hàng',
      dataIndex: 'customerName',
      key: 'customerName',
    },
    {
      title: 'Ngày đặt hàng',
      dataIndex: 'orderDate',
      key: 'orderDate',
      sorter: true,
    },
    {
      title: 'Tổng tiền',
      dataIndex: 'totalAmount',
      key: 'totalAmount',
      render: (value: number) => formatCurrency(value),
      sorter: true,
    },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      key: 'status',
      render: (status: TrangThaiDonHang) => {
        const color =
          status === 'Chờ xác nhận'
            ? 'blue'
            : status === 'Đang giao'
            ? 'orange'
            : status === 'Hoàn thành'
            ? 'green'
            : 'red';
        return <Tag color={color}>{status}</Tag>;
      },
    },
    {
      title: 'Thao tác',
      key: 'actions',
      render: (_: any, record: DonHang) => (
        <Space>
          <Button type="link" icon={<EditOutlined />} onClick={() => moModalSua(record)}>
            Sửa
          </Button>
          <Popconfirm
            title="Bạn có chắc muốn hủy đơn hàng này?"
            onConfirm={() => huyDonHang(record)}
            okText="Có"
            cancelText="Không"
            disabled={record.status !== 'Chờ xác nhận'}
          >
            <Button type="link" danger disabled={record.status !== 'Chờ xác nhận'} icon={<DeleteOutlined />}>
              Hủy
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div style={{ padding: 24 }}>
      <Card>
        <Title level={4}>Quản lý đơn hàng</Title>
        <Text>
          Hiển thị danh sách đơn hàng, tìm kiếm theo mã đơn hàng hoặc khách hàng, lọc trạng thái, sắp xếp theo ngày đặt hàng hoặc tổng tiền.
        </Text>

        <Divider />

        <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
          <Col xs={24} md={10}>
            <Input.Search
              placeholder="Tìm theo mã đơn hàng hoặc khách hàng"
              allowClear
              enterButton="Tìm"
              value={tuKhoa}
              onChange={(event) => setTuKhoa(event.target.value)}
            />
          </Col>
          <Col xs={24} md={6}>
            <Select
              value={locTrangThai}
              style={{ width: '100%' }}
              onChange={(value) => setLocTrangThai(value)}
            >
              <Select.Option value="all">Tất cả trạng thái</Select.Option>
              {danhSachTrangThai.map((status) => (
                <Select.Option key={status} value={status}>
                  {status}
                </Select.Option>
              ))}
            </Select>
          </Col>
          <Col xs={24} md={6}>
            <Select value={thuTuSapXep} style={{ width: '100%' }} onChange={(value) => setThuTuSapXep(value)}>
              <Select.Option value="orderDate_desc">Ngày đặt hàng giảm</Select.Option>
              <Select.Option value="orderDate_asc">Ngày đặt hàng tăng</Select.Option>
              <Select.Option value="totalAmount_desc">Tổng tiền giảm</Select.Option>
              <Select.Option value="totalAmount_asc">Tổng tiền tăng</Select.Option>
            </Select>
          </Col>
          <Col xs={24} md={2}>
            <Button type="primary" icon={<PlusOutlined />} onClick={moModalThem} block>
              Thêm
            </Button>
          </Col>
        </Row>

        <Table
          rowKey="id"
          dataSource={donHangHienThi}
          columns={columns}
          pagination={{ pageSize: 6 }}
          expandable={{
            expandedRowRender: (donHang: DonHang) => (
              <Table
                rowKey="productId"
                size="small"
                columns={[
                  { title: 'Sản phẩm', dataIndex: 'productName', key: 'productName' },
                  {
                    title: 'Số lượng',
                    dataIndex: 'quantity',
                    key: 'quantity',
                  },
                  {
                    title: 'Đơn giá',
                    dataIndex: 'price',
                    key: 'price',
                    render: (price: number) => formatCurrency(price),
                  },
                  {
                    title: 'Thành tiền',
                    key: 'lineTotal',
                    render: (_: any, item: SanPhamTrongDonHang) => formatCurrency(item.price * item.quantity),
                  },
                ]}
                dataSource={donHang.items}
                pagination={false}
              />
            ),
            rowExpandable: (donHang) => donHang.items.length > 0,
          }}
        />
      </Card>

      <Modal
        title={donHangDangSua ? 'Cập nhật đơn hàng' : 'Thêm đơn hàng'}
        visible={hienThiModal}
        onCancel={dongModal}
        onOk={() => form.submit()}
        width={760}
        okText={donHangDangSua ? 'Cập nhật' : 'Tạo'}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={luuDonHang}
          onValuesChange={handleFormValuesChange}
          requiredMark={false}
        >
          <Row gutter={16}>
            <Col xs={24} md={12}>
              <Form.Item
                name="orderCode"
                label="Mã đơn hàng"
                rules={[{ required: true, message: 'Vui lòng nhập mã đơn hàng.' }]}
              >
                <Input placeholder="Nhập mã đơn hàng" />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item
                name="customerId"
                label="Khách hàng"
                rules={[{ required: true, message: 'Vui lòng chọn khách hàng.' }]}
              >
                <Select placeholder="Chọn khách hàng">
                  {khachHangs.map((khachHang) => (
                    <Select.Option key={khachHang.id} value={khachHang.id}>
                      {khachHang.name}
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col xs={24} md={12}>
              <Form.Item
                name="orderDate"
                label="Ngày đặt hàng"
                rules={[{ required: true, message: 'Vui lòng chọn ngày đặt hàng.' }]}
              >
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item
                name="status"
                label="Trạng thái đơn hàng"
                rules={[{ required: true, message: 'Vui lòng chọn trạng thái đơn hàng.' }]}
              >
                <Select placeholder="Chọn trạng thái">
                  {danhSachTrangThai.map((status) => (
                    <Select.Option key={status} value={status}>
                      {status}
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Divider />

          <Form.List name="items" initialValue={itemsInForm}> 
            {(fields, { add, remove }) => (
              <>
                <div style={{ marginBottom: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Text strong>Danh sách sản phẩm</Text>
                  <Button type="dashed" onClick={() => add({ productId: sanPhams[0].id, quantity: 1 })} icon={<PlusOutlined />}>
                    Thêm sản phẩm
                  </Button>
                </div>
                {fields.map((field) => (
                  <Space key={field.key} align="baseline" style={{ display: 'flex', marginBottom: 8 }}>
                    <Form.Item
                      {...field}
                      name={[field.name, 'productId']}
                      fieldKey={[(field.fieldKey ?? field.key) as React.Key, 'productId']}
                      rules={[{ required: true, message: 'Chọn sản phẩm.' }]}
                    >
                      <Select style={{ width: 260 }} placeholder="Chọn sản phẩm">
                        {sanPhams.map((sanPham) => (
                          <Select.Option key={sanPham.id} value={sanPham.id}>
                            {sanPham.name} - {formatCurrency(sanPham.price)}
                          </Select.Option>
                        ))}
                      </Select>
                    </Form.Item>

                    <Form.Item
                      {...field}
                      name={[field.name, 'quantity']}
                      fieldKey={[(field.fieldKey ?? field.key) as React.Key, 'quantity']}
                      rules={[{ required: true, message: 'Nhập số lượng.' }]}
                    >
                      <InputNumber min={1} placeholder="Số lượng" />
                    </Form.Item>

                    <Button type="link" danger onClick={() => remove(field.name)}>
                      Xóa
                    </Button>
                  </Space>
                ))}
              </>
            )}
          </Form.List>

          <Divider />

          <Row justify="space-between" align="middle">
            <Col>
              <Text strong>Tổng tiền đơn hàng:</Text>
            </Col>
            <Col>
              <Text strong style={{ fontSize: 16 }}>
                {formatCurrency(tongTienTrongForm)}
              </Text>
            </Col>
          </Row>
        </Form>
      </Modal>
    </div>
  );
};

export default KTGK;
