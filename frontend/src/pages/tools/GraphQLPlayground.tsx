import React, { useState } from 'react';
import { Card, Input, Button, message, Spin } from 'antd';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import axios from 'axios';

const { TextArea } = Input;

const DEFAULT_QUERY = `{
  tables {
    name
    rowCount
    columns {
      name
      type
      comment
    }
  }
}`;

export default function GraphQLPlayground() {
  const [query, setQuery] = useState(DEFAULT_QUERY);
  const [result, setResult] = useState<string>('');
  const [loading, setLoading] = useState(false);

  const execute = async () => {
    setLoading(true);
    try {
      const res = await axios.post('/graphql', { query }, {
        headers: { 'Content-Type': 'application/json' },
      });
      setResult(JSON.stringify(res.data, null, 2));
    } catch (e: any) {
      setResult(JSON.stringify({ error: e.message }, null, 2));
      message.error('GraphQL 查询失败');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: 24 }}>
      <h2>GraphQL Playground</h2>
      <div style={{ display: 'flex', gap: 16, height: 'calc(100vh - 180px)' }}>
        <Card title="Query" style={{ flex: 1 }} extra={
          <Button type="primary" onClick={execute} loading={loading}>
            执行
          </Button>
        }>
          <TextArea
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            style={{ height: '100%', fontFamily: 'monospace', fontSize: 14 }}
          />
        </Card>
        <Card title="Result" style={{ flex: 1 }}>
          {loading ? (
            <Spin style={{ display: 'block', margin: '40px auto' }} />
          ) : result ? (
            <SyntaxHighlighter
              language="json"
              style={vscDarkPlus}
              customStyle={{
                margin: 0,
                height: '100%',
                overflow: 'auto',
                fontSize: 12,
                background: 'transparent',
              }}
            >
              {result}
            </SyntaxHighlighter>
          ) : (
            <div style={{ color: '#999', textAlign: 'center', marginTop: 40 }}>
              执行 Query 查看结果
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
