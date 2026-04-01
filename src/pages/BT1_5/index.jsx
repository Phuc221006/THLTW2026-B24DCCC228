import React, { useState, useMemo } from 'react';
import {
  Card,
  Tabs,
  Button,
  Table,
  Modal,
  Form,
  Input,
  Select,
  DatePicker,
  Space,
  Tag,
  Popconfirm,
  Drawer,
  Statistic,
  Row,
  Col,
  Checkbox,
  message,
  Timeline,
  Tooltip,
  Empty,
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  EyeOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  UndoOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer } from 'recharts';
import styles from './index.less';

// ==================== MODELS ====================
// Club Model
const clubSchema = {
  id: '', // string
  avatar: '', // string - emoji or URL
  name: '', // string - club name
  foundingDate: '', // string - YYYY-MM-DD
  description: '', // string - club description
  manager: '', // string - manager name
  active: true, // boolean
};

// Registration Request Model
const requestSchema = {
  id: '', // string
  fullName: '', // string
  email: '', // string
  phone: '', // string
  gender: '', // string - Nam/Nữ/Khác
  address: '', // string
  specialty: '', // string
  clubId: '', // string - foreign key
  reason: '', // string
  status: 'Pending', // string - Pending/Approved/Rejected
  rejectionReason: '', // string - optional
  appliedDate: '', // string - YYYY-MM-DD
  histories: [], // array - action history
};

// Member Model
const memberSchema = {
  id: '', // string
  fullName: '', // string
  email: '', // string
  phone: '', // string
  gender: '', // string
  address: '', // string
  specialty: '', // string
  clubId: '', // string
  joinDate: '', // string - YYYY-MM-DD
};

// ==================== MAIN COMPONENT ====================
const ClubManagementPage = () => {
  // Data State
  const [clubs, setClubs] = useState([]);
  const [requests, setRequests] = useState([]);
  const [members, setMembers] = useState([]);

  // UI State
  const [activeTab, setActiveTab] = useState('clubs');
  const [clubModalVisible, setClubModalVisible] = useState(false);
  const [editingClub, setEditingClub] = useState(null);
  const [requestDrawerVisible, setRequestDrawerVisible] = useState(false);
  const [editingRequest, setEditingRequest] = useState(null);
  const [membersDrawerVisible, setMembersDrawerVisible] = useState(false);
  const [currentClubForMembers, setCurrentClubForMembers] = useState(null);
  const [historyDrawerVisible, setHistoryDrawerVisible] = useState(false);
  const [selectedHistoryRequest, setSelectedHistoryRequest] = useState(null);
  const [changeClubDrawerVisible, setChangeClubDrawerVisible] = useState(false);
  const [selectedRequestKeys, setSelectedRequestKeys] = useState([]);
  const [selectedMemberKeys, setSelectedMemberKeys] = useState([]);
  const [targetClubId, setTargetClubId] = useState('');
  const [searchClub, setSearchClub] = useState('');
  const [searchRequest, setSearchRequest] = useState('');
  const [searchMember, setSearchMember] = useState('');

  // Form instances
  const [clubForm] = Form.useForm();
  const [requestForm] = Form.useForm();
  const [rejectionForm] = Form.useForm();

  // Initialize mock data
  React.useEffect(() => {
    const mockClubs = [
      {
        id: '1',
        avatar: '🎭',
        name: 'CLB Kịch',
        foundingDate: '2023-01-15',
        description: 'Câu lạc bộ biểu diễn kịch sân khấu',
        manager: 'Nguyễn Văn A',
        active: true,
      },
      {
        id: '2',
        avatar: '⚽',
        name: 'CLB Thể thao',
        foundingDate: '2023-02-20',
        description: 'Câu lạc bộ phát triển kỹ năng thể thao',
        manager: 'Trần Thị B',
        active: true,
      },
      {
        id: '3',
        avatar: '🎨',
        name: 'CLB Nghệ thuật',
        foundingDate: '2023-03-10',
        description: 'Câu lạc bộ dành cho những người yêu thích hội họa',
        manager: 'Lê Văn C',
        active: true,
      },
    ];

    const mockRequests = [
      {
        id: '1',
        fullName: 'Đào Minh D',
        email: 'daoMinh@email.com',
        phone: '0987654321',
        gender: 'Nam',
        address: 'Hà Nội',
        specialty: 'Diễn xuất',
        clubId: '1',
        reason: 'Tôi yêu thích kịch và muốn phát triển kỹ năng diễn xuất',
        status: 'Pending',
        rejectionReason: '',
        appliedDate: '2025-04-01',
        histories: [],
      },
      {
        id: '2',
        fullName: 'Phạm Thị E',
        email: 'phamThi@email.com',
        phone: '0912345678',
        gender: 'Nữ',
        address: 'TP HCM',
        specialty: 'Bóng đá',
        clubId: '2',
        reason: 'Đam mê thể thao, muốn tham gia CLB',
        status: 'Approved',
        rejectionReason: '',
        appliedDate: '2025-03-28',
        histories: [
          {
            id: '1',
            action: 'Approved',
            actor: 'Admin',
            timestamp: '2025-03-29 09:30',
          },
        ],
      },
    ];

    const mockMembers = [
      {
        id: '2',
        fullName: 'Phạm Thị E',
        email: 'phamThi@email.com',
        phone: '0912345678',
        gender: 'Nữ',
        address: 'TP HCM',
        specialty: 'Bóng đá',
        clubId: '2',
        joinDate: '2025-03-29',
      },
    ];

    setClubs(mockClubs);
    setRequests(mockRequests);
    setMembers(mockMembers);
  }, []);

  // Calculate statistics
  const statistics = useMemo(() => {
    const clubStats = clubs.map((club) => {
      const clubRequests = requests.filter((r) => r.clubId === club.id);
      return {
        clubName: club.name,
        pending: clubRequests.filter((r) => r.status === 'Pending').length,
        approved: clubRequests.filter((r) => r.status === 'Approved').length,
        rejected: clubRequests.filter((r) => r.status === 'Rejected').length,
      };
    });

    return {
      totalClubs: clubs.length,
      pendingRequests: requests.filter((r) => r.status === 'Pending').length,
      approvedRequests: requests.filter((r) => r.status === 'Approved').length,
      rejectedRequests: requests.filter((r) => r.status === 'Rejected').length,
      clubStats,
    };
  }, [clubs, requests]);

  // Filter functions
  const filteredClubs = clubs.filter(
    (c) =>
      c.name.toLowerCase().includes(searchClub.toLowerCase()) ||
      c.manager.toLowerCase().includes(searchClub.toLowerCase())
  );

  const filteredRequests = requests.filter(
    (r) =>
      r.fullName.toLowerCase().includes(searchRequest.toLowerCase()) ||
      r.email.toLowerCase().includes(searchRequest.toLowerCase()) ||
      r.phone.includes(searchRequest)
  );

  const filteredMembers = members.filter(
    (m) =>
      m.fullName.toLowerCase().includes(searchMember.toLowerCase()) ||
      m.email.toLowerCase().includes(searchMember.toLowerCase())
  );

  // ==================== CLUB FUNCTIONS ====================
  const handleAddClub = () => {
    setEditingClub(null);
    clubForm.resetFields();
    setClubModalVisible(true);
  };

  const handleEditClub = (club) => {
    setEditingClub(club);
    clubForm.setFieldsValue({
      ...club,
      foundingDate: dayjs(club.foundingDate),
    });
    setClubModalVisible(true);
  };

  const handleSaveClub = async (values) => {
    const formData = {
      ...values,
      foundingDate: values.foundingDate.format('YYYY-MM-DD'),
    };

    if (!editingClub) {
      const newClub = {
        id: `club_${Date.now()}`,
        ...formData,
      };
      setClubs([...clubs, newClub]);
      message.success('Thêm câu lạc bộ thành công');
    } else {
      setClubs(clubs.map((c) => (c.id === editingClub.id ? { ...c, ...formData } : c)));
      message.success('Cập nhật câu lạc bộ thành công');
    }

    setClubModalVisible(false);
    clubForm.resetFields();
  };

  const handleDeleteClub = (clubId) => {
    setClubs(clubs.filter((c) => c.id !== clubId));
    message.success('Xóa câu lạc bộ thành công');
  };

  const handleViewClubMembers = (club) => {
    setCurrentClubForMembers(club);
    setMembersDrawerVisible(true);
  };

  const clubColumns = [
    {
      title: 'Ảnh đại diện',
      dataIndex: 'avatar',
      key: 'avatar',
      width: 80,
      render: (avatar) => <span style={{ fontSize: '24px' }}>{avatar || '📋'}</span>,
    },
    {
      title: 'Tên câu lạc bộ',
      dataIndex: 'name',
      key: 'name',
      sorter: (a, b) => a.name.localeCompare(b.name),
    },
    {
      title: 'Ngày thành lập',
      dataIndex: 'foundingDate',
      key: 'foundingDate',
      sorter: (a, b) =>
        new Date(a.foundingDate).getTime() - new Date(b.foundingDate).getTime(),
    },
    {
      title: 'Chủ nhiệm CLB',
      dataIndex: 'manager',
      key: 'manager',
    },
    {
      title: 'Hoạt động',
      dataIndex: 'active',
      key: 'active',
      render: (active) => (
        <Tag color={active ? 'green' : 'default'}>{active ? 'Có' : 'Không'}</Tag>
      ),
    },
    {
      title: 'Thao tác',
      key: 'action',
      render: (_, record) => (
        <Space size="small">
          <Tooltip title="Chỉnh sửa">
            <Button
              type="primary"
              size="small"
              icon={<EditOutlined />}
              onClick={() => handleEditClub(record)}
            />
          </Tooltip>
          <Tooltip title="Xem thành viên">
            <Button
              type="default"
              size="small"
              icon={<EyeOutlined />}
              onClick={() => handleViewClubMembers(record)}
            />
          </Tooltip>
          <Popconfirm
            title="Xóa câu lạc bộ"
            description="Bạn có chắc chắn muốn xóa?"
            onConfirm={() => handleDeleteClub(record.id)}
            okText="Xóa"
            cancelText="Hủy"
          >
            <Button danger size="small" icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  // ==================== REQUEST FUNCTIONS ====================
  const handleAddRequest = () => {
    setEditingRequest(null);
    requestForm.resetFields();
    setRequestDrawerVisible(true);
  };

  const handleEditRequest = (request) => {
    setEditingRequest(request);
    requestForm.setFieldsValue({
      ...request,
      appliedDate: dayjs(request.appliedDate),
    });
    setRequestDrawerVisible(true);
  };

  const handleSaveRequest = async (values) => {
    const formData = {
      ...values,
      appliedDate: values.appliedDate.format('YYYY-MM-DD'),
    };

    if (!editingRequest) {
      const newRequest = {
        id: `req_${Date.now()}`,
        ...formData,
        status: 'Pending',
        histories: [],
        rejectionReason: '',
      };
      setRequests([...requests, newRequest]);
      message.success('Thêm đơn đăng ký thành công');
    } else {
      setRequests(
        requests.map((r) => (r.id === editingRequest.id ? { ...r, ...formData } : r))
      );
      message.success('Cập nhật đơn đăng ký thành công');
    }

    setRequestDrawerVisible(false);
    requestForm.resetFields();
  };

  const handleDeleteRequest = (requestId) => {
    setRequests(requests.filter((r) => r.id !== requestId));
    message.success('Xóa đơn đăng ký thành công');
  };

  const handleApproveRequest = (requestId) => {
    setRequests(
      requests.map((r) => {
        if (r.id === requestId && r.status === 'Pending') {
          const newHistory = {
            id: `history_${Date.now()}`,
            action: 'Approved',
            actor: 'Admin',
            timestamp: dayjs().format('YYYY-MM-DD HH:mm'),
          };

          const newMember = {
            id: `member_${Date.now()}`,
            fullName: r.fullName,
            email: r.email,
            phone: r.phone,
            gender: r.gender,
            address: r.address,
            specialty: r.specialty,
            clubId: r.clubId,
            joinDate: dayjs().format('YYYY-MM-DD'),
          };
          setMembers((prev) => [...prev, newMember]);

          return {
            ...r,
            status: 'Approved',
            histories: [...r.histories, newHistory],
          };
        }
        return r;
      })
    );
    message.success('Duyệt đơn đăng ký thành công');
  };

  const handleBulkApprove = () => {
    Modal.confirm({
      title: 'Duyệt đơn đăng ký',
      content: `Bạn có chắc chắn muốn duyệt ${selectedRequestKeys.length} đơn?`,
      okText: 'Duyệt',
      cancelText: 'Hủy',
      onOk: () => {
        selectedRequestKeys.forEach((key) => {
          handleApproveRequest(String(key));
        });
        setSelectedRequestKeys([]);
      },
    });
  };

  const handleBulkReject = () => {
    Modal.confirm({
      title: 'Từ chối đơn đăng ký',
      content: (
        <Form form={rejectionForm} layout="vertical">
          <Form.Item
            label="Lý do từ chối"
            name="reason"
            rules={[{ required: true, message: 'Vui lòng nhập lý do từ chối' }]}
          >
            <Input.TextArea rows={3} />
          </Form.Item>
        </Form>
      ),
      okText: 'Từ chối',
      cancelText: 'Hủy',
      onOk: async () => {
        try {
          const values = await rejectionForm.validateFields();
          setRequests(
            requests.map((r) => {
              if (selectedRequestKeys.includes(r.id) && r.status === 'Pending') {
                const newHistory = {
                  id: `history_${Date.now()}`,
                  action: 'Rejected',
                  actor: 'Admin',
                  timestamp: dayjs().format('YYYY-MM-DD HH:mm'),
                  reason: values.reason,
                };

                return {
                  ...r,
                  status: 'Rejected',
                  rejectionReason: values.reason,
                  histories: [...r.histories, newHistory],
                };
              }
              return r;
            })
          );
          message.success('Từ chối đơn đăng ký thành công');
          setSelectedRequestKeys([]);
          rejectionForm.resetFields();
        } catch (error) {
          console.error(error);
        }
      },
    });
  };

  const handleViewHistory = (request) => {
    setSelectedHistoryRequest(request);
    setHistoryDrawerVisible(true);
  };

  const requestColumns = [
    {
      title: 'Họ tên',
      dataIndex: 'fullName',
      key: 'fullName',
      sorter: (a, b) => a.fullName.localeCompare(b.fullName),
    },
    {
      title: 'Email',
      dataIndex: 'email',
      key: 'email',
    },
    {
      title: 'SĐT',
      dataIndex: 'phone',
      key: 'phone',
    },
    {
      title: 'Giới tính',
      dataIndex: 'gender',
      key: 'gender',
    },
    {
      title: 'Địa chỉ',
      dataIndex: 'address',
      key: 'address',
    },
    {
      title: 'Sở trường',
      dataIndex: 'specialty',
      key: 'specialty',
    },
    {
      title: 'Câu lạc bộ',
      dataIndex: 'clubId',
      key: 'clubId',
      render: (clubId) => clubs.find((c) => c.id === clubId)?.name || 'N/A',
    },
    {
      title: 'Lý do đăng ký',
      dataIndex: 'reason',
      key: 'reason',
      render: (reason) => (
        <Tooltip title={reason}>
          <span>{reason.substring(0, 30)}...</span>
        </Tooltip>
      ),
    },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      key: 'status',
      render: (status) => {
        const colors = {
          Pending: 'orange',
          Approved: 'green',
          Rejected: 'red',
        };
        return <Tag color={colors[status]}>{status}</Tag>;
      },
    },
    {
      title: 'Ghi chú',
      dataIndex: 'rejectionReason',
      key: 'rejectionReason',
      render: (reason) => reason || '-',
    },
    {
      title: 'Thao tác',
      key: 'action',
      width: 200,
      render: (_, record) => (
        <Space size="small" wrap>
          <Tooltip title="Xem chi tiết">
            <Button
              type="default"
              size="small"
              icon={<EyeOutlined />}
              onClick={() => handleEditRequest(record)}
            />
          </Tooltip>
          {record.status === 'Pending' && (
            <Tooltip title="Duyệt">
              <Button
                type="primary"
                size="small"
                icon={<CheckCircleOutlined />}
                onClick={() => handleApproveRequest(record.id)}
              />
            </Tooltip>
          )}
          <Tooltip title="Lịch sử">
            <Button
              type="default"
              size="small"
              icon={<UndoOutlined />}
              onClick={() => handleViewHistory(record)}
            />
          </Tooltip>
          <Popconfirm
            title="Xóa đơn đăng ký"
            description="Bạn có chắc chắn muốn xóa?"
            onConfirm={() => handleDeleteRequest(record.id)}
            okText="Xóa"
            cancelText="Hủy"
          >
            <Button danger size="small" icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  // ==================== MEMBER FUNCTIONS ====================
  const currentClubMembers = currentClubForMembers
    ? members.filter((m) => m.clubId === currentClubForMembers.id)
    : [];

  const handleBulkChangeClub = () => {
    if (!targetClubId) {
      message.error('Vui lòng chọn câu lạc bộ đích');
      return;
    }

    const targetClub = clubs.find((c) => c.id === targetClubId);
    Modal.confirm({
      title: 'Xác nhận đổi câu lạc bộ',
      content: `Bạn sắp đổi câu lạc bộ cho ${selectedMemberKeys.length} thành viên sang "${targetClub?.name}"?`,
      okText: 'Xác nhận',
      cancelText: 'Hủy',
      onOk: () => {
        setMembers(
          members.map((m) =>
            selectedMemberKeys.includes(m.id) ? { ...m, clubId: targetClubId } : m
          )
        );
        setSelectedMemberKeys([]);
        setTargetClubId('');
        message.success('Đổi câu lạc bộ thành công');
        setChangeClubDrawerVisible(false);
      },
    });
  };

  const memberColumns = [
    {
      title: 'Họ tên',
      dataIndex: 'fullName',
      key: 'fullName',
    },
    {
      title: 'Email',
      dataIndex: 'email',
      key: 'email',
    },
    {
      title: 'SĐT',
      dataIndex: 'phone',
      key: 'phone',
    },
    {
      title: 'Giới tính',
      dataIndex: 'gender',
      key: 'gender',
    },
    {
      title: 'Địa chỉ',
      dataIndex: 'address',
      key: 'address',
    },
    {
      title: 'Sở trường',
      dataIndex: 'specialty',
      key: 'specialty',
    },
    {
      title: 'Ngày tham gia',
      dataIndex: 'joinDate',
      key: 'joinDate',
    },
  ];

  // ==================== RENDER ====================
  return (
    <div className={styles.clubManagementContainer}>
      <Card title="Hệ thống Quản lý Câu lạc bộ" bordered={false}>
        {/* Statistics */}
        <Row gutter={16} style={{ marginBottom: '24px' }}>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title="Tổng số CLB"
                value={statistics.totalClubs}
                valueStyle={{ color: '#1890ff' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title="Đơn chờ duyệt"
                value={statistics.pendingRequests}
                valueStyle={{ color: '#faad14' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title="Đơn được duyệt"
                value={statistics.approvedRequests}
                valueStyle={{ color: '#52c41a' }}
              />
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card>
              <Statistic
                title="Đơn bị từ chối"
                value={statistics.rejectedRequests}
                valueStyle={{ color: '#f5222d' }}
              />
            </Card>
          </Col>
        </Row>

        {/* Chart */}
        <Card title="Biểu đồ Đơn đăng ký theo Câu lạc bộ" style={{ marginBottom: '24px' }}>
          {statistics.clubStats.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={statistics.clubStats} margin={{ top: 20, right: 30, left: 0, bottom: 60 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="clubName" angle={-45} textAnchor="end" height={100} />
                <YAxis />
                <RechartsTooltip />
                <Legend />
                <Bar dataKey="pending" fill="#faad14" name="Chờ duyệt" />
                <Bar dataKey="approved" fill="#52c41a" name="Được duyệt" />
                <Bar dataKey="rejected" fill="#f5222d" name="Bị từ chối" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <Empty description="Chưa có dữ liệu" />
          )}
        </Card>

        {/* Tabs */}
        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          items={[
            {
              key: 'clubs',
              label: '📋 Danh sách Câu lạc bộ',
              children: (
                <>
                  <Button
                    type="primary"
                    icon={<PlusOutlined />}
                    onClick={handleAddClub}
                    style={{ marginBottom: '16px' }}
                  >
                    Thêm CLB
                  </Button>
                  <Input
                    placeholder="Tìm kiếm câu lạc bộ..."
                    style={{ marginBottom: '16px', maxWidth: '250px' }}
                    onChange={(e) => setSearchClub(e.target.value)}
                  />
                  <Table
                    columns={clubColumns}
                    dataSource={filteredClubs}
                    rowKey="id"
                    pagination={{ pageSize: 10 }}
                    scroll={{ x: 1000 }}
                  />
                </>
              ),
            },
            {
              key: 'requests',
              label: '📋 Quản lý Đơn đăng ký',
              children: (
                <>
                  <Space style={{ marginBottom: '16px' }}>
                    <Button
                      type="primary"
                      icon={<PlusOutlined />}
                      onClick={handleAddRequest}
                    >
                      Thêm đơn đăng ký
                    </Button>
                    {selectedRequestKeys.length > 0 && (
                      <>
                        <Button
                          type="primary"
                          icon={<CheckCircleOutlined />}
                          onClick={handleBulkApprove}
                        >
                          Duyệt {selectedRequestKeys.length} đơn
                        </Button>
                        <Button
                          danger
                          icon={<CloseCircleOutlined />}
                          onClick={handleBulkReject}
                        >
                          Từ chối {selectedRequestKeys.length} đơn
                        </Button>
                      </>
                    )}
                  </Space>
                  <Input
                    placeholder="Tìm kiếm đơn đăng ký..."
                    style={{ marginBottom: '16px', maxWidth: '250px' }}
                    onChange={(e) => setSearchRequest(e.target.value)}
                  />
                  <Table
                    columns={requestColumns}
                    dataSource={filteredRequests}
                    rowKey="id"
                    pagination={{ pageSize: 10 }}
                    scroll={{ x: 1400 }}
                    rowSelection={{
                      selectedRowKeys: selectedRequestKeys,
                      onChange: setSelectedRequestKeys,
                      type: 'checkbox',
                    }}
                  />
                </>
              ),
            },
            {
              key: 'members',
              label: '👥 Quản lý Thành viên',
              children: (
                <>
                  <Space style={{ marginBottom: '16px' }}>
                    <Button
                      type="primary"
                      onClick={() => setChangeClubDrawerVisible(true)}
                      disabled={selectedMemberKeys.length === 0}
                    >
                      Đổi CLB ({selectedMemberKeys.length})
                    </Button>
                  </Space>
                  <Input
                    placeholder="Tìm kiếm thành viên..."
                    style={{ marginBottom: '16px', maxWidth: '250px' }}
                    onChange={(e) => setSearchMember(e.target.value)}
                  />
                  <Table
                    columns={memberColumns}
                    dataSource={filteredMembers}
                    rowKey="id"
                    pagination={{ pageSize: 10 }}
                    scroll={{ x: 1200 }}
                    rowSelection={{
                      selectedRowKeys: selectedMemberKeys,
                      onChange: setSelectedMemberKeys,
                      type: 'checkbox',
                    }}
                  />
                </>
              ),
            },
          ]}
        />
      </Card>

      {/* Club Modal */}
      <Modal
        title={editingClub ? 'Chỉnh sửa CLB' : 'Thêm CLB'}
        open={clubModalVisible}
        onCancel={() => setClubModalVisible(false)}
        onOk={() => clubForm.submit()}
      >
        <Form form={clubForm} layout="vertical" onFinish={handleSaveClub}>
          <Form.Item label="Ảnh đại diện" name="avatar">
            <Input placeholder="Nhập emoji hoặc URL ảnh" />
          </Form.Item>
          <Form.Item
            label="Tên câu lạc bộ"
            name="name"
            rules={[{ required: true, message: 'Vui lòng nhập tên' }]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            label="Ngày thành lập"
            name="foundingDate"
            rules={[{ required: true, message: 'Vui lòng chọn ngày' }]}
          >
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item
            label="Mô tả"
            name="description"
            rules={[{ required: true, message: 'Vui lòng nhập mô tả' }]}
          >
            <Input.TextArea rows={4} />
          </Form.Item>
          <Form.Item
            label="Chủ nhiệm CLB"
            name="manager"
            rules={[{ required: true, message: 'Vui lòng nhập tên' }]}
          >
            <Input />
          </Form.Item>
          <Form.Item label="Hoạt động" name="active" valuePropName="checked">
            <Checkbox>CLB đang hoạt động</Checkbox>
          </Form.Item>
        </Form>
      </Modal>

      {/* Request Drawer */}
      <Drawer
        title={editingRequest ? 'Chỉnh sửa đơn đăng ký' : 'Thêm đơn đăng ký'}
        placement="right"
        onClose={() => setRequestDrawerVisible(false)}
        open={requestDrawerVisible}
        width={500}
        extra={
          <Button type="primary" onClick={() => requestForm.submit()}>
            Lưu
          </Button>
        }
      >
        <Form form={requestForm} layout="vertical" onFinish={handleSaveRequest}>
          <Form.Item label="Họ tên" name="fullName" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item
            label="Email"
            name="email"
            rules={[
              { required: true },
              { type: 'email', message: 'Email không hợp lệ' },
            ]}
          >
            <Input />
          </Form.Item>
          <Form.Item label="SĐT" name="phone" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item label="Giới tính" name="gender" rules={[{ required: true }]}>
            <Select
              options={[
                { label: 'Nam', value: 'Nam' },
                { label: 'Nữ', value: 'Nữ' },
                { label: 'Khác', value: 'Khác' },
              ]}
            />
          </Form.Item>
          <Form.Item label="Địa chỉ" name="address" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item label="Sở trường" name="specialty" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item label="Câu lạc bộ" name="clubId" rules={[{ required: true }]}>
            <Select options={clubs.map((c) => ({ label: c.name, value: c.id }))} />
          </Form.Item>
          <Form.Item label="Lý do đăng ký" name="reason" rules={[{ required: true }]}>
            <Input.TextArea rows={3} />
          </Form.Item>
          <Form.Item label="Ngày đăng ký" name="appliedDate" rules={[{ required: true }]}>
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>
        </Form>
      </Drawer>

      {/* Members Drawer */}
      <Drawer
        title={`Danh sách thành viên - ${currentClubForMembers?.name}`}
        placement="right"
        onClose={() => setMembersDrawerVisible(false)}
        open={membersDrawerVisible}
        width={700}
      >
        {currentClubMembers.length > 0 ? (
          <Table
            columns={memberColumns}
            dataSource={currentClubMembers}
            rowKey="id"
            pagination={{ pageSize: 5 }}
            scroll={{ x: 600 }}
          />
        ) : (
          <Empty description="Không có thành viên" />
        )}
      </Drawer>

      {/* History Drawer */}
      <Drawer
        title={`Lịch sử thao tác - ${selectedHistoryRequest?.fullName}`}
        placement="right"
        onClose={() => setHistoryDrawerVisible(false)}
        open={historyDrawerVisible}
        width={500}
      >
        {selectedHistoryRequest?.histories && selectedHistoryRequest.histories.length > 0 ? (
          <Timeline
            items={selectedHistoryRequest.histories.map((h) => ({
              color: h.action === 'Approved' ? 'green' : 'red',
              children: (
                <p>
                  <strong>{h.action}</strong> bởi {h.actor} vào{' '}
                  <strong>{h.timestamp}</strong>
                  {h.reason && (
                    <div style={{ marginTop: '8px', color: '#666' }}>
                      Lý do: {h.reason}
                    </div>
                  )}
                </p>
              ),
            }))}
          />
        ) : (
          <Empty description="Chưa có lịch sử" />
        )}
      </Drawer>

      {/* Change Club Drawer */}
      <Drawer
        title="Đổi Câu lạc bộ cho Thành viên"
        placement="right"
        onClose={() => setChangeClubDrawerVisible(false)}
        open={changeClubDrawerVisible}
        width={500}
        extra={
          <Button
            type="primary"
            onClick={handleBulkChangeClub}
            disabled={!targetClubId}
          >
            Xác nhận
          </Button>
        }
      >
        <Form layout="vertical">
          <Form.Item label="Số thành viên được chọn">
            <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#1890ff' }}>
              {selectedMemberKeys.length}
            </div>
          </Form.Item>
          <Form.Item label="Chọn Câu lạc bộ đích" required>
            <Select
              placeholder="Chọn câu lạc bộ"
              value={targetClubId}
              onChange={setTargetClubId}
              options={clubs.map((c) => ({ label: c.name, value: c.id }))}
            />
          </Form.Item>
        </Form>
      </Drawer>
    </div>
  );
};

export default ClubManagementPage;
