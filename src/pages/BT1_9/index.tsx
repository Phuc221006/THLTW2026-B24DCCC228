import React, { useEffect, useMemo, useState } from 'react';
import {
  Button,
  Card,
  Col,
  DatePicker,
  Divider,
  Form,
  Input,
  Modal,
  Row,
  Select,
  Space,
  Statistic,
  Table,
  Tag,
  Typography,
} from 'antd';
import { PlusOutlined, EditOutlined } from '@ant-design/icons';
import { DragDropContext, Draggable, Droppable } from 'react-beautiful-dnd';
import moment, { Moment } from 'moment';

const { Title, Text } = Typography;
const { TextArea } = Input;

const STORAGE_KEY = 'bt1_9_tasks_v1';

type StatusKey = 'todo' | 'inprogress' | 'done';

type TaskItem = {
  id: string;
  title: string;
  description: string;
  deadline: string;
  priority: 'Cao' | 'Trung bình' | 'Thấp';
  tag: string;
  status: StatusKey;
};

const statusLabels: Record<StatusKey, string> = {
  todo: 'Cần làm',
  inprogress: 'Đang làm',
  done: 'Hoàn thành',
};

const statusColors: Record<StatusKey, string> = {
  todo: 'default',
  inprogress: 'processing',
  done: 'success',
};

const priorityColor: Record<TaskItem['priority'], string> = {
  Cao: 'red',
  'Trung bình': 'orange',
  Thấp: 'green',
};

const defaultTasks: TaskItem[] = [
  {
    id: 'task-1',
    title: 'Thiết kế bảng Kanban',
    description: 'Tạo UI cho 3 cột Cần làm / Đang làm / Hoàn thành.',
    deadline: moment().add(2, 'day').format('YYYY-MM-DD'),
    priority: 'Cao',
    tag: 'UI',
    status: 'todo',
  },
  {
    id: 'task-2',
    title: 'Hoàn thiện dashboard',
    description: 'Hiển thị số task, completed và overdue.',
    deadline: moment().add(1, 'day').format('YYYY-MM-DD'),
    priority: 'Trung bình',
    tag: 'Dashboard',
    status: 'inprogress',
  },
  {
    id: 'task-3',
    title: 'Tạo trang danh sách task',
    description: 'Hiển thị task bằng Table và hỗ trợ lọc, tìm kiếm.',
    deadline: moment().subtract(1, 'day').format('YYYY-MM-DD'),
    priority: 'Thấp',
    tag: 'Báo cáo',
    status: 'todo',
  },
  {
    id: 'task-4',
    title: 'Lưu dữ liệu localStorage',
    description: 'Dữ liệu giữ lại khi tải lại trang.',
    deadline: moment().add(5, 'day').format('YYYY-MM-DD'),
    priority: 'Cao',
    tag: 'LocalStorage',
    status: 'done',
  },
];

const statusOptions = [
  { value: 'todo', label: 'Cần làm' },
  { value: 'inprogress', label: 'Đang làm' },
  { value: 'done', label: 'Hoàn thành' },
];

const priorityOptions = [
  { value: 'Cao', label: 'Cao' },
  { value: 'Trung bình', label: 'Trung bình' },
  { value: 'Thấp', label: 'Thấp' },
];

const groupTasksByStatus = (tasks: TaskItem[]) => {
  return {
    todo: tasks.filter((item) => item.status === 'todo'),
    inprogress: tasks.filter((item) => item.status === 'inprogress'),
    done: tasks.filter((item) => item.status === 'done'),
  };
};

const reorder = <T extends any>(list: T[], startIndex: number, endIndex: number): T[] => {
  const result = Array.from(list);
  const [removed] = result.splice(startIndex, 1);
  result.splice(endIndex, 0, removed);
  return result;
};

const BT1_9: React.FC = () => {
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [searchText, setSearchText] = useState<string>('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<TaskItem | null>(null);
  const [form] = Form.useForm();
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        const savedTasks: TaskItem[] = JSON.parse(stored);
        setTasks(savedTasks);
      } catch {
        setTasks(defaultTasks);
      }
    } else {
      setTasks(defaultTasks);
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) {
      return;
    }
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  }, [tasks, loaded]);

  const allTasks = useMemo(() => tasks, [tasks]);

  const metrics = useMemo(() => {
    const total = allTasks.length;
    const completed = allTasks.filter((item) => item.status === 'done').length;
    const overdue = allTasks.filter(
      (item) => item.status !== 'done' && moment(item.deadline).isBefore(moment(), 'day'),
    ).length;
    return { total, completed, overdue };
  }, [allTasks]);

  const filteredTasks = useMemo(() => {
    return allTasks
      .filter((item) => {
        const matchesStatus = filterStatus === 'all' || item.status === filterStatus;
        const matchesSearch = item.title.toLowerCase().includes(searchText.toLowerCase().trim());
        return matchesStatus && matchesSearch;
      })
      .sort((a, b) => moment(a.deadline).unix() - moment(b.deadline).unix());
  }, [allTasks, filterStatus, searchText]);

  const handleAddTask = () => {
    setEditingTask(null);
    form.resetFields();
    setIsModalOpen(true);
  };

  const handleEditTask = (task: TaskItem) => {
    setEditingTask(task);
    form.setFieldsValue({
      ...task,
      deadline: moment(task.deadline),
    });
    setIsModalOpen(true);
  };

  const handleSaveTask = async () => {
    const values = await form.validateFields();
    const formattedTask: TaskItem = {
      id: editingTask?.id ?? `task-${Date.now()}`,
      title: values.title.trim(),
      description: values.description.trim(),
      deadline: (values.deadline as Moment).format('YYYY-MM-DD'),
      priority: values.priority,
      tag: values.tag.trim(),
      status: values.status || 'todo',
    };

    if (editingTask) {
      setTasks((prev) => prev.map((task) => (task.id === editingTask.id ? formattedTask : task)));
    } else {
      setTasks((prev) => [formattedTask, ...prev]);
    }

    setIsModalOpen(false);
    setEditingTask(null);
    form.resetFields();
  };

  const handleCancelModal = () => {
    setIsModalOpen(false);
    setEditingTask(null);
    form.resetFields();
  };

  const onDragEnd = (result: any) => {
    if (!result.destination) {
      return;
    }
    const sourceStatus = result.source.droppableId as StatusKey;
    const destStatus = result.destination.droppableId as StatusKey;
    const sourceIndex = result.source.index;
    const destIndex = result.destination.index;

    const grouped = groupTasksByStatus(tasks);
    const sourceItems = Array.from(grouped[sourceStatus]);
    const destItems = Array.from(grouped[destStatus]);

    const nextGrouped = { ...grouped };

    if (sourceStatus === destStatus) {
      nextGrouped[sourceStatus] = reorder(sourceItems, sourceIndex, destIndex);
    } else {
      const [movedTask] = sourceItems.splice(sourceIndex, 1);
      if (!movedTask) {
        return;
      }
      const updatedTask = { ...movedTask, status: destStatus };
      destItems.splice(destIndex, 0, updatedTask);
      nextGrouped[sourceStatus] = sourceItems;
      nextGrouped[destStatus] = destItems;
    }

    setTasks([...nextGrouped.todo, ...nextGrouped.inprogress, ...nextGrouped.done]);
  };

  const tableColumns = [
    {
      title: 'Tên task',
      dataIndex: 'title',
      key: 'title',
      render: (value: string) => <Text strong>{value}</Text>,
    },
    {
      title: 'Mô tả',
      dataIndex: 'description',
      key: 'description',
      ellipsis: true,
    },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      key: 'status',
      render: (value: StatusKey) => (
        <Tag color={statusColors[value]}>{statusLabels[value]}</Tag>
      ),
      filters: [
        { text: 'Cần làm', value: 'todo' },
        { text: 'Đang làm', value: 'inprogress' },
        { text: 'Hoàn thành', value: 'done' },
      ],
      onFilter: (value: any, record: TaskItem) => record.status === value,
    },
    {
      title: 'Ưu tiên',
      dataIndex: 'priority',
      key: 'priority',
      render: (value: TaskItem['priority']) => <Tag color={priorityColor[value]}>{value}</Tag>,
    },
    {
      title: 'Tag',
      dataIndex: 'tag',
      key: 'tag',
    },
    {
      title: 'Deadline',
      dataIndex: 'deadline',
      key: 'deadline',
      sorter: (a: TaskItem, b: TaskItem) =>
        moment(a.deadline).unix() - moment(b.deadline).unix(),
      render: (value: string) => moment(value).format('DD/MM/YYYY'),
    },
    {
      title: 'Hành động',
      key: 'action',
      render: (_: any, record: TaskItem) => (
        <Button size="small" icon={<EditOutlined />} onClick={() => handleEditTask(record)}>
          Sửa
        </Button>
      ),
    },
  ];

  const columnTasks = useMemo(() => groupTasksByStatus(tasks), [tasks]);

  return (
    <div style={{ padding: 24 }}>
      <Title level={3}>Ứng dụng Theo dõi công việc cá nhân</Title>
      <Text>Quản lý task theo Kanban board, thống kê, danh sách và lưu trữ localStorage.</Text>

      <Divider />

      <Row gutter={16}>
        <Col xs={24} md={8}>
          <Card>
            <Statistic title="Tổng task" value={metrics.total} />
          </Card>
        </Col>
        <Col xs={24} md={8}>
          <Card>
            <Statistic title="Hoàn thành" value={metrics.completed} valueStyle={{ color: '#3f8600' }} />
          </Card>
        </Col>
        <Col xs={24} md={8}>
          <Card>
            <Statistic title="Quá hạn" value={metrics.overdue} valueStyle={{ color: '#cf1322' }} />
          </Card>
        </Col>
      </Row>

      <Divider />

      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col xs={24} md={18} lg={20}>
          <Space direction="vertical" style={{ width: '100%' }}>
            <Input.Search
              placeholder="Tìm theo tên task"
              allowClear
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
            />
            <Select
              style={{ width: 220 }}
              value={filterStatus}
              onChange={(value) => setFilterStatus(value)}
              options={[
                { label: 'Tất cả trạng thái', value: 'all' },
                ...statusOptions,
              ]}
            />
          </Space>
        </Col>
        <Col xs={24} md={6} lg={4} style={{ textAlign: 'right' }}>
          <Button type="primary" icon={<PlusOutlined />} onClick={handleAddTask}>
            Thêm task mới
          </Button>
        </Col>
      </Row>

      <Row gutter={16}>
        <Col xs={24} lg={16}>
          <Card title="Kanban Board">
            <DragDropContext onDragEnd={onDragEnd}>
              <Row gutter={16}>
                {(['todo', 'inprogress', 'done'] as StatusKey[]).map((status) => (
                  <Col key={status} xs={24} sm={24} md={8}>
                    <Card size="small" title={statusLabels[status]} bordered>
                      <Droppable droppableId={status}>
                        {(provided) => (
                          <div ref={provided.innerRef} {...provided.droppableProps} style={{ minHeight: 240 }}>
                            {columnTasks[status].map((task, index) => (
                              <Draggable key={task.id} draggableId={task.id} index={index}>
                                {(providedDrag) => (
                                  <Card
                                    size="small"
                                    style={{ marginBottom: 12 }}
                                    ref={providedDrag.innerRef}
                                    {...providedDrag.draggableProps}
                                    {...providedDrag.dragHandleProps}
                                  >
                                    <Space direction="vertical" style={{ width: '100%' }}>
                                      <Text strong>{task.title}</Text>
                                      <Tag color={statusColors[task.status]}>{statusLabels[task.status]}</Tag>
                                      <div>
                                        <Tag color={priorityColor[task.priority]}>{task.priority}</Tag>
                                        <Tag color="blue">{task.tag}</Tag>
                                      </div>
                                      <div>
                                        <Text type={moment(task.deadline).isBefore(moment(), 'day') && task.status !== 'done' ? 'danger' : undefined}>
                                          Deadline: {moment(task.deadline).format('DD/MM/YYYY')}
                                        </Text>
                                      </div>
                                      <Button size="small" onClick={() => handleEditTask(task)}>
                                        Sửa
                                      </Button>
                                    </Space>
                                  </Card>
                                )}
                              </Draggable>
                            ))}
                            {provided.placeholder}
                          </div>
                        )}
                      </Droppable>
                    </Card>
                  </Col>
                ))}
              </Row>
            </DragDropContext>
          </Card>
        </Col>

        <Col xs={24} lg={8}>
          <Card title="Danh sách task" style={{ marginBottom: 16 }}>
            <Table<TaskItem>
              dataSource={filteredTasks}
              columns={tableColumns}
              rowKey="id"
              pagination={{ pageSize: 5 }}
              size="small"
            />
          </Card>
        </Col>
      </Row>

      <Modal
        title={editingTask ? 'Chỉnh sửa task' : 'Thêm task mới'}
        visible={isModalOpen}
        onOk={handleSaveTask}
        onCancel={handleCancelModal}
        okText="Lưu"
        cancelText="Hủy"
        destroyOnClose
      >
        <Form form={form} layout="vertical" initialValues={{ priority: 'Trung bình', status: 'todo' }}>
          <Form.Item
            label="Tên task"
            name="title"
            rules={[{ required: true, message: 'Vui lòng nhập tên task' }]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            label="Mô tả"
            name="description"
            rules={[{ required: true, message: 'Vui lòng nhập mô tả task' }]}
          >
            <TextArea rows={4} />
          </Form.Item>
          <Form.Item
            label="Deadline"
            name="deadline"
            rules={[{ required: true, message: 'Vui lòng chọn deadline' }]}
          >
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item
            label="Mức độ ưu tiên"
            name="priority"
            rules={[{ required: true, message: 'Vui lòng chọn mức độ ưu tiên' }]}
          >
            <Select options={priorityOptions} />
          </Form.Item>
          <Form.Item
            label="Tag"
            name="tag"
            rules={[{ required: true, message: 'Vui lòng nhập tag' }]}
          >
            <Input />
          </Form.Item>
          <Form.Item label="Trạng thái" name="status">
            <Select options={statusOptions} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default BT1_9;
