import React, { useEffect, useState } from 'react';
import { Select, Spin } from 'antd';
import { dataSourceApi, DataSource } from '../../api/datasource';

export interface DataSourceSelectProps {
  value?: number;
  onChange?: (value: number | undefined) => void;
  placeholder?: string;
  allowClear?: boolean;
}

const DataSourceSelect: React.FC<DataSourceSelectProps> = ({
  value,
  onChange,
  placeholder = '选择数据源',
  allowClear = true,
}) => {
  const [dataSources, setDataSources] = useState<DataSource[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchDataSources();
  }, []);

  const fetchDataSources = async () => {
    setLoading(true);
    try {
      const res = await dataSourceApi.list();
      setDataSources(res.data || []);
    } catch (error) {
      console.error('Failed to fetch data sources:', error);
      setDataSources([]);
    } finally {
      setLoading(false);
    }
  };

  const options = [
    { label: '全部数据源', value: 0 },
    ...dataSources.map(ds => ({
      label: `${ds.name} (${ds.type})`,
      value: ds.id!,
    })),
  ];

  const handleChange = (val: number) => {
    if (onChange) {
      onChange(val === 0 ? undefined : val);
    }
  };

  return (
    <Select
      value={value === 0 ? undefined : value}
      onChange={handleChange}
      placeholder={placeholder}
      allowClear={allowClear}
      loading={loading}
      options={options}
      style={{ minWidth: 200 }}
      showSearch
      filterOption={(input, option) =>
        (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
      }
    />
  );
};

export default DataSourceSelect;
