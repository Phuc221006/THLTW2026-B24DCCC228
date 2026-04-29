

import { Tabs } from 'antd';
import Dashboard from './Dashboard';
import WorkoutLog from './WorkoutLog';
import HealthLog from './HealthLog';
import GoalManagement from './GoalManagement';
import ExerciseLibrary from './ExerciseLibrary';

const { TabPane } = Tabs;

const BT1_8 = () => {
	return (
		<div style={{ padding: 24 }}>
			<h1>Ứng dụng thể dục - Theo dõi sức khỏe</h1>
			<Tabs defaultActiveKey="dashboard">
				<TabPane tab="Dashboard" key="dashboard">
					<Dashboard />
				</TabPane>
				<TabPane tab="Nhật ký tập luyện" key="workout-log">
					<WorkoutLog />
				</TabPane>
				<TabPane tab="Nhật ký sức khỏe" key="health-log">
					<HealthLog />
				</TabPane>
				<TabPane tab="Quản lý mục tiêu" key="goal-management">
					<GoalManagement />
				</TabPane>
				<TabPane tab="Thư viện bài tập" key="exercise-library">
					<ExerciseLibrary />
				</TabPane>
			</Tabs>
		</div>
	);
};

export default BT1_8;
