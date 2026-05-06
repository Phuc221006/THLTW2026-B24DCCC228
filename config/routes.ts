import path from "path";

export default [
	{
		path: '/user',
		layout: false,
		routes: [
			{
				path: '/user/login',
				layout: false,
				name: 'login',
				component: './user/Login',
			},
			{
				path: '/user',
				redirect: '/user/login',
			},
		],
	},

	///////////////////////////////////
	// DEFAULT MENU
	{
		path: '/dashboard',
		name: 'Dashboard',
		component: './TrangChu',
		icon: 'HomeOutlined',
	},
	{
		path: '/gioi-thieu',
		name: 'About',
		component: './TienIch/GioiThieu',
		hideInMenu: true,
	},
	{
		path: '/random-user',
		name: 'RandomUser',
		component: './RandomUser',
		icon: 'ArrowsAltOutlined',
	},
	{
		path: '/todo-list',
		name: 'TodoList',
		icon: 'OrderedListOutlined',
		component: './TodoList',
	},
	{
        path: '/bai-tap-1',
        name: 'Bài tập 1',
        icon: 'TableOutlined',
        component: './Product',
    },
	{
		path: '/bai-tap-2',
		name: 'Bài tập 2',
		icon: 'TableOutlined',
		component: './Manage',
	},
	{
		path: '/bai-1-TH',
		name: 'Bài 1 Thực Hành',
		icon: 'TableOutlined',
		component: './Game',
	},
	{
		path: '/bai-2-TH',
		name: 'Bài 2 Thực Hành',
		icon: "TableOutlined",
		component: './Bai2TH',
	},
	{
		path: '/bai-th1-2',
		name: 'Bài TH 1 buổi 2',
		icon: "TableOutlined",
		component: './BT1_2',
	},
	{
		path: '/bai-th2-2',
		name: 'Bài TH 2 buổi 2',
		icon: "TableOutlined",
		component: './BT2_2',
	},
	{
		path: '/bai-th1-3',
		name: 'Bài TH 1 buổi 3',
		icon: "TableOutlined",
		component: './BT1_3',
	},
	{
		path: "/bai-th1-4",
		name: 'Bài TH 1 buổi 4',
		icon: "TableOutlined",
		component: './BT1_4',
	},
	{
		path: "/bai-th1-5",
		name: 'Bài TH 1 buổi 5',
		icon: "TableOutlined",
		component: './BT1_5',
	},
	{
		path: "/bai-th1-6",
		name: 'Bài TH 1 buổi 6',
		icon: "TableOutlined",
		component: './BT1_6',
	},
	{
		path: "/kiem-tra-giua-ky",
		name: 'Kiểm tra giữa kỳ',
		icon: "TableOutlined",
		component: './KTGK',
	},
	{
		path: "/bai-th1-7",
		name: 'Bài TH 1 buổi 7',
		icon: "TableOutlined",
		component: './BT1_7',
	},
	{
		path: "/bai-th1-8",
		name: 'Bài TH 1 buổi 8',
		icon: "TableOutlined",
		component: './BT1_8',
	},
	{
		path: "/bai-th1-9",
		name: 'Bài TH 1 buổi 9',
		icon: "TableOutlined",
		component: './BT1_9',
	},

	// DANH MUC HE THONG
	// {
	// 	name: 'DanhMuc',
	// 	path: '/danh-muc',
	// 	icon: 'copy',
	// 	routes: [
	// 		{
	// 			name: 'ChucVu',
	// 			path: 'chuc-vu',
	// 			component: './DanhMuc/ChucVu',
	// 		},
	// 	],
	// },

	{
		path: '/notification',
		routes: [
			{
				path: '/notification/subscribe',
				exact: true,
				component: './ThongBao/Subscribe',
			},
			{
				path: '/notification/check',
				exact: true,
				component: './ThongBao/Check',
			},
			{
				path: '/notification',
				exact: true,
				component: './ThongBao/NotifOneSignal',
			},
		],
		layout: false,
		hideInMenu: true,
	},
	{
		path: '/',
		redirect: '/dashboard',
	},
	{
		path: '/403',
		component: './exception/403/403Page',
		layout: false,
	},
	{
		path: '/hold-on',
		component: './exception/DangCapNhat',
		layout: false,
	},
	{
		component: './exception/404',
	},
];