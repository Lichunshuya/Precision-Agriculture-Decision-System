import React, { useState, useEffect } from 'react';
import { Upload, Button, message, Card, Typography, Space, Progress, Alert, Table, Tag, Descriptions, Tabs, Row, Col } from 'antd';
import { UploadOutlined, CheckCircleOutlined, InfoCircleOutlined, RobotOutlined, SwapOutlined, ExperimentOutlined } from '@ant-design/icons';
import type { RcFile } from 'antd/es/upload';
import { modelApi } from '@/api/model';
import { ClassificationResult, ModelMetadata, ModelCompareResult, SingleModelResult } from '@/types';
import { theme } from '@/theme';

const { Title, Paragraph, Text } = Typography;

const EUROSAT_CLASSES = [
  { key: 'AnnualCrop', label: 'AnnualCrop', chinese: '一年生作物' },
  { key: 'Forest', label: 'Forest', chinese: '森林' },
  { key: 'HerbaceousVegetation', label: 'HerbaceousVegetation', chinese: '草本植被' },
  { key: 'Highway', label: 'Highway', chinese: '公路' },
  { key: 'Industrial', label: 'Industrial', chinese: '工业区' },
  { key: 'Pasture', label: 'Pasture', chinese: '牧场' },
  { key: 'PermanentCrop', label: 'PermanentCrop', chinese: '多年生作物' },
  { key: 'Residential', label: 'Residential', chinese: '住宅区' },
  { key: 'River', label: 'River', chinese: '河流' },
  { key: 'SeaLake', label: 'SeaLake', chinese: '海湖' },
];

const getConfidenceColor = (confidence: number) => {
  if (confidence >= 0.9) return '#52c41a';
  if (confidence >= 0.7) return '#1890ff';
  if (confidence >= 0.5) return '#faad14';
  return '#f5222d';
};

const SingleInferenceTab: React.FC = () => {
  const [fileList, setFileList] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ClassificationResult | null>(null);
  const [error, setError] = useState<string>('');

  const handleUpload = async (file: RcFile) => {
    setLoading(true);
    setError('');
    setResult(null);

    try {
      const response = await modelApi.classify(file as File);
      if (response.data.code === 200) {
        setResult(response.data.data);
        message.success('分类成功');
      } else {
        setError(response.data.message || '分类失败');
        message.error('分类失败');
      }
    } catch (err) {
      setError('网络错误，请稍后重试');
      message.error('网络错误，请稍后重试');
    } finally {
      setLoading(false);
    }

    return false;
  };

  const beforeUpload = (file: File) => {
    const isImage = file.type.startsWith('image/');
    if (!isImage) {
      message.error('只能上传图片文件！');
      return false;
    }
    const isLt2M = file.size / 1024 / 1024 < 2;
    if (!isLt2M) {
      message.error('图片大小不能超过2MB！');
      return false;
    }
    return true;
  };

  return (
    <div>
      <Card
        style={{
          marginBottom: '24px',
          border: `1px solid ${theme.borderColor}`,
          borderRadius: '8px',
          boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)'
        }}
      >
        <Upload
          name="file"
          listType="picture"
          fileList={fileList}
          beforeUpload={beforeUpload}
          customRequest={({ file }) => handleUpload(file as RcFile)}
          onRemove={() => {
            setFileList([]);
            setResult(null);
            setError('');
          }}
          maxCount={1}
          showUploadList={{
            showRemoveIcon: true,
            removeIcon: true
          }}
        >
          <Button
            icon={<UploadOutlined />}
            disabled={loading}
            style={{
              background: theme.primaryColor,
              border: 'none',
              color: '#fff'
            }}
          >
            点击上传遥感影像
          </Button>
        </Upload>
      </Card>

      {loading && (
        <Card
          style={{
            marginBottom: '24px',
            border: `1px solid ${theme.borderColor}`,
            borderRadius: '8px',
            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)'
          }}
        >
          <Space direction="vertical" style={{ width: '100%' }}>
            <Progress
              strokeColor={{ from: theme.primaryColor, to: '#4caf50' }}
              percent={100}
              status="active"
            />
            <div style={{ textAlign: 'center' }}>
              <Paragraph style={{ color: theme.textSecondary }}>
                正在进行模型推理...
              </Paragraph>
            </div>
          </Space>
        </Card>
      )}

      {error && (
        <Card
          style={{
            marginBottom: '24px',
            border: `1px solid ${theme.borderColor}`,
            borderRadius: '8px',
            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)'
          }}
        >
          <Alert
            message="推理失败"
            description={error}
            type="error"
            showIcon
            style={{ margin: 0 }}
          />
        </Card>
      )}

      {result && (
        <>
          <Card
            style={{
              marginBottom: '24px',
              border: `1px solid ${theme.borderColor}`,
              borderRadius: '8px',
              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)'
            }}
          >
            <Space direction="vertical" style={{ width: '100%' }}>
              <div style={{ textAlign: 'center' }}>
                <CheckCircleOutlined style={{ fontSize: '48px', color: theme.primaryColor }} />
              </div>
              <div style={{ textAlign: 'center' }}>
                <Title level={4} style={{ color: theme.textPrimary, marginBottom: '8px' }}>
                  分类结果
                </Title>
              </div>

              <Descriptions
                column={1}
                bordered
                size="middle"
                style={{
                  maxWidth: '500px',
                  margin: '0 auto',
                }}
                labelStyle={{
                  fontWeight: 600,
                  textAlign: 'right',
                  width: '120px',
                }}
              >
                <Descriptions.Item label="作物类型">
                  <Text style={{
                    fontSize: '20px',
                    fontWeight: 'bold',
                    color: theme.primaryColor,
                  }}>
                    {result.cropName}
                  </Text>
                </Descriptions.Item>
                <Descriptions.Item label="分类标签">
                  <Tag color="blue">{result.className}</Tag>
                </Descriptions.Item>
                <Descriptions.Item label="置信度">
                  <Space>
                    <Progress
                      percent={Math.round(result.confidence * 100)}
                      size="small"
                      strokeColor={getConfidenceColor(result.confidence)}
                      style={{ width: 200 }}
                    />
                    <Text strong style={{ color: getConfidenceColor(result.confidence) }}>
                      {(result.confidence * 100).toFixed(1)}%
                    </Text>
                  </Space>
                </Descriptions.Item>
              </Descriptions>
            </Space>
          </Card>

          <Card
            title={
              <Space>
                <InfoCircleOutlined />
                <span>支持的作物类型参考</span>
              </Space>
            }
            style={{
              border: `1px solid ${theme.borderColor}`,
              borderRadius: '8px',
              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)'
            }}
          >
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
              gap: '12px',
            }}>
              {EUROSAT_CLASSES.map(item => (
                <Card
                  key={item.key}
                  size="small"
                  style={{
                    border: result.className === item.key
                      ? `2px solid ${theme.primaryColor}`
                      : `1px solid ${theme.borderColor}`,
                    background: result.className === item.key
                      ? 'rgba(24, 144, 255, 0.05)'
                      : 'transparent',
                  }}
                >
                  <Space direction="vertical" size={2}>
                    <Text strong={result.className === item.key}>
                      {item.chinese}
                    </Text>
                    <Text type="secondary" style={{ fontSize: 12 }}>
                      {item.label}
                    </Text>
                  </Space>
                </Card>
              ))}
            </div>
          </Card>
        </>
      )}
    </div>
  );
};

const CompareTab: React.FC = () => {
  const [fileList, setFileList] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ModelCompareResult | null>(null);
  const [error, setError] = useState<string>('');

  const handleUpload = async (file: RcFile) => {
    setLoading(true);
    setError('');
    setResult(null);

    try {
      const response = await modelApi.compare(file as File);
      if (response.data.code === 200) {
        setResult(response.data.data);
        message.success('对比完成');
      } else {
        setError(response.data.message || '对比失败');
        message.error('对比失败');
      }
    } catch (err) {
      setError('网络错误，请稍后重试');
      message.error('网络错误，请稍后重试');
    } finally {
      setLoading(false);
    }

    return false;
  };

  const beforeUpload = (file: File) => {
    const isImage = file.type.startsWith('image/');
    if (!isImage) {
      message.error('只能上传图片文件！');
      return false;
    }
    const isLt2M = file.size / 1024 / 1024 < 2;
    if (!isLt2M) {
      message.error('图片大小不能超过2MB！');
      return false;
    }
    return true;
  };

  const compareColumns = [
    {
      title: '模型',
      dataIndex: 'modelName',
      key: 'modelName',
      render: (text: string) => <Tag color="blue">{text}</Tag>,
    },
    {
      title: '分类结果',
      dataIndex: 'className',
      key: 'className',
      render: (text: string, record: SingleModelResult) => (
        <Space>
          <Tag color="green">{record.cropName}</Tag>
          <Text type="secondary">{text}</Text>
        </Space>
      ),
    },
    {
      title: '置信度',
      dataIndex: 'confidence',
      key: 'confidence',
      render: (val: number) => (
        <Space>
          <Progress
            percent={Math.round(val * 100)}
            size="small"
            strokeColor={getConfidenceColor(val)}
            style={{ width: 150 }}
          />
          <Text strong style={{ color: getConfidenceColor(val) }}>
            {(val * 100).toFixed(1)}%
          </Text>
        </Space>
      ),
    },
  ];

  const bestResult = result
    ? result.results.reduce((best, cur) => cur.confidence > best.confidence ? cur : best, result.results[0])
    : null;

  return (
    <div>
      <Card
        style={{
          marginBottom: '24px',
          border: `1px solid ${theme.borderColor}`,
          borderRadius: '8px',
          boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)'
        }}
      >
        <Upload
          name="file"
          listType="picture"
          fileList={fileList}
          beforeUpload={beforeUpload}
          customRequest={({ file }) => handleUpload(file as RcFile)}
          onRemove={() => {
            setFileList([]);
            setResult(null);
            setError('');
          }}
          maxCount={1}
          showUploadList={{
            showRemoveIcon: true,
            removeIcon: true
          }}
        >
          <Button
            icon={<ExperimentOutlined />}
            disabled={loading}
            style={{
              background: theme.primaryColor,
              border: 'none',
              color: '#fff'
            }}
          >
            上传影像进行模型对比
          </Button>
        </Upload>
        <Paragraph style={{ color: theme.textSecondary, marginTop: 12, marginBottom: 0 }}>
          同一张影像将分别使用 Baseline / SE / CBAM 三个模型进行推理，对比分类结果与置信度
        </Paragraph>
      </Card>

      {loading && (
        <Card
          style={{
            marginBottom: '24px',
            border: `1px solid ${theme.borderColor}`,
            borderRadius: '8px',
            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)'
          }}
        >
          <Space direction="vertical" style={{ width: '100%' }}>
            <Progress
              strokeColor={{ from: '#722ed1', to: '#eb2f96' }}
              percent={100}
              status="active"
            />
            <div style={{ textAlign: 'center' }}>
              <Paragraph style={{ color: theme.textSecondary }}>
                正在进行多模型对比推理...
              </Paragraph>
            </div>
          </Space>
        </Card>
      )}

      {error && (
        <Card
          style={{
            marginBottom: '24px',
            border: `1px solid ${theme.borderColor}`,
            borderRadius: '8px',
            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)'
          }}
        >
          <Alert
            message="对比推理失败"
            description={error}
            type="error"
            showIcon
            style={{ margin: 0 }}
          />
        </Card>
      )}

      {result && (
        <>
          {bestResult && (
            <Card
              style={{
                marginBottom: '24px',
                border: `1px solid ${theme.borderColor}`,
                borderRadius: '8px',
                boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)',
                background: 'linear-gradient(135deg, #f5f7fa 0%, #e4efe9 100%)'
              }}
            >
              <Space direction="vertical" style={{ width: '100%' }}>
                <div style={{ textAlign: 'center' }}>
                  <Text style={{ fontSize: 16, color: theme.textSecondary }}>最优结果</Text>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <Title level={3} style={{ color: theme.primaryColor, margin: 0 }}>
                    {bestResult.cropName}
                  </Title>
                  <Tag color="blue" style={{ marginTop: 8 }}>{bestResult.modelName}</Tag>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <Progress
                    type="circle"
                    percent={Math.round(bestResult.confidence * 100)}
                    strokeColor={getConfidenceColor(bestResult.confidence)}
                    width={80}
                  />
                </div>
              </Space>
            </Card>
          )}

          <Card
            title={
              <Space>
                <SwapOutlined />
                <span>模型对比结果（共 {result.totalModels} 个模型）</span>
              </Space>
            }
            style={{
              border: `1px solid ${theme.borderColor}`,
              borderRadius: '8px',
              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)'
            }}
          >
            <Table
              dataSource={result.results}
              rowKey="modelName"
              columns={compareColumns}
              pagination={false}
            />

            <Row gutter={[16, 16]} style={{ marginTop: 24 }}>
              {result.results.map((r) => (
                <Col xs={24} sm={8} key={r.modelName}>
                  <Card
                    size="small"
                    title={<Text strong>{r.modelName}</Text>}
                    style={{ border: `1px solid ${theme.borderColor}` }}
                  >
                    <Space direction="vertical" style={{ width: '100%' }} size={4}>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <Text type="secondary">分类:</Text>
                        <Tag color="green">{r.cropName}</Tag>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <Text type="secondary">标签:</Text>
                        <Text>{r.className}</Text>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Text type="secondary">置信度:</Text>
                        <Text strong style={{ color: getConfidenceColor(r.confidence) }}>
                          {(r.confidence * 100).toFixed(1)}%
                        </Text>
                      </div>
                      <Progress
                        percent={Math.round(r.confidence * 100)}
                        size="small"
                        strokeColor={getConfidenceColor(r.confidence)}
                        style={{ width: '100%' }}
                      />
                    </Space>
                  </Card>
                </Col>
              ))}
            </Row>
          </Card>

          <Card
            title={
              <Space>
                <InfoCircleOutlined />
                <span>各模型概率分布</span>
              </Space>
            }
            style={{
              marginTop: 24,
              border: `1px solid ${theme.borderColor}`,
              borderRadius: '8px',
              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)'
            }}
          >
            <Table
              dataSource={result.results}
              rowKey="modelName"
              pagination={false}
              columns={[
                {
                  title: '模型',
                  dataIndex: 'modelName',
                  key: 'modelName',
                  width: 160,
                  render: (text: string) => <Tag color="blue">{text}</Tag>,
                },
                ...EUROSAT_CLASSES.map((cls) => ({
                  title: cls.chinese,
                  key: cls.key,
                  width: 100,
                  render: (_: any, record: SingleModelResult) => {
                    const idx = EUROSAT_CLASSES.findIndex(c => c.key === cls.key);
                    const prob = record.probabilities?.[idx] ?? 0;
                    const isMax = record.className === cls.key;
                    return (
                      <div style={{ textAlign: 'center' }}>
                        <Progress
                          percent={Math.round(prob * 100)}
                          size="small"
                          strokeColor={isMax ? '#52c41a' : '#d9d9d9'}
                          style={{ width: 60 }}
                        />
                        <div>
                          <Text style={{ fontSize: 11, color: isMax ? '#52c41a' : '#999' }}>
                            {(prob * 100).toFixed(0)}%
                          </Text>
                        </div>
                      </div>
                    );
                  },
                })),
              ]}
              scroll={{ x: 'max-content' }}
              size="small"
            />
          </Card>
        </>
      )}
    </div>
  );
};

const ModelInference: React.FC = () => {
  const [modelMeta, setModelMeta] = useState<ModelMetadata | null>(null);

  useEffect(() => {
    modelApi.getModelMetadata().then(res => {
      if (res.data.code === 200) {
        setModelMeta(res.data.data);
      }
    }).catch(() => {});
  }, []);

  return (
    <div style={{ padding: '24px', maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{ marginBottom: '24px' }}>
        <Title level={2} style={{ color: theme.textPrimary, margin: 0 }}>
          <RobotOutlined style={{ marginRight: 12 }} />
          作物分类模型推理
        </Title>
        <Paragraph style={{ color: theme.textSecondary, marginTop: 8, marginBottom: 0 }}>
          上传遥感影像切片，系统将使用深度学习模型进行作物类型分类
          {modelMeta?.loaded && (
            <Tag style={{ marginLeft: 12 }} color="blue">
              当前模型: {modelMeta.modelName}
            </Tag>
          )}
        </Paragraph>
      </div>

      <Tabs
        defaultActiveKey="single"
        size="large"
        items={[
          {
            key: 'single',
            label: (
              <span>
                <RobotOutlined />
                单个模型推理
              </span>
            ),
            children: <SingleInferenceTab />,
          },
          {
            key: 'compare',
            label: (
              <span>
                <SwapOutlined />
                模型对比（Baseline / SE / CBAM）
              </span>
            ),
            children: <CompareTab />,
          },
        ]}
      />
    </div>
  );
};

export default ModelInference;
