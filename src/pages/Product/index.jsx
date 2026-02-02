import React from 'react';
import { Table, Button } from 'antd';

export default () => {
  const dataSource = [
    { key: '1', name: 'Áo thun', price: 120000, quantity: 10 },
    { key: '2', name: 'Quần jean', price: 350000, quantity: 5 },
    { key: '3', name: 'Giày thể thao', price: 800000, quantity: 3 },
    { key: '4', name: 'Balo', price: 250000, quantity: 7 },
    { key: '5', name: 'Mũ lưỡi trai', price: 90000, quantity: 15 },
  ];

  const columns = [
    { title: 'STT', render: (text, record, index) => index + 1 },
    { title: 'Tên sản phẩm', dataIndex: 'name' },
    {
      title: 'Giá',
      dataIndex: 'price',
      render: (price) => price.toLocaleString() + ' đ',
    },
    { title: 'Số lượng', dataIndex: 'quantity' },
    {
      title: 'Thao tác',
      render: () => (
        <>
          <Button type="link">Sửa</Button>
          <Button type="link" danger>Xóa</Button>
        </>
      ),
    },
  ];

  return <Table columns={columns} dataSource={dataSource} pagination={false} />;
};
