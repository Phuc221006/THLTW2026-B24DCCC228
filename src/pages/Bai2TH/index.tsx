import React, { useEffect, useState } from 'react';
import {
  Button,
  Form,
  Input,
  Modal,
  Table,
  Tabs,
  DatePicker,
  TimePicker,
  InputNumber,
  Select,
  Space,
  Typography,
} from 'antd';
import moment, { Moment } from 'moment';

const { TabPane } = Tabs;
const { Title } = Typography;

interface Category {
  id: string;
  name: string;
}

interface StudyItem {
  id: string;
  categoryId: string;
  name: string;
  datetime: Moment;
  duration: number; // minutes
  notes: string;
  note: string;
}

interface Goal {
  id: string;
  categoryId: string | null; // null means total
  targetMinutes: number;
  month: string; // YYYY-MM
  isCompleted?: boolean;
}

const STORAGE_KEYS = {
  categories: 'bai2_categories',
  items: 'bai2_items',
  goals: 'bai2_goals',
};

function load<T>(key: string, defaultValue: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return defaultValue;
    return JSON.parse(raw) as T;
  } catch {
    return defaultValue;
  }
}

function save(key: string, value: any) {
  localStorage.setItem(key, JSON.stringify(value));
}

const Bai2TH: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [items, setItems] = useState<StudyItem[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);

  const [catModalVisible, setCatModalVisible] = useState(false);
  const [catForm] = Form.useForm();
  const [editingCat, setEditingCat] = useState<Category | null>(null);

  const [itemModalVisible, setItemModalVisible] = useState(false);
  const [itemForm] = Form.useForm();
  const [editingItem, setEditingItem] = useState<StudyItem | null>(null);

  const [goalModalVisible, setGoalModalVisible] = useState(false);
  const [goalForm] = Form.useForm();
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);

  useEffect(() => {
    setCategories(load<Category[]>(STORAGE_KEYS.categories, []));
    const rawItems = load<any[]>(STORAGE_KEYS.items, []);
    setItems(
      rawItems.map((it) => ({
        ...it,
        datetime: moment(it.datetime),
      })),
    );
    setGoals(load<Goal[]>(STORAGE_KEYS.goals, []));
  }, []);

  const persist = () => {
    save(STORAGE_KEYS.categories, categories);
    save(
      STORAGE_KEYS.items,
      items.map((it) => ({ ...it, datetime: it.datetime.toISOString() })),
    );
    save(STORAGE_KEYS.goals, goals);
  };

  useEffect(() => {
    persist();
  }, [categories, items, goals]);

  /** category handlers **/
  const openAddCategory = () => {
    setEditingCat(null);
    catForm.resetFields();
    setCatModalVisible(true);
  };
  const openEditCategory = (cat: Category) => {
    setEditingCat(cat);
    catForm.setFieldsValue(cat);
    setCatModalVisible(true);
  };
  const saveCategory = (values: any) => {
    if (editingCat !== null) {
      setCategories((prev) =>
        prev.map((c) => (c.id === editingCat.id ? { ...c, ...values } : c)),
      );
    } else {
      setCategories((prev) => [
        ...prev,
        { id: Date.now().toString(), name: values.name },
      ]);
    }
    setCatModalVisible(false);
  };
  const deleteCategory = (id: string) => {
    setCategories((prev) => prev.filter((c) => c.id !== id));
    setItems((prev) => prev.filter((i) => i.categoryId !== id));
    setGoals((prev) => prev.filter((g) => g.categoryId !== id));
  };

  /** item handlers **/
  const openAddItem = () => {
    itemForm.resetFields();
    setEditingItem(null);
    setItemModalVisible(true);
  };
  const openEditItem = (it: StudyItem) => {
    setEditingItem(it);
    itemForm.setFieldsValue({
      ...it,
      datetime: it.datetime,
    });
    setItemModalVisible(true);
  };
  const saveItem = (values: any) => {
    const payload: StudyItem = {
      id: editingItem ? editingItem.id : Date.now().toString(),
      categoryId: values.categoryId,
      name: values.name,
      datetime: values.datetime,
      duration: values.duration,
      notes: values.notes ?? '',
      note: values.note,
    };
    if (editingItem !== null) {
      setItems((prev) =>
        prev.map((i) => (i.id === editingItem.id ? payload : i)),
      );
    } else {
      setItems((prev) => [...prev, payload]);
    }
    setItemModalVisible(false);
  };
  const deleteItem = (id: string) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
  };

  /** goal handlers **/
  const openAddGoal = () => {
    goalForm.resetFields();
    setEditingGoal(null);
    setGoalModalVisible(true);
  };
  const saveGoal = (values: any) => {
    const payload: Goal = {
      id: editingGoal ? editingGoal.id : Date.now().toString(),
      categoryId: values.categoryId ?? null,
      targetMinutes: values.targetMinutes,
      month: values.month.format('YYYY-MM'),
      isCompleted: editingGoal ? editingGoal.isCompleted : false,
    };
    if (editingGoal !== null) {
      setGoals((prev) => prev.map((x) => (x.id === payload.id ? payload : x)));
    } else {
      setGoals((prev) => [...prev, payload]);
    }
    setGoalModalVisible(false);
  };
  const deleteGoal = (id: string) => {
    setGoals((prev) => prev.filter((g) => g.id !== id));
  };
  const toggleGoalStatus = (goal: Goal) => {
    setGoals((prev) =>
      prev.map((g) =>
        g.id === goal.id ? { ...g, isCompleted: !g.isCompleted } : g,
      ),
    );
  };

  /** helpers **/
  const monthKey = (m: Moment) => m.format('YYYY-MM');

  return (
    <div style={{ padding: 24 }}>
      <Title level={2}>Bài 2 Thực Hành</Title>
      <Tabs defaultActiveKey="1">
        <TabPane tab="Danh mục môn học" key="1">
          <Button type="primary" onClick={openAddCategory} style={{ marginBottom: 16 }}>
            Thêm môn học
          </Button>
          <Table<Category>
            dataSource={categories}
            rowKey="id"
            columns={[
              { title: 'Tên', dataIndex: 'name' },
              {
                title: 'Hành động',
                render: (_, record) => (
                  <Space>
                    <Button size="small" onClick={() => openEditCategory(record)}>
                      Sửa
                    </Button>
                    <Button size="small" danger onClick={() => deleteCategory(record.id)}>
                      Xóa
                    </Button>
                  </Space>
                ),
              },
            ]}
          />
          <Modal
            open={catModalVisible}
            title={editingCat !== null ? 'Sửa danh mục' : 'Thêm môn học'}
            onCancel={() => setCatModalVisible(false)}
            onOk={() => catForm.submit()}
          >
            <Form form={catForm} onFinish={saveCategory} layout="vertical">
              <Form.Item
                name="name"
                label="Tên môn học"
                rules={[{ required: true, message: 'Vui lòng nhập tên' }]}
              >
                <Input />
              </Form.Item>
            </Form>
          </Modal>
        </TabPane>
        <TabPane tab="Tiến độ học tập" key="2">
          <Button type="primary" onClick={openAddItem} style={{ marginBottom: 16 }}>
            Thêm tiến độ
          </Button>
          <Table<StudyItem>
            dataSource={items}
            rowKey="id"
            columns={[
              {
                title: 'Tên môn',
                render: (_, r) =>
                  categories.find((c) => c.id === r.categoryId)?.name ?? 'Không xác định',
              },
              
              {
                title: 'Thời gian',
                render: (_, r) => r.datetime.format('YYYY-MM-DD HH:mm'),
              },
              {
                title: 'Thời lượng (phút)',
                dataIndex: 'duration',
              },
              { title: 'Nội dung đã học', dataIndex: 'notes'},
              { title: 'Ghi chú', dataIndex: 'note' },
              {
                title: 'Hành động',
                render: (_, record) => (
                  <Space>
                    <Button size="small" onClick={() => openEditItem(record)}>
                      Sửa
                    </Button>
                    <Button size="small" danger onClick={() => deleteItem(record.id)}>
                      Xóa
                    </Button>
                  </Space>
                ),
              },
            ]}
          />
          <Modal
            open={itemModalVisible}
            title={editingItem !== null ? 'Sửa tiến độ' : 'Thêm tiến độ'}
            onCancel={() => setItemModalVisible(false)}
            onOk={() => itemForm.submit()}
          >
            <Form form={itemForm} onFinish={saveItem} layout="vertical">
              <Form.Item
                name="categoryId"
                label="Tên môn"
                rules={[{ required: true, message: 'Chọn danh mục' }]}
              >
                <Select>
                  {categories.map((c) => (
                    <Select.Option key={c.id} value={c.id}>
                      {c.name}
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>
              <Form.Item
                name="datetime"
                label="Thời gian học"
                rules={[{ required: true, message: 'Chọn ngày giờ' }]}
              >
                <DatePicker showTime />
              </Form.Item>
              <Form.Item
                name="duration"
                label="Thời lượng (phút)"
                rules={[{ required: true, message: 'Nhập thời lượng' }]}
              >
                <InputNumber min={0} />
              </Form.Item>
              <Form.Item name='notes' label="Nội dung đã học">
                <Input.TextArea rows={3}/>
              </Form.Item>
              <Form.Item name="note" label="Ghi chú">
                <Input.TextArea rows={3} />
              </Form.Item>
            </Form>
          </Modal>
        </TabPane>
        <TabPane tab="Mục tiêu học tập hàng tháng" key="3">
          <Button type="primary" onClick={openAddGoal} style={{ marginBottom: 16 }}>
            Thêm mục tiêu
          </Button>
          <Table<Goal>
            dataSource={goals}
            rowKey="id"
            columns={[
              {
                title: 'Tháng',
                dataIndex: 'month',
              },
              {
                title: 'Tên môn',
                render: (_, r) =>
                  r.categoryId
                    ? categories.find((c) => c.id === r.categoryId)?.name ?? '---'
                    : 'Tổng cộng',
              },
              {
                title: 'Mục tiêu (phút)',
                dataIndex: 'targetMinutes',
              },
              {
                title: 'Trạng thái',
                render: (_, r) => (
                  <Button
                    type={r.isCompleted ? 'primary' : 'default'}
                    onClick={() => toggleGoalStatus(r)}
                  >
                    {r.isCompleted ? 'Hoàn thành' : 'Chưa hoàn thành'}
                  </Button>
                ),
              },
              {
                title: 'Hành động',
                render: (_, record) => (
                  <Space>
                    <Button size="small" danger onClick={() => deleteGoal(record.id)}>
                      Xóa
                    </Button>
                  </Space>
                ),
              },
            ]}
          />
          <Modal
            open={goalModalVisible}
            title={editingGoal !== null ? 'Sửa mục tiêu' : 'Thêm mục tiêu'}
            onCancel={() => setGoalModalVisible(false)}
            onOk={() => goalForm.submit()}
          >
            <Form form={goalForm} onFinish={saveGoal} layout="vertical">
              <Form.Item name="month" label="Tháng" rules={[{ required: true }]}> 
                <DatePicker picker="month" />
              </Form.Item>
              <Form.Item name="categoryId" label="Tên môn học" >
                <Select allowClear>
                  {categories.map((c) => (
                    <Select.Option key={c.id} value={c.id}>
                      {c.name}
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>
              <Form.Item
                name="targetMinutes"
                label="Mục tiêu (phút)"
                rules={[{ required: true, message: 'Nhập số phút' }]}
              >
                <InputNumber min={0} />
              </Form.Item>
            </Form>
          </Modal>
        </TabPane>
      </Tabs>
    </div>
  );
};

export default Bai2TH;
