import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
    Avatar,
    Button,
    Card,
    Col,
    Divider,
    Form,
    Input,
    Layout,
    List,
    Menu,
    Modal,
    Pagination,
    Popconfirm,
    Row,
    Select,
    Space,
    Table,
    Tag,
    Typography,
    message,
} from 'antd';
import {
    CalendarOutlined, UserOutlined, EditOutlined, DeleteOutlined,
    PlusOutlined, ArrowLeftOutlined, GithubOutlined, FacebookOutlined
} from '@ant-design/icons';
import ReactMarkdown from 'react-markdown';
import dayjs from 'dayjs';

const { Header, Content, Footer } = Layout;
const { Title, Paragraph, Text } = Typography;
const { Search } = Input;

const AUTHOR_NAME = 'Phùng Khắc Phúc';

interface Post {
    id: string;
    title: string;
    slug: string;
    content: string;
    coverImageUrl: string;
    author: string;
    createdAt: string;
    tags: string[];
    views: number;
    status: 'published' | 'draft';
}

interface TagData {
    id: string;
    name: string;
}

const STORAGE_KEY = 'bt1_7_blog_store_v1';

type StoreShape = {
    posts: Post[];
    tags: TagData[];
};

function safeJsonParse<T>(input: string | null): T | null {
    if (!input) return null;
    try {
        return JSON.parse(input) as T;
    } catch {
        return null;
    }
}

function normalizeTagName(name: string): string {
    return name.trim().replace(/\s+/g, ' ');
}

function toSlug(input: string): string {
    const base = input
        .trim()
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
    return base || 'post';
}

function excerptFromMarkdown(md: string, maxLen = 140): string {
    const raw = md
        .replace(/```[\s\S]*?```/g, ' ')
        .replace(/`[^`]*`/g, ' ')
        .replace(/!\[[^\]]*]\([^)]*\)/g, ' ')
        .replace(/\[[^\]]*]\([^)]*\)/g, ' ')
        .replace(/[#>*_\-\n\r]+/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
    if (raw.length <= maxLen) return raw;
    return `${raw.slice(0, maxLen).trim()}...`;
}

function uniq<T>(arr: T[]): T[] {
    return Array.from(new Set(arr));
}

function createSeed(): StoreShape {
    const seedTags = ['React', 'TypeScript', 'Frontend', 'Life', 'Design'].map((name, idx) => ({
        id: String(idx + 1),
        name,
    }));

    const posts: Post[] = Array.from({ length: 25 }).map((_, i) => {
        const title = `Bài viết hướng dẫn chi tiết số ${i + 1}`;
        const content =
            `## Xin chào!\n\nĐây là nội dung chi tiết bài viết ${i + 1} được render bằng **Markdown**.\n\n- Tính năng 1\n- Tính năng 2\n\n\`\`\`javascript\nconsole.log("Hello World");\n\`\`\``;

        return {
            id: `${i + 1}`,
            title,
            slug: `${toSlug(title)}-${i + 1}`,
            content,
            coverImageUrl: `https://picsum.photos/seed/${i + 10}/800/400`,
            author: AUTHOR_NAME,
            createdAt: dayjs().subtract(i, 'day').format('YYYY-MM-DD'),
            tags: i % 2 === 0 ? ['React', 'Frontend'] : ['Life', 'Design', 'TypeScript'],
            views: Math.floor(Math.random() * 1000),
            status: i % 5 === 0 ? 'draft' : 'published',
        };
    });

    const tagNames = uniq([...seedTags.map((t) => t.name), ...posts.flatMap((p) => p.tags)])
        .map(normalizeTagName)
        .filter(Boolean);
    const tags: TagData[] = tagNames.map((name, idx) => ({ id: String(idx + 1), name }));

    return { posts, tags };
}

function loadStore(): StoreShape {
    const parsed = safeJsonParse<StoreShape>(localStorage.getItem(STORAGE_KEY));
    if (parsed?.posts && parsed?.tags) {
        return parsed;
    }
    return createSeed();
}

function saveStore(next: StoreShape) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
}

function useDebouncedValue<T>(value: T, delayMs: number): T {
    const [debounced, setDebounced] = useState(value);
    useEffect(() => {
        const t = window.setTimeout(() => setDebounced(value), delayMs);
        return () => window.clearTimeout(t);
    }, [value, delayMs]);
    return debounced;
}

function useBlogStore() {
    const [store, setStore] = useState<StoreShape>(() => loadStore());

    useEffect(() => {
        saveStore(store);
    }, [store]);

    const tagUsageCountByName = useMemo(() => {
        const map = new Map<string, number>();
        for (const p of store.posts) {
            for (const t of p.tags || []) {
                const key = normalizeTagName(t);
                map.set(key, (map.get(key) || 0) + 1);
            }
        }
        return map;
    }, [store.posts]);

    const allTagNames = useMemo(() => store.tags.map((t) => t.name), [store.tags]);

    const upsertTagsFromNames = (names: string[]) => {
        const normalized = uniq(names.map(normalizeTagName)).filter(Boolean);
        if (normalized.length === 0) return;

        setStore((prev) => {
            const existing = new Map(prev.tags.map((t) => [t.name, t]));
            const nextTags = [...prev.tags];
            for (const name of normalized) {
                if (!existing.has(name)) {
                    nextTags.push({ id: String(Date.now() + Math.random()), name });
                }
            }
            return { ...prev, tags: nextTags };
        });
    };

    const addPost = (input: Omit<Post, 'id' | 'author' | 'createdAt' | 'views'>) => {
        setStore((prev) => {
            const now = dayjs().format('YYYY-MM-DD');
            const id = String(Date.now());
            const nextPost: Post = {
                ...input,
                id,
                author: AUTHOR_NAME,
                createdAt: now,
                views: 0,
                tags: (input.tags || []).map(normalizeTagName).filter(Boolean),
            };
            const next = { ...prev, posts: [nextPost, ...prev.posts] };
            return next;
        });
        upsertTagsFromNames(input.tags || []);
    };

    const updatePost = (id: string, patch: Partial<Post>) => {
        setStore((prev) => {
            const nextPosts = prev.posts.map((p) => {
                if (p.id !== id) return p;
                const nextTags = (patch.tags ?? p.tags).map(normalizeTagName).filter(Boolean);
                return { ...p, ...patch, tags: nextTags };
            });
            return { ...prev, posts: nextPosts };
        });
        if (patch.tags) upsertTagsFromNames(patch.tags);
    };

    const deletePost = (id: string) => {
        setStore((prev) => ({ ...prev, posts: prev.posts.filter((p) => p.id !== id) }));
    };

    const incrementViewBySlug = (slug: string) => {
        setStore((prev) => ({
            ...prev,
            posts: prev.posts.map((p) => (p.slug === slug ? { ...p, views: p.views + 1 } : p)),
        }));
    };

    const addTag = (name: string) => {
        const normalized = normalizeTagName(name);
        if (!normalized) return;
        setStore((prev) => {
            const exists = prev.tags.some((t) => t.name === normalized);
            if (exists) return prev;
            return {
                ...prev,
                tags: [...prev.tags, { id: String(Date.now()), name: normalized }],
            };
        });
    };

    const renameTag = (tagId: string, nextNameRaw: string) => {
        const nextName = normalizeTagName(nextNameRaw);
        if (!nextName) return;

        setStore((prev) => {
            const current = prev.tags.find((t) => t.id === tagId);
            if (!current) return prev;

            const nextTags = prev.tags.map((t) => (t.id === tagId ? { ...t, name: nextName } : t));
            const nextPosts = prev.posts.map((p) => ({
                ...p,
                tags: (p.tags || []).map((t) => (t === current.name ? nextName : t)),
            }));

            return { ...prev, tags: nextTags, posts: nextPosts };
        });
    };

    const deleteTag = (tagId: string) => {
        setStore((prev) => {
            const current = prev.tags.find((t) => t.id === tagId);
            if (!current) return prev;

            const nextTags = prev.tags.filter((t) => t.id !== tagId);
            const nextPosts = prev.posts.map((p) => ({
                ...p,
                tags: (p.tags || []).filter((t) => t !== current.name),
            }));

            return { ...prev, tags: nextTags, posts: nextPosts };
        });
    };

    return {
        store,
        allTagNames,
        tagUsageCountByName,
        addPost,
        updatePost,
        deletePost,
        incrementViewBySlug,
        addTag,
        renameTag,
        deleteTag,
        upsertTagsFromNames,
    };
}

const HomePage: React.FC<{
    posts: Post[];
    tags: string[];
    onOpenPost: (slug: string) => void;
}> = ({ posts, tags, onOpenPost }) => {
    const [currentPage, setCurrentPage] = useState(1);
    const [searchText, setSearchText] = useState<string>('');
    const [selectedTag, setSelectedTag] = useState<string | null>(null);
    const pageSize = 9;
    const debouncedSearch = useDebouncedValue(searchText, 300);

    const filtered = useMemo(() => {
        let next = posts.filter((p) => p.status === 'published');
        if (debouncedSearch.trim() !== '') {
            const q = debouncedSearch.trim().toLowerCase();
            next = next.filter((p) => p.title.toLowerCase().includes(q));
        }
        if (selectedTag) {
            next = next.filter((p) => (p.tags || []).includes(selectedTag));
        }
        return next;
    }, [posts, debouncedSearch, selectedTag]);

    useEffect(() => {
        setCurrentPage(1);
    }, [debouncedSearch, selectedTag]);

    const currentData = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);

    return (
        <div>
            <Row justify="space-between" align="middle" style={{ marginBottom: 24 }}>
                <Col xs={24} md={12} style={{ marginBottom: 16 }}>
                    <Search
                        placeholder="Tìm bài viết..."
                        allowClear
                        onChange={(e) => setSearchText(e.target.value)}
                        style={{ maxWidth: 420 }}
                    />
                </Col>
                <Col xs={24} md={12} style={{ textAlign: 'right' }}>
                    <Space wrap>
                        <Text strong>Lọc thẻ:</Text>
                        {tags.map((tag) => (
                            <Tag.CheckableTag
                                key={tag}
                                checked={selectedTag === tag}
                                onChange={(checked) => setSelectedTag(checked ? tag : null)}
                            >
                                {tag}
                            </Tag.CheckableTag>
                        ))}
                        {selectedTag && (
                            <Button size="small" type="link" onClick={() => setSelectedTag(null)}>
                                Bỏ lọc
                            </Button>
                        )}
                    </Space>
                </Col>
            </Row>

            <Row gutter={[24, 24]}>
                {currentData.map((post) => (
                    <Col xs={24} sm={12} md={8} key={post.id}>
                        <Card
                            hoverable
                            onClick={() => onOpenPost(post.slug)}
                            cover={
                                <img
                                    alt={post.title}
                                    src={post.coverImageUrl}
                                    style={{ height: 200, objectFit: 'cover' }}
                                />
                            }
                            actions={[
                                <span key="author">
                                    <UserOutlined /> {AUTHOR_NAME}
                                </span>,
                                <span key="date">
                                    <CalendarOutlined /> {post.createdAt}
                                </span>,
                            ]}
                        >
                            <Card.Meta
                                title={
                                    <Title
                                        level={5}
                                        style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
                                    >
                                        {post.title}
                                    </Title>
                                }
                                description={<Paragraph ellipsis={{ rows: 2 }}>{excerptFromMarkdown(post.content)}</Paragraph>}
                            />
                            <div style={{ marginTop: 12 }}>
                                {(post.tags || []).map((tag) => (
                                    <Tag
                                        color="blue"
                                        key={tag}
                                        onClick={(e) => {
                                            e.preventDefault();
                                            e.stopPropagation();
                                            setSelectedTag(tag);
                                        }}
                                        style={{ cursor: 'pointer' }}
                                    >
                                        {tag}
                                    </Tag>
                                ))}
                            </div>
                        </Card>
                    </Col>
                ))}
            </Row>

            <div style={{ textAlign: 'center', marginTop: 32 }}>
                <Pagination
                    current={currentPage}
                    pageSize={pageSize}
                    total={filtered.length}
                    onChange={(page) => setCurrentPage(page)}
                    showSizeChanger={false}
                />
            </div>
        </div>
    );
};

const PostDetail: React.FC<{
    posts: Post[];
    onViewed: (slug: string) => void;
    slug: string;
    onBack: () => void;
    onOpenPost: (slug: string) => void;
}> = ({ posts, onViewed, slug, onBack, onOpenPost }) => {
    const [post, setPost] = useState<Post | null>(null);
    const viewedRef = useRef<string | null>(null);

    useEffect(() => {
        const foundPost = posts.find((p) => p.slug === slug);
        if (foundPost) {
            setPost(foundPost);
        }
    }, [slug, posts]);

    useEffect(() => {
        if (!post) return;
        if (viewedRef.current === post.slug) return;
        viewedRef.current = post.slug;
        onViewed(post.slug);
    }, [post, onViewed]);

    if (post === null) return <div style={{ textAlign: 'center', marginTop: 50 }}>Không tìm thấy bài viết</div>;

    const relatedPosts = posts
        .filter(
            (p) =>
                p.id !== post.id &&
                p.status === 'published' &&
                (p.tags || []).some((t) => (post.tags || []).includes(t)),
        )
        .slice(0, 3);

    return (
        <div style={{ maxWidth: 800, margin: '0 auto' }}>
            <Button
                type="link"
                icon={<ArrowLeftOutlined />}
                onClick={onBack}
                style={{ paddingLeft: 0, marginBottom: 16 }}
            >
                Quay lại danh sách
            </Button>
            <img
                src={post.coverImageUrl}
                alt="cover"
                style={{
                    width: '100%',
                    height: 300,
                    objectFit: 'cover',
                    borderRadius: 8,
                    marginBottom: 24,
                }}
            />
            <Title level={1}>{post.title}</Title>
            <Space split={<Divider type="vertical" />} style={{ marginBottom: 24, color: '#888' }}>
                <span><UserOutlined /> {AUTHOR_NAME}</span>
                <span><CalendarOutlined /> {post.createdAt}</span>
                <span>Lượt xem: {post.views}</span>
                <span>{(post.tags || []).map((t) => <Tag key={t}>{t}</Tag>)}</span>
            </Space>
            <div className="markdown-body" style={{ fontSize: 16, lineHeight: 1.8 }}>
                <ReactMarkdown>{post.content}</ReactMarkdown>
            </div>
            <Divider />
            <Title level={4}>Bài viết liên quan</Title>
            <List
                grid={{ gutter: 16, column: 3 }}
                dataSource={relatedPosts}
                renderItem={(item) => (
                    <List.Item>
                        <Card size="small" hoverable onClick={() => onOpenPost(item.slug)}>
                            <Card.Meta title={item.title} description={<Text type="secondary">{item.createdAt}</Text>} />
                        </Card>
                    </List.Item>
                )}
            />
        </div>
    );
};

const AboutPage: React.FC = () => (
    <Row justify="center" style={{ marginTop: 40 }}>
        <Col xs={24} sm={16} md={12}>
            <Card style={{ textAlign: 'center' }}>
                <Avatar size={120} src="https://hanoidep.vn/wp-content/uploads/2025/11/anh-avatar-hai-huoc-18.jpg" />
                <Title level={3} style={{ marginTop: 16 }}>Phùng Khắc Phúc</Title>
                <Text type="secondary">Frontend Developer & Tech Blogger</Text>
                <Paragraph style={{ marginTop: 16 }}>
                    Mình là Phúc, một sinh viên năm 2 ngành cử nhân công nghệ thông tin trường PTIT. Blog này là nơi mình chia sẻ kiến thức và kinh nghiệm mà mình đã học được.
                </Paragraph>
                <Divider plain>Kỹ năng</Divider>
                <Space wrap>
                    <Tag color="cyan">ReactJS</Tag>
                    <Tag color="blue">TypeScript</Tag>
                    <Tag color="purple">NodeJS</Tag>
                    <Tag color="volcano">Ant Design</Tag>
                </Space>
                <Divider plain>Kết nối</Divider>
                <Space size="large">
                    <Button
                        type="text"
                        icon={<GithubOutlined style={{ fontSize: 24 }} />}
                        href="https://github.com/Phuc221006"
                    />
                    <Button
                        type="text"
                        icon={<FacebookOutlined style={{ fontSize: 24, color: '#1877F2' }} />}
                        href="https://www.facebook.com/phuc.phungkhac.50?locale=vi_VN"
                    />
                </Space>
            </Card>
        </Col>
    </Row>
);

const AdminPosts: React.FC<{
    posts: Post[];
    tags: string[];
    onAdd: (input: Omit<Post, 'id' | 'author' | 'createdAt' | 'views'>) => void;
    onUpdate: (id: string, patch: Partial<Post>) => void;
    onDelete: (id: string) => void;
}> = ({ posts, tags, onAdd, onUpdate, onDelete }) => {
    const [searchText, setSearchText] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingPost, setEditingPost] = useState<Post | null>(null);
    const [form] = Form.useForm();

    const openModal = (record?: Post) => {
        if (record) {
            setEditingPost(record);
            form.setFieldsValue({
                ...record,
                status: record.status,
                coverImageUrl: record.coverImageUrl,
            });
        } else {
            setEditingPost(null);
            form.resetFields();
        }
        setIsModalOpen(true);
    };

    const handleDelete = (id: string) => {
        onDelete(id);
        message.success('Đã xóa bài viết!');
    };

    const isSlugUnique = (slug: string, ignoreId?: string) => {
        const norm = slug.trim().toLowerCase();
        return !posts.some((p) => p.slug.trim().toLowerCase() === norm && p.id !== ignoreId);
    };

    const handleSave = (values: any) => {
        const payload = {
            title: values.title.trim(),
            slug: values.slug.trim(),
            content: values.content,
            coverImageUrl: values.coverImageUrl || 'https://picsum.photos/seed/cover/800/400',
            tags: (values.tags || []).map(normalizeTagName).filter(Boolean),
            status: values.status as Post['status'],
        };

        if (!isSlugUnique(payload.slug, editingPost?.id)) {
            message.error('Slug đã tồn tại, vui lòng chọn slug khác.');
            return;
        }

        if (editingPost) {
            onUpdate(editingPost.id, payload);
            message.success('Cập nhật thành công!');
        } else {
            onAdd(payload);
            message.success('Thêm bài viết thành công!');
        }
        setIsModalOpen(false);
    };

    const columns = [
        {
            title: 'Tiêu đề',
            dataIndex: 'title',
            key: 'title',
            filteredValue: searchText !== '' ? [searchText] : undefined,
            onFilter: (value: any, record: Post) =>
                record.title.toLowerCase().includes(String(value).toLowerCase()),
        },
        {
            title: 'Trạng thái',
            dataIndex: 'status',
            key: 'status',
            render: (status: Post['status']) => (
                <Tag color={status === 'published' ? 'green' : 'orange'}>
                    {status === 'published' ? 'Đã đăng' : 'Nháp'}
                </Tag>
            ),
            filters: [
                { text: 'Đã đăng', value: 'published' },
                { text: 'Nháp', value: 'draft' },
            ],
            onFilter: (value: any, record: Post) => record.status === value,
        },
        {
            title: 'Thẻ',
            dataIndex: 'tags',
            key: 'tags',
            render: (t: string[]) => <>{(t || []).map((tag) => <Tag key={tag}>{tag}</Tag>)}</>,
        },
        {
            title: 'Lượt xem',
            dataIndex: 'views',
            key: 'views',
            sorter: (a: Post, b: Post) => a.views - b.views,
            width: 110,
        },
        { title: 'Ngày tạo', dataIndex: 'createdAt', key: 'createdAt', width: 130 },
        {
            title: 'Hành động',
            key: 'action',
            width: 110,
            render: (_: any, record: Post) => (
                <Space size="small">
                    <Button type="text" icon={<EditOutlined />} style={{ color: '#1890ff' }} onClick={() => openModal(record)} />
                    <Popconfirm title="Xóa bài viết?" onConfirm={() => handleDelete(record.id)} okText="Xóa" cancelText="Hủy" okButtonProps={{ danger: true }}>
                        <Button type="text" danger icon={<DeleteOutlined />} />
                    </Popconfirm>
                </Space>
            ),
        },
    ];

    return (
        <div>
            <Row justify="space-between" style={{ marginBottom: 16 }}>
                <Search placeholder="Tìm theo tiêu đề..." allowClear onChange={(e) => setSearchText(e.target.value)} style={{ width: 300 }} />
                <Button type="primary" icon={<PlusOutlined />} onClick={() => openModal()}>Thêm bài viết</Button>
            </Row>
            <Table columns={columns as any} dataSource={posts} rowKey="id" pagination={{ pageSize: 8 }} />

            <Modal
                title={editingPost ? "Sửa bài viết" : "Thêm bài viết mới"}
                open={isModalOpen}
                onOk={() => form.submit()}
                onCancel={() => setIsModalOpen(false)}
                width={800}
                okText="Lưu"
                cancelText="Hủy"
                destroyOnClose
            >
                <Form form={form} layout="vertical" onFinish={handleSave}>
                    <Form.Item name="title" label="Tiêu đề" rules={[{ required: true, message: 'Vui lòng nhập tiêu đề' }]}>
                        <Input placeholder="Nhập tiêu đề bài viết" />
                    </Form.Item>
                    <Form.Item
                        name="slug"
                        label="Slug (URL)"
                        rules={[
                            { required: true, message: 'Vui lòng nhập slug' },
                            {
                                validator: async (_, value) => {
                                    const v = String(value || '').trim();
                                    if (!v) return Promise.resolve();
                                    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(v)) {
                                        return Promise.reject(new Error('Slug chỉ gồm chữ thường, số và dấu "-"'));
                                    }
                                    if (!isSlugUnique(v, editingPost?.id)) {
                                        return Promise.reject(new Error('Slug đã tồn tại'));
                                    }
                                    return Promise.resolve();
                                },
                            },
                        ]}
                        extra="Gợi ý: có thể đặt theo tiêu đề, ví dụ: react-hooks-co-ban"
                    >
                        <Input
                            placeholder="vi-du-bai-viet"
                            addonAfter={
                                <Button
                                    size="small"
                                    type="link"
                                    onClick={() => {
                                        const t = String(form.getFieldValue('title') || '');
                                        const next = toSlug(t);
                                        form.setFieldsValue({ slug: next });
                                    }}
                                >
                                    Tạo từ tiêu đề
                                </Button>
                            }
                        />
                    </Form.Item>
                    <Form.Item name="coverImageUrl" label="Ảnh đại diện (URL)">
                        <Input placeholder="https://..." />
                    </Form.Item>
                    <Form.Item name="tags" label="Thẻ">
                        <Select
                            mode="tags"
                            placeholder="Chọn hoặc nhập thẻ mới"
                            options={tags.map((tag) => ({ label: tag, value: tag }))}
                        />
                    </Form.Item>
                    <Form.Item name="status" label="Trạng thái" rules={[{ required: true }]}>
                        <Select>
                            <Select.Option value="published">Đã đăng</Select.Option>
                            <Select.Option value="draft">Nháp</Select.Option>
                        </Select>
                    </Form.Item>
                    <Form.Item name="content" label="Nội dung (Markdown)" rules={[{ required: true }]}>
                        <Input.TextArea rows={8} placeholder="Hỗ trợ viết bằng Markdown..." />
                    </Form.Item>
                </Form>
            </Modal>
        </div>
    );
};
const AdminTags: React.FC<{
    tags: TagData[];
    usageCountByName: Map<string, number>;
    onAdd: (name: string) => void;
    onRename: (id: string, nextName: string) => void;
    onDelete: (id: string) => void;
}> = ({ tags, usageCountByName, onAdd, onRename, onDelete }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingTag, setEditingTag] = useState<TagData | null>(null);
    const [form] = Form.useForm();

    const openModal = (record?: TagData) => {
        if (record) {
            setEditingTag(record);
            form.setFieldsValue(record);
        } else {
            setEditingTag(null);
            form.resetFields();
        }
        setIsModalOpen(true);
    };

    const handleSave = (values: any) => {
        if (editingTag) {
            onRename(editingTag.id, values.name);
            message.success('Sửa thẻ thành công!');
        } else {
            onAdd(values.name);
            message.success('Thêm thẻ mới thành công!');
        }
        setIsModalOpen(false);
    };

    const columns = [
        { title: 'Tên Thẻ', dataIndex: 'name', key: 'name', render: (text: string) => <Tag color="blue">{text}</Tag> },
        {
            title: 'Số bài viết đang dùng',
            key: 'usageCount',
            render: (_: any, record: TagData) => usageCountByName.get(record.name) || 0,
            width: 180,
        },
        {
            title: 'Hành động',
            key: 'action',
            render: (_: any, record: TagData) => (
                <Space>
                    <Button size="small" type="link" onClick={() => openModal(record)}>Sửa</Button>
                    <Popconfirm
                        title="Xóa thẻ này?"
                        onConfirm={() => {
                            onDelete(record.id);
                            message.success('Đã xóa thẻ!');
                        }}
                        okText="Xóa"
                        cancelText="Hủy"
                        okButtonProps={{ danger: true }}
                    >
                        <Button size="small" type="link" danger>Xóa</Button>
                    </Popconfirm>
                </Space>
            ),
        },
    ];

    return (
        <div>
            <Button type="primary" icon={<PlusOutlined />} style={{ marginBottom: 16 }} onClick={() => openModal()}>Thêm thẻ mới</Button>
            <Table columns={columns as any} dataSource={tags} rowKey="id" pagination={false} style={{ maxWidth: 700 }} />

            <Modal
                title={editingTag ? "Sửa Thẻ" : "Thêm Thẻ Mới"}
                open={isModalOpen}
                onOk={() => form.submit()}
                onCancel={() => setIsModalOpen(false)}
                okText="Lưu"
                cancelText="Hủy"
                destroyOnClose
            >
                <Form form={form} layout="vertical" onFinish={handleSave}>
                    <Form.Item name="name" label="Tên Thẻ" rules={[{ required: true, message: 'Vui lòng nhập tên thẻ' }]}>
                        <Input placeholder="Ví dụ: React, NodeJs..." />
                    </Form.Item>
                </Form>
            </Modal>
        </div>
    );
};
type ViewKey = 'home' | 'post' | 'about' | 'admin-posts' | 'admin-tags';

const TopNav: React.FC<{
    selectedKey: ViewKey;
    onSelect: (key: ViewKey) => void;
}> = ({ selectedKey, onSelect }) => (
    <Header
        style={{
            display: 'flex',
            alignItems: 'center',
            background: '#fff',
            borderBottom: '1px solid #f0f0f0',
        }}
    >
        <div style={{ fontSize: '20px', fontWeight: 'bold', marginRight: '40px', color: '#1890ff' }}>
            Phuc's Blog
        </div>
        <Menu
            mode="horizontal"
            selectedKeys={[selectedKey === 'post' ? 'home' : selectedKey]}
            style={{ flex: 1, borderBottom: 'none' }}
            onClick={(e) => onSelect(e.key as ViewKey)}
            items={[
                { key: 'home', label: 'Trang Chủ' },
                { key: 'about', label: 'Giới Thiệu' },
                { key: 'admin-posts', label: 'QL Bài viết' },
                { key: 'admin-tags', label: 'QL Thẻ' },
            ]}
        />
    </Header>
);

const BT1_7: React.FC = () => {
    const blog = useBlogStore();
    const publishedTagNames = useMemo(() => {
        return [...blog.allTagNames].sort((a, b) => a.localeCompare(b));
    }, [blog.allTagNames]);

    const [view, setView] = useState<ViewKey>('home');
    const [activeSlug, setActiveSlug] = useState<string>('');

    const openPost = (slug: string) => {
        setActiveSlug(slug);
        setView('post');
    };

    const contentNode = useMemo(() => {
        if (view === 'about') return <AboutPage />;
        if (view === 'admin-posts') {
            return (
                <AdminPosts
                    posts={blog.store.posts}
                    tags={publishedTagNames}
                    onAdd={blog.addPost}
                    onUpdate={blog.updatePost}
                    onDelete={blog.deletePost}
                />
            );
        }
        if (view === 'admin-tags') {
            return (
                <AdminTags
                    tags={blog.store.tags}
                    usageCountByName={blog.tagUsageCountByName}
                    onAdd={blog.addTag}
                    onRename={blog.renameTag}
                    onDelete={blog.deleteTag}
                />
            );
        }
        if (view === 'post') {
            return (
                <PostDetail
                    posts={blog.store.posts}
                    onViewed={blog.incrementViewBySlug}
                    slug={activeSlug}
                    onBack={() => setView('home')}
                    onOpenPost={openPost}
                />
            );
        }
        return <HomePage posts={blog.store.posts} tags={publishedTagNames} onOpenPost={openPost} />;
    }, [
        activeSlug,
        blog.addPost,
        blog.deletePost,
        blog.deleteTag,
        blog.incrementViewBySlug,
        blog.renameTag,
        blog.store.posts,
        blog.store.tags,
        blog.tagUsageCountByName,
        blog.updatePost,
        blog.addTag,
        publishedTagNames,
        view,
    ]);

    return (
        <Layout style={{ minHeight: '100vh' }}>
            <TopNav selectedKey={view} onSelect={(k) => setView(k)} />

            <Content style={{ padding: '40px 50px', background: '#f5f5f5' }}>
                <div style={{ background: '#fff', padding: 24, borderRadius: 8, minHeight: 600 }}>
                    {contentNode}
                </div>
            </Content>

            <Footer style={{ textAlign: 'center' }}>
                My Personal Blog ©{new Date().getFullYear()} Created with React & Ant Design
            </Footer>
        </Layout>
    );
};

export default BT1_7;