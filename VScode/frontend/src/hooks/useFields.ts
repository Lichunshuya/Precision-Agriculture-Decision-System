import { useState, useEffect } from "react";
import { fieldApi } from "@/api/field";
import { Field } from "@/types";

export const useFields = () => {
  const [fields, setFields] = useState<Field[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchFields = async () => {
    setLoading(true);
    setError(null);
    try {
      console.log('开始获取地块数据...');
      const res = await fieldApi.list({ page: 1, size: 100 });
      console.log('地块数据获取成功:', res.data);
      if (res.data && res.data.data && res.data.data.records) {
        setFields(res.data.data.records);
        console.log('地块数量:', res.data.data.records.length);
      } else {
        console.error('地块数据结构异常:', res.data);
        setError('数据结构异常');
        setFields([]);
      }
    } catch (err) {
      console.error('获取地块数据失败:', err);
      setError('获取数据失败，请检查网络连接');
      setFields([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFields();
  }, []);

  return { fields, loading, error, refresh: fetchFields };
};
