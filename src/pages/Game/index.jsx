import React, { useState, useEffect } from 'react';
import { Card, Input, Button, Typography, Space, Alert } from 'antd';

const { Text } = Typography;

const Game = () => {
  const MAX_ATTEMPTS = 10;

  const [target, setTarget] = useState(null);
  const [guess, setGuess] = useState('');
  const [message, setMessage] = useState('');
  const [attempts, setAttempts] = useState(0);
  const [finished, setFinished] = useState(false);
  const [status, setStatus] = useState('');

  // generate random number when component mounts or when reset
  const resetGame = () => {
    const num = Math.floor(Math.random() * 100) + 1;
    setTarget(num);
    setGuess('');
    setMessage('');
    setStatus('');
    setAttempts(0);
    setFinished(false);
  };

  useEffect(() => {
    resetGame();
  }, []);

  const handleSubmit = () => {
    if (finished) return;
    const n = parseInt(guess, 10);
    if (isNaN(n) || n < 1 || n > 100) {
      setMessage('Vui lòng nhập số từ 1 đến 100');
      setStatus('warning');
      return;
    }
    const next = attempts + 1;
    setAttempts(next);

    let currentMessage = '';
    let currentStatus = 'info';
    let isFinished = false;

    if (n === target) {
      currentMessage = 'Chúc mừng! Bạn đã đoán đúng!';
      currentStatus = 'success';
      isFinished = true;
    } else if (n < target) {
      currentMessage = 'Bạn đoán quá thấp!';
      currentStatus = 'info';
    } else {
      currentMessage = 'Bạn đoán quá cao!';
      currentStatus = 'info';
    }

    if (next >= MAX_ATTEMPTS && n !== target) {
      currentMessage = `Bạn đã hết lượt! Số đúng là ${target}.`;
      currentStatus = 'error';
      isFinished = true;
    }

    setMessage(currentMessage);
    setStatus(currentStatus);
    if (isFinished) setFinished(true);
  };

  return (
    <div className="game-container" style={{ padding: 24, display: 'flex', justifyContent: 'center' }}>
      <Card title="Trò chơi đoán số" style={{ width: 400 }}>
        <Space direction="vertical" size="middle" style={{ width: '100%' }}>
          <Text>Hệ thống chọn một số ngẫu nhiên từ 1 đến 100. Bạn có {MAX_ATTEMPTS} lượt đoán.</Text>
          
          <Space.Compact style={{ width: '100%' }}>
            <Input
              type="number"
              value={guess}
              onChange={(e) => setGuess(e.target.value)}
              disabled={finished}
              onPressEnter={handleSubmit}
              placeholder="Nhập số"
            />
            <Button type="primary" onClick={handleSubmit} disabled={finished || attempts >= MAX_ATTEMPTS}>
              Đoán
            </Button>
          </Space.Compact>

          {message && <Alert message={message} type={status} showIcon />}
          
          {!finished && attempts > 0 && (
            <Text type="secondary">Lượt đã dùng: {attempts}/{MAX_ATTEMPTS}</Text>
          )}
          
          {finished && (
            <Button block onClick={resetGame}>Chơi lại</Button>
          )}
        </Space>
      </Card>
    </div>
  );
};

export default Game;
