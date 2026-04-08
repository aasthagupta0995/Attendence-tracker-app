import React, { useMemo, useState, useEffect } from 'react'
import { Calendar, Card, Row, Col, Typography, Badge, Button, Divider, Statistic } from 'antd'
import { ClockCircleOutlined, CheckCircleOutlined, CalendarOutlined } from '@ant-design/icons'
import { useAttendenceStore } from './zustand/useAttendence';
import moment from 'moment';

const { Title, Text } = Typography;

const App = () => {
  const [currentTime, setCurrentTime] = useState(moment());
  const { attendences, checkIn, checkOut } = useAttendenceStore();
  
  // Update current time every second
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(moment());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const { activeAttendence, isCheckedIn, todayStats, hasCompletedToday } = useMemo(() => {
    const today = moment().format('YYYY-MM-DD');
    
    // Find any active session for today
    const active = attendences.find(attendence => 
      attendence.status === 'active' && 
      moment(attendence.checkInTime).format('YYYY-MM-DD') === today
    );

    // Get all attendances for today (both active and completed)
    const todayAttendances = attendences.filter(attendence => 
      moment(attendence.checkInTime).format('YYYY-MM-DD') === today
    );
    
    // Get completed sessions for today
    const completed = attendences.filter(attendence => 
      attendence.status === 'inactive' && 
      moment(attendence.checkInTime).format('YYYY-MM-DD') === today
    );

    // Calculate total hours worked today from completed sessions
    const totalHoursToday = completed.reduce((total, attendance) => {
      if (attendance.checkOutTime) {
        const duration = moment(attendance.checkOutTime, 'M/D/YYYY, h:mm:ss A')
          .diff(moment(attendance.checkInTime, 'M/D/YYYY, h:mm:ss A'), 'hours', true);
        return total + duration;
      }
      return total;
    }, 0);
    
    return {
      activeAttendence: active || null,
      isCheckedIn: !!active,
      hasCompletedToday: completed.length > 0,
      todayStats: {
        sessions: todayAttendances.length,
        hoursWorked: totalHoursToday,
        isActive: !!active,
        completedSessions: completed.length
      }
    };
  }, [attendences]);

  const handleCheckIn = () => {
    if (!isCheckedIn) {
      checkIn({
        id: Date.now(),
        checkInTime: new Date().toLocaleString(),
        status: 'active'
      });
    }
  };

  const handleCheckOut = () => {
    if (isCheckedIn && activeAttendence) {
      checkOut(activeAttendence.id, {
        checkOutTime: new Date().toLocaleString(),
        status: 'inactive'
      });
    }
  };

  const getWorkingTime = () => {
    if (isCheckedIn && activeAttendence) {
      const startTime = moment(activeAttendence.checkInTime, 'M/D/YYYY, h:mm:ss A');
      const duration = currentTime.diff(startTime);
      return moment.utc(duration).format('HH:mm:ss');
    }
    return '00:00:00';
  };
  


  const onDateChange = (date) => {
    console.log('Selected date:', date.format('YYYY-MM-DD'));
  };

  return (
    <div style={{ 
      minHeight: '100vh', 
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      padding: '24px'
    }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        {/* Header */}
        <Card style={{ marginBottom: '24px', textAlign: 'center' }}>
          <Title level={2} style={{ margin: 0, color: '#1890ff' }}>
            <ClockCircleOutlined /> Professional Attendance Tracker
          </Title>
          <Text type="secondary">
            {currentTime.format('dddd, MMMM Do YYYY')}
          </Text>
        </Card>

        <Row gutter={[24, 24]}>
          {/* Time Clock Section */}
          <Col xs={24} lg={12}>
            <Card>
              <div style={{ textAlign: 'center' }}>
                <Title level={3}>
                  <ClockCircleOutlined /> Time Clock
                </Title>
                
                <div style={{ margin: '24px 0' }}>
                  <Title level={1} style={{ 
                    fontSize: '3rem', 
                    color: isCheckedIn ? '#52c41a' : '#8c8c8c',
                    margin: '16px 0'
                  }}>
                    {currentTime.format('HH:mm:ss')}
                  </Title>
                  
                  {isCheckedIn && (
                    <div>
                      <Badge status="processing" text="Currently Working" />
                      <div style={{ marginTop: '16px' }}>
                        <Title level={4} style={{ color: '#52c41a' }}>
                          Session Duration: {getWorkingTime()}
                        </Title>
                        <Text type="secondary">
                          Started at: {activeAttendence?.checkInTime}
                        </Text>
                      </div>
                    </div>
                  )}
                </div>

                <Button
                  type="primary"
                  size="large"
                  icon={isCheckedIn ? <CheckCircleOutlined /> : <ClockCircleOutlined />}
                  onClick={isCheckedIn ? handleCheckOut : handleCheckIn}
                  style={{
                    height: '60px',
                    fontSize: '18px',
                    padding: '0 40px',
                    backgroundColor: isCheckedIn ? '#ff4d4f' : '#52c41a',
                    borderColor: isCheckedIn ? '#ff4d4f' : '#52c41a'
                  }}
                >
                  {isCheckedIn ? 'Check Out' : hasCompletedToday ? 'Start New Session' : 'Check In'}
                </Button>
                
                {hasCompletedToday && !isCheckedIn && (
                  <div style={{ marginTop: '12px' }}>
                    <Text type="secondary" style={{ fontSize: '14px' }}>
                      You can start multiple sessions per day
                    </Text>
                  </div>
                )}
              </div>
            </Card>
          </Col>

          {/* Today's Statistics */}
          <Col xs={24} lg={12}>
            <Card title={<><CalendarOutlined /> Today's Summary</>}>
              <Row gutter={16}>
                <Col span={8}>
                  <Statistic
                    title="Total Sessions"
                    value={todayStats.sessions}
                    prefix={<ClockCircleOutlined />}
                  />
                </Col>
                <Col span={8}>
                  <Statistic
                    title="Completed"
                    value={todayStats.completedSessions}
                    prefix={<CheckCircleOutlined />}
                  />
                </Col>
                <Col span={8}>
                  <Statistic
                    title="Hours Worked"
                    value={todayStats.hoursWorked}
                    precision={2}
                    suffix="hrs"
                  />
                </Col>
              </Row>
              
              <Divider />
              
              <div style={{ textAlign: 'center' }}>
                <Badge 
                  status={todayStats.isActive ? 'processing' : hasCompletedToday ? 'success' : 'default'}
                  text={
                    todayStats.isActive 
                      ? 'Currently Active - Session in Progress' 
                      : hasCompletedToday 
                      ? `${todayStats.completedSessions} Session${todayStats.completedSessions > 1 ? 's' : ''} Completed Today`
                      : 'Ready to Start Work'
                  }
                />
                
                {!todayStats.isActive && hasCompletedToday && (
                  <div style={{ marginTop: '8px' }}>
                    <Text type="secondary" style={{ fontSize: '12px' }}>
                      Click "Check In" to start a new session
                    </Text>
                  </div>
                )}
              </div>
            </Card>
          </Col>
        </Row>

        {/* Calendar Section */}
        <Row style={{ marginTop: '24px' }}>
          <Col span={24}>
            <Card title={<><CalendarOutlined /> Attendance Calendar</>}>
              <Calendar 
                onChange={onDateChange}
                style={{ background: 'white' }}
                dateCellRender={(value) => {
                  const dateStr = value.format('YYYY-MM-DD');
                  const dayAttendances = attendences.filter(att => 
                    moment(att.checkInTime).format('YYYY-MM-DD') === dateStr
                  );
                  
                  if (dayAttendances.length > 0) {
                    const hasActive = dayAttendances.some(att => att.status === 'active');
                    const completedCount = dayAttendances.filter(att => att.status === 'inactive').length;
                    
                    return (
                      <div style={{ 
                        display: 'flex', 
                        flexDirection: 'column', 
                        alignItems: 'center', 
                        gap: '2px',
                        fontSize: '10px'
                      }}>
                        {hasActive && <Badge status="processing" />}
                        {completedCount > 0 && (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '2px' }}>
                            <Badge status="success" />
                            <span style={{ color: '#52c41a', fontWeight: 'bold' }}>
                              {completedCount}
                            </span>
                          </div>
                        )}
                      </div>
                    );
                  }
                  return null;
                }}
              />
            </Card>
          </Col>
        </Row>
      </div>
    </div>
  );
}

export default App